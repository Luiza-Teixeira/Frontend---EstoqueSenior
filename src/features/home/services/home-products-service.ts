
import { apiRequest } from "../../../services/api";

export interface HomeProduct {
  id: number;
  nome: string;
  precoVenda: number;
  quantidadeEstoque: number;
  estoqueMinimo: number;
}

export function getHomeProducts() {
  return apiRequest<HomeProduct[]>("/produtos");
}
