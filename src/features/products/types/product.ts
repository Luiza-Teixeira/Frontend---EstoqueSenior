export interface Product {
  id: number | string;
  nome: string;
  precoVenda: number;
  quantidadeEstoque: number;
  estoqueMinimo: number;
}

export interface ProductPayload {
  nome: string;
  precoVenda: number;
  quantidadeEstoque: number;
  estoqueMinimo: number;
}