import { useCallback, useEffect, useMemo, useState } from 'react';
import { UserManager, WebStorageStateStore } from 'oidc-client-ts';
import { AuthContext } from './AuthContext';

const poolId = import.meta.env.VITE_COGNITO_USER_POOL_ID;
const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID;
const domain = import.meta.env.VITE_COGNITO_DOMAIN?.replace(/\/+$/, '');
// The current origin must be registered as a callback and sign-out URL on the
// Cognito app client (localhost for development, www and apex for production).
const redirectUri = `${window.location.origin}/`;

const manager = poolId && clientId && domain
  ? new UserManager({
      authority: `https://cognito-idp.us-east-1.amazonaws.com/${poolId}`,
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      userStore: new WebStorageStateStore({ store: window.sessionStorage }),
      automaticSilentRenew: true,
    })
  : null;

let initialization;

function initializeAuth() {
  if (!initialization) {
    initialization = (async () => {
      const url = new URL(window.location.href);
      if (url.pathname === '/' && url.searchParams.has('state') &&
          (url.searchParams.has('code') || url.searchParams.has('error'))) {
        try {
          const user = await manager.signinRedirectCallback();
          const returnTo = new URL(user.state?.returnTo || '/', window.location.origin);
          if (returnTo.origin === window.location.origin) {
            window.history.replaceState(null, '', `${returnTo.pathname}${returnTo.search}${returnTo.hash}`);
          } else {
            window.history.replaceState(null, '', '/');
          }
          return user;
        } catch (error) {
          window.history.replaceState(null, '', '/');
          throw error;
        }
      }
      const user = await manager.getUser();
      if (!user || !user.expired) return user;
      return manager.signinSilent();
    })();
  }
  return initialization;
}

export function CognitoAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(manager));
  const [authError, setAuthError] = useState(
    manager ? '' : 'Cognito configuration is missing. Check the local development settings.'
  );

  useEffect(() => {
    if (!manager) return;
    let active = true;
    const removeLoaded = manager.events.addUserLoaded((nextUser) => {
      if (active) {
        setUser(nextUser);
        setAuthError('');
      }
    });
    const removeUnloaded = manager.events.addUserUnloaded(() => {
      if (active) setUser(null);
    });
    const removeRenewError = manager.events.addSilentRenewError((error) => {
      console.error('Cognito session renewal failed:', error.message);
      if (active) setAuthError('Your sign-in session could not be renewed. Please sign in again.');
    });

    initializeAuth()
      .then((nextUser) => {
        if (active) setUser(nextUser);
      })
      .catch((error) => {
        console.error('Cognito sign-in failed:', error.message);
        if (active) {
          setAuthError(error.error === 'invalid_scope'
            ? 'Cognito rejected the requested scopes. Enable openid, email, and profile in the app client.'
            : 'Sign-in could not be completed. Please try again.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      removeLoaded();
      removeUnloaded();
      removeRenewError();
    };
  }, []);

  const getIdToken = useCallback(async () => {
    if (!manager) throw new Error('Cognito configuration is missing.');
    let current = await manager.getUser();
    if (current?.expired) current = await manager.signinSilent();
    if (!current?.id_token) throw new Error('Please sign in again.');
    return current.id_token;
  }, []);

  const getAccessToken = useCallback(async () => {
    if (!manager) throw new Error('Cognito configuration is missing.');
    let current = await manager.getUser();
    if (current?.expired) current = await manager.signinSilent();
    if (!current?.access_token) throw new Error('Please sign in again.');
    return current.access_token;
  }, []);

  const currentUser = useMemo(() => user && !user.expired ? {
    uid: user.profile.sub,
    email: user.profile.email,
    displayName: user.profile.name,
    getIdToken,
  } : null, [user, getIdToken]);

  const signIn = async () => {
    if (!manager) throw new Error('Cognito configuration is missing.');
    await manager.signinRedirect({
      state: { returnTo: `${window.location.pathname}${window.location.search}${window.location.hash}` },
    });
  };

  const logout = async () => {
    if (!manager) throw new Error('Cognito configuration is missing.');
    await manager.removeUser();
    const logoutUrl = new URL(`${domain}/logout`);
    logoutUrl.searchParams.set('client_id', clientId);
    logoutUrl.searchParams.set('logout_uri', redirectUri);
    window.location.assign(logoutUrl.href);
  };

  return (
    <AuthContext.Provider value={{ provider: 'cognito', currentUser, getIdToken, getAccessToken, signIn, logout, authError }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
