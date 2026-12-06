import { apiRequest } from "../../../services/api";

export interface HomeSale {
  id: number;
  produto: {
    nome: string;
  };
  quantidade: number;
  valorUnitario: number | string;
  dataHora: string;
}

export function getHomeSales() {
  return apiRequest<HomeSale[]>("/vendas");
}
