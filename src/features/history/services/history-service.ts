import { apiRequest } from '../../../services/api';
import type { HistoryMovement } from '../types/history';

/** Entradas e saídas, da mais recente para a mais antiga. Exige login (JWT). */
export function getHistory() {
  return apiRequest<HistoryMovement[]>('/historico');
}
