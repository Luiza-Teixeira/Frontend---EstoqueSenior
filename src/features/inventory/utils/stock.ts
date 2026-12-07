import type { StockSituation } from '../types/inventory';

export const STOCK_STATUS = {
  critical: 'Estoque crítico',
  low: 'Estoque baixo',
  ok: 'Em estoque',
} as const;

export function getStockSituation(
  quantity: number,
  minimum: number,
): StockSituation {
  if (quantity <= 0) {
    return 'critical';
  }

  if (quantity <= minimum) {
    return 'low';
  }

  return 'ok';
}