import { apiRequest } from '../../../services/api';
import type { HistoryMovement } from '../types/history';


export function getHistory() {
  return apiRequest<HistoryMovement[]>('/historico');
}
