import { apiRequest } from '../../../services/api';
import { listProducts } from '../../products/services/product-service';
import type { Product } from '../../products/types/product';
import type { StockItem } from '../types/inventory';
import { getProductCode, getStockSituation } from '../utils/stock';

interface RawStockProduct {
  id: number | string;
  nome: string;
  precoVenda?: number;
  quantidadeEstoque?: number;
  estoqueMinimo?: number;
  codigo?: string;
  categoria?: string;
}

function toStockItem(raw: RawStockProduct): StockItem {
  const quantity = Number(raw.quantidadeEstoque ?? 0);
  const minimum = Number(raw.estoqueMinimo ?? 0);

  return {
    id: raw.id,
    nome: raw.nome,
    precoVenda: Number(raw.precoVenda ?? 0),
    quantidadeEstoque: quantity,
    estoqueMinimo: minimum,
    codigo: raw.codigo?.trim() || getProductCode(raw.id),
    categoria: raw.categoria?.trim() || 'Sem categoria',
    situation: getStockSituation(quantity, minimum),
  };
}

export async function listStock(): Promise<StockItem[]> {
  const products = await listProducts();
  return products.map((product) =>
    toStockItem(product as RawStockProduct),
  );
}

export async function updateProductStock(
  product: Product,
  quantity: number,
): Promise<StockItem> {
  const response = await apiRequest<RawStockProduct>(
    `/produtos/${product.id}`,
    {
      method: 'PUT',
      body: JSON.stringify({
        nome: product.nome,
        precoVenda: product.precoVenda,
        quantidadeEstoque: quantity,
        estoqueMinimo: product.estoqueMinimo,
      }),
    },
  );

  return toStockItem(response);
}
