import { apiRequest } from '../../../services/api';
import type {
  Product,
  ProductPayload,
} from '../types/product';

interface RawProduct {
  id: number | string;
  codigo?: string;
  nome: string;
  categoria: string;
  precoVenda?: number;
  preco?: number;
  quantidadeEstoque?: number;
  estoque?: number;
  descricao?: string;
}

interface PaginatedResponse<T> {
  content?: T[];
  data?: T[];
  items?: T[];
}

function normalizeProduct(raw: RawProduct): Product {
  const numericId = Number(raw.id);
  const fallbackCode = Number.isFinite(numericId)
    ? `P${String(numericId).padStart(3, '0')}`
    : String(raw.id);

  return {
    id: raw.id,
    codigo: raw.codigo?.trim() || fallbackCode,
    nome: raw.nome,
    categoria: raw.categoria,
    precoVenda: Number(raw.precoVenda ?? raw.preco ?? 0),
    quantidadeEstoque: Number(
      raw.quantidadeEstoque ?? raw.estoque ?? 0,
    ),
    descricao: raw.descricao ?? '',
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
  payload: ProductPayload,
): Promise<Product> {
  const response = await apiRequest<RawProduct>('/produtos', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return normalizeProduct(response);
}

export async function updateProduct(
  id: string | number,
  payload: ProductPayload,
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

export async function deleteProduct(
  id: string | number,
): Promise<void> {
  await apiRequest<void>(`/produtos/${id}`, {
    method: 'DELETE',
  });
}