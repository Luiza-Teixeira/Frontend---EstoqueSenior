import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import { AUTH_SESSION_EXPIRED_EVENT } from "../services/api";

export function SessionExpiredHandler() {
  const { isAuthenticated, signOut } = useAuth();
  const navigate = useNavigate();
  const hasHandledExpiry = useRef(false);

  useEffect(() => {
    if (isAuthenticated) {
      hasHandledExpiry.current = false;
    }
  }, [isAuthenticated]);

  useEffect(() => {
    function handleSessionExpired() {
      if (!isAuthenticated || hasHandledExpiry.current) {
        return;
      }

      hasHandledExpiry.current = true;

      signOut();

      navigate("/login", {
        replace: true,
        state: {
          successMessage: "Sua sessão expirou. Entre novamente para continuar.",
        },
      });
    }

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);

    return () => {
      window.removeEventListener(
        AUTH_SESSION_EXPIRED_EVENT,
        handleSessionExpired,
      );
    };
  }, [isAuthenticated, signOut, navigate]);

  return null;
}
