import { apiRequest } from '../../../services/api';

import type {
  ApiPaymentMethod,
  PaymentMethod,
  Product,
  Sale,
  SaleApiResponse,
  SaleItem,
  SaleRequest,
} from '../types/sale';

const PAYMENT_TO_API: Record<
  PaymentMethod,
  ApiPaymentMethod
> = {
  Dinheiro: 'DINHEIRO',
  Pix: 'PIX',
  Cartão: 'CARTAO',
};

const PAYMENT_FROM_API: Record<
  ApiPaymentMethod,
  PaymentMethod
> = {
  DINHEIRO: 'Dinheiro',
  PIX: 'Pix',
  CARTAO: 'Cartão',
};

function normalizeSale(sale: SaleApiResponse): Sale {
  const clienteNome = sale.clienteNome?.trim();

  return {
    id: sale.id,
    data: sale.dataHora.substring(0, 10),
    dataHora: sale.dataHora,
    valorTotal: Number(sale.valorTotal),
    cliente: clienteNome || 'Não informado',
    pagamento: sale.formaPagamento
      ? PAYMENT_FROM_API[sale.formaPagamento]
      : 'Não informado',
    itens: sale.itens,
  };
}

export async function getSales(): Promise<Sale[]> {
  const response = await apiRequest<SaleApiResponse[]>(
    '/vendas',
  );

  return response.map(normalizeSale);
}

export async function getProducts(): Promise<Product[]> {
  return apiRequest<Product[]>('/produtos');
}

export async function getSaleById(
  id: number,
): Promise<Sale> {
  const response = await apiRequest<SaleApiResponse>(
    `/vendas/${id}`,
  );

  return normalizeSale(response);
}

export async function createSale(
  cliente: string,
  pagamento: PaymentMethod,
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

  const clienteNome = cliente.trim();

  const body: SaleRequest = {
    clienteNome: clienteNome || null,
    formaPagamento: PAYMENT_TO_API[pagamento],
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