
export type PaymentMethod = 'Cartão' | 'Pix' | 'Dinheiro';

export interface Product {
  id: number;
  nome: string;
  codigo: string;
  precoVenda: number;
  quantidadeEstoque: number;
}

export interface Customer {
  id: number;
  nome: string;
}

export interface SaleItem {
  produto: Product;
  quantidade: number;
}

export interface Sale {
  id: number;
  cliente: string;
  data: string;
  valorTotal: number;
  pagamento: PaymentMethod;
  itens?: SaleItem[];
}
