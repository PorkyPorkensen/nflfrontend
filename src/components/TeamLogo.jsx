import { useState } from "react";
import fallbackLogo from "../../assets/logo.png";

export default function TeamLogo({ src, alt, teamName, ...props }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const isTbd = teamName?.trim().toUpperCase() === 'TBD';
  const useFallback = isTbd || !src || src === failedSrc;

  const handleError = (event) => {
    if (useFallback) {
      console.error('Unable to load the SportSync fallback logo:', event.currentTarget.src);
      return;
    }
    setFailedSrc(src);
  };

  return <img {...props} src={useFallback ? fallbackLogo : src} alt={useFallback && alt ? 'SportSync logo' : alt} onError={handleError} />;
}
