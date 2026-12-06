import { apiRequest } from '../../../services/api';
import type {
  CreateProductPayload,
  Product,
  UpdateProductPayload,
} from '../types/product';

interface RawProduct {
  id: number | string;
  nome: string;
  precoVenda?: number;
  quantidadeEstoque?: number;
  estoqueMinimo?: number;
}

interface PaginatedResponse<T> {
  content?: T[];
  data?: T[];
  items?: T[];
}

function normalizeProduct(raw: RawProduct): Product {
  return {
    id: raw.id,
    nome: raw.nome,
    precoVenda: Number(raw.precoVenda ?? 0),
    quantidadeEstoque: Number(raw.quantidadeEstoque ?? 0),
    estoqueMinimo: Number(raw.estoqueMinimo ?? 0),
  };
}

export async function listProducts(): Promise<Product[]> {
  const response = await apiRequest<
    RawProduct[] | PaginatedResponse<RawProduct>
  >('/produtos');

  const items = Array.isArray(response)
    ? response
    : (response.content ?? response.data ?? response.items ?? []);

  return items.map(normalizeProduct);
}

export async function getProductById(
  id: string | number,
): Promise<Product> {
  const response = await apiRequest<RawProduct>(
    `/produtos/${id}`,
  );
  return normalizeProduct(response);
}

export async function createProduct(
  payload: CreateProductPayload,
): Promise<Product> {
  const response = await apiRequest<RawProduct>('/produtos', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return normalizeProduct(response);
}

export async function updateProduct(
  id: string | number,
  payload: UpdateProductPayload,
): Promise<Product> {
  const response = await apiRequest<RawProduct>(
    `/produtos/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
  );
  return normalizeProduct(response);
}