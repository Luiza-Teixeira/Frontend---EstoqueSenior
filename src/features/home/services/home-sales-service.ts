import { apiRequest } from '../../../services/api';

export interface HomeSaleItem {
  id?: number;

  produto: {
    id: number;
    nome: string;
  };

  quantidade: number;

  valorUnitario: number;

  subtotal: number;
}

export interface HomeSale {
  id: number;

  dataHora: string;

  clienteNome?: string | null;

  formaPagamento?:
    | 'DINHEIRO'
    | 'PIX'
    | 'CARTAO'
    | null;

  itens: HomeSaleItem[];

  valorTotal: number;
}

export function getHomeSales() {
  return apiRequest<HomeSale[]>(
    '/vendas',
  );
}