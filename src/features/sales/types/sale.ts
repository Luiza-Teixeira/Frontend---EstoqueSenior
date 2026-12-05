
export type PaymentMethod = 'Cartão' | 'Pix' | 'Dinheiro';

export interface Product {
  id: number;
  nome: string;
  codigo?: string;
  precoVenda: number;
  quantidadeEstoque: number;
  estoqueMinimo?: number;
}

export interface Customer {
  id: number;
  nome: string;
}

export interface SaleItem {
  id?: number;
  produto: Product;
  quantidade: number;
  valorUnitario?: number;
  subtotal?: number;
}

export interface Sale {
  id: number;
  data: string;
  dataHora?: string;
  valorTotal: number;
  cliente: string;
  pagamento: PaymentMethod | 'Não informado';
  itens?: SaleItem[];
}

export interface SaleApiResponse {
  id: number;
  dataHora: string;
  valorTotal: number;
  itens: SaleItem[];
}

export interface SaleRequest {
  itens: {
    produtoId: number;
    quantidade: number;
  }[];
}
