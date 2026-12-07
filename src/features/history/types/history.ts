export type MovementType =
  | 'ENTRADA'
  | 'SAIDA';

export type MovementOrigin =
  | 'ENTRADA_MERCADORIA'
  | 'VENDA';

export interface HistoryMovement {
  tipo: MovementType;
  origem: MovementOrigin;
  origemId: number;
  produtoId: number;
  nomeProduto: string;
  quantidade: number;
  valorUnitario: number;
  dataHora: string;
}

export interface HistoryFilterValues {
  type: 'ALL' | MovementType;
  search: string;
  from: string;
  to: string;
}

export type HistorySortOrder =
  | 'newest'
  | 'oldest';

export interface HistoryDayGroup {
  key: string;
  label: string;
  items: HistoryMovement[];
}

export interface HistoryTotals {
  entries: {
    records: number;
    units: number;
    cost: number;
  };

  exits: {
    records: number;
    sales: number;
    units: number;
    sold: number;
  };
}