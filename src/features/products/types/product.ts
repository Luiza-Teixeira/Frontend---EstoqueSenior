export type ProductCategory =
  | 'Alimentos'
  | 'Laticínios'
  | 'Bebidas'
  | 'Limpeza'
  | 'Higiene'
  | 'Hortifrúti'
  | 'Padaria'
  | 'Outros';

export interface Product {
  id: number | string;
  codigo: string;
  nome: string;
  categoria: string;
  precoVenda: number;
  quantidadeEstoque: number;
  descricao?: string;
}

export interface ProductPayload {
  codigo: string;
  nome: string;
  categoria: string;
  precoVenda: number;
  quantidadeEstoque: number;
  descricao?: string;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Alimentos',
  'Laticínios',
  'Bebidas',
  'Limpeza',
  'Higiene',
  'Hortifrúti',
  'Padaria',
  'Outros',
];