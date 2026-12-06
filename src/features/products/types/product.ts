export interface Product {
  id: number | string;
  nome: string;
  precoVenda: number;
  quantidadeEstoque: number;
  estoqueMinimo: number;
}

export interface CreateProductPayload {
  nome: string;
  precoVenda: number;
  quantidadeEstoque: number;
  estoqueMinimo: number;
}

export interface UpdateProductPayload {
  nome: string;
  precoVenda: number;
  estoqueMinimo: number;
}