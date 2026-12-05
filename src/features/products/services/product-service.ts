import { apiRequest } from "../../../services/api";

export interface Product {
  id: number;
  nome: string;
  precoVenda: number;
  quantidadeEstoque: number;
  estoqueMinimo: number;
}

export function getProducts() {
  return apiRequest<Product[]>("/produtos");
}

export interface ProductCreateData {
  nome: string;
  precoVenda: number;
  quantidadeEstoque: number;
  estoqueMinimo: number;
}

export function createProduct(data: ProductCreateData) {
  return apiRequest<Product>("/produtos", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export interface ProductUpdateData {
  nome: string;
  precoVenda: number;
  estoqueMinimo: number;
}

export function updateProduct(id: number, data: ProductUpdateData) {
  return apiRequest<Product>(`/produtos/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}
