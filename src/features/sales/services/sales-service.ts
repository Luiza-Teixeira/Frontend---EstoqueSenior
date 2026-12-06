
import { apiRequest } from '../../../services/api';

import type {
  Product,
  Sale,
  SaleItem,
  SaleApiResponse,
  SaleRequest,
} from '../types/sale';

function normalizeSale(sale: SaleApiResponse): Sale {
  return {
    id: sale.id,
    data: sale.dataHora.substring(0, 10),
    dataHora: sale.dataHora,
    valorTotal: sale.valorTotal,
    cliente: 'Não informado',
    pagamento: 'Não informado',
    itens: sale.itens,
  };
}

// Buscar todas as vendas
export async function getSales(): Promise<Sale[]> {
  const response = await apiRequest<SaleApiResponse[]>(
    '/vendas',
  );

  return response.map(normalizeSale);
}

// Buscar produtos cadastrados no backend
export async function getProducts(): Promise<Product[]> {
  return apiRequest<Product[]>('/produtos');
}

// Consultar uma venda pelo ID
export async function getSaleById(id: number): Promise<Sale> {
  const response = await apiRequest<SaleApiResponse>(
    `/vendas/${id}`,
  );

  return normalizeSale(response);
}

// Registrar uma venda
export async function createSale(
  itens: SaleItem[],
): Promise<Sale> {
  if (itens.length === 0) {
    throw new Error('Adicione pelo menos um produto.');
  }

  for (const item of itens) {
    if (
      !Number.isInteger(item.quantidade) ||
      item.quantidade <= 0
    ) {
      throw new Error('Quantidade inválida.');
    }
  }

  const body: SaleRequest = {
    itens: itens.map((item) => ({
      produtoId: item.produto.id,
      quantidade: item.quantidade,
    })),
  };

  const response = await apiRequest<SaleApiResponse>(
    '/vendas',
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  );

  return normalizeSale(response);
}
