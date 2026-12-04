import { useEffect, useState } from "react";

import { ApiError } from "../../../services/api";
import { getProducts, type Product } from "../services/product-service";

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isMounted = true;

    getProducts()
      .then((data) => {
        if (isMounted) {
          setProducts(data);
        }
      })
      .catch((error: unknown) => {
        if (!isMounted) return;

        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "Não foi possível carregar os produtos.",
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
    products,
    isLoading,
    errorMessage,
    retry,
  };
}
