import { useEffect, useState } from "react";

import { ApiError } from "../../../services/api";
import {
  getDashboardSummary,
  type DashboardSummary,
} from "../services/dashboard-service";

export function useDashboardSummary() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isMounted = true;

    getDashboardSummary()
      .then((data) => {
        if (isMounted) {
          setSummary(data);
        }
      })
      .catch((error: unknown) => {
        if (!isMounted) return;

        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "Não foi possível carregar o resumo do dia.",
        );
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [attempt]);

  function retry() {
    setIsLoading(true);
    setErrorMessage("");
    setAttempt((current) => current + 1);
  }

  return {
    summary,
    isLoading,
    errorMessage,
    retry,
  };
}
