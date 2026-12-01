/** Espelha o HistoricoResponseDTO do back-end (GET /historico). */
export type MovementType = 'ENTRADA' | 'SAIDA';

export interface HistoryMovement {
  tipo: MovementType;
  produtoId: number;
  nomeProduto: string;
  quantidade: number;
  /** ENTRADA: custo unitário. SAIDA: preço de venda unitário. */
  valorUnitario: number;
  /** LocalDateTime do Java, sem fuso: "2026-10-18T10:00:00". */
  dataHora: string;
}

export interface HistoryFilterValues {
  type: 'ALL' | MovementType;
  search: string;
  /** yyyy-mm-dd (valor de <input type="date">) */
  from: string;
  to: string;
}

export type HistorySortOrder = 'newest' | 'oldest';

export interface HistoryDayGroup {
  key: string;
  label: string;
  items: HistoryMovement[];
}

export interface HistoryTotals {
  entries: { records: number; units: number; cost: number };
  exits: { records: number; units: number; sold: number };
}
