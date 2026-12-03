import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import { ApiError } from '../../../services/api';
import { getHistory } from '../services/history-service';
import type { HistoryMovement } from '../types/history';

interface HistoryState {
  status: 'loading' | 'success' | 'error';
  movements: HistoryMovement[];
  errorMessage: string;
  errorStatus: number | null;
}

const INITIAL_STATE: HistoryState = {
  status: 'loading',
  movements: [],
  errorMessage: '',
  errorStatus: null,
};

export function useHistory() {
  const [state, setState] = useState<HistoryState>(INITIAL_STATE);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    getHistory()
      .then((movements) => {
        if (isMounted) {
          setState({ ...INITIAL_STATE, status: 'success', movements });
        }
      })
      .catch((error: unknown) => {
        if (!isMounted) return;

        const errorStatus = error instanceof ApiError ? error.status : null;
        const errorMessage =
          errorStatus === 401
            ? 'Sua sessão expirou. Entre novamente para ver o histórico.'
            : error instanceof ApiError
              ? error.message
              : 'Não foi possível carregar o histórico.';

        setState({ ...INITIAL_STATE, status: 'error', errorMessage, errorStatus });
      });

    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setState(INITIAL_STATE);
    setReloadKey((current) => current + 1);
  }, []);

  return { ...state, reload };
}
