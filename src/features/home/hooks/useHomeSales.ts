import { useEffect, useState } from "react";
import { ApiError } from "../../../services/api";
import { getHomeSales, type HomeSale } from "../services/home-sales-service";

export function useHomeSales() {
  const [sales, setSales] = useState<HomeSale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isMounted = true;

    getHomeSales()
      .then((data) => {
        if (isMounted) {
          setSales(
            [...data].sort(
              (a, b) =>
                new Date(b.dataHora).getTime() - new Date(a.dataHora).getTime(),
            ),
          );
        }
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setErrorMessage(
            error instanceof ApiError
              ? error.message
              : "Não foi possível carregar as últimas vendas.",
          );
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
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

  return { sales, isLoading, errorMessage, retry };
}
