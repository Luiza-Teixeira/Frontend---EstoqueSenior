import { apiRequest } from '../../../services/api';

import { listProducts } from '../../products/services/product-service';

import type { StockItem } from '../types/inventory';

import { getStockSituation } from '../utils/stock';

export async function listStock(): Promise<
  StockItem[]
> {
  const products =
    await listProducts();

  return products.map(
    (product) => ({
      ...product,

      situation:
        getStockSituation(
          product.quantidadeEstoque,
          product.estoqueMinimo,
        ),
    }),
  );
}

export interface RegisterStockEntryPayload {
  produtoId: number;
  quantidade: number;
  custoUnitario: number;
}

export async function registerStockEntry(
  payload: RegisterStockEntryPayload,
): Promise<void> {
  await apiRequest<unknown>(
    '/entradas-mercadoria',
    {
      method: 'POST',
      body: JSON.stringify(
        payload,
      ),
    },
  );
}