
import { salesMock } from '../mocks/sales-mock';
import { productsMock } from '../mocks/products-mock';
import type {
  Sale,
  SaleItem,
  PaymentMethod,
} from '../types/sale';

const STORAGE_KEY = 'estoque-senior-demo-sales';

function getSavedSales(): Sale[] {
  try {
    const data = sessionStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function getSales(): Sale[] {
  return [...getSavedSales(), ...salesMock];
}

export function getProducts() {
  const savedSales = getSavedSales();

  return productsMock.map((product) => {
    const soldQuantity = savedSales.reduce(
      (total, sale) =>
        total +
        (sale.itens ?? [])
          .filter((item) => item.produto.id === product.id)
          .reduce((sum, item) => sum + item.quantidade, 0),
      0,
    );

    return {
      ...product,
      quantidadeEstoque:
        product.quantidadeEstoque - soldQuantity,
    };
  });
}

export function createSale(
  cliente: string,
  pagamento: PaymentMethod,
  itens: SaleItem[],
): Sale {
  if (itens.length === 0) {
    throw new Error('Adicione pelo menos um produto.');
  }

  if (!['Cartão', 'Pix', 'Dinheiro'].includes(pagamento)) {
    throw new Error('Selecione uma forma de pagamento.');
  }

  const products = getProducts();
  const quantities = new Map<number, number>();

  for (const item of itens) {
    if (
      !Number.isInteger(item.quantidade) ||
      item.quantidade <= 0
    ) {
      throw new Error('Quantidade inválida.');
    }

    quantities.set(
      item.produto.id,
      (quantities.get(item.produto.id) ?? 0) +
        item.quantidade,
    );
  }

  for (const [id, quantity] of quantities) {
    const product = products.find((p) => p.id === id);

    if (!product || quantity > product.quantidadeEstoque) {
      throw new Error('Estoque insuficiente para a venda.');
    }
  }

  const normalizedItems = Array.from(
    quantities,
    ([id, quantidade]) => ({
      produto: products.find((p) => p.id === id)!,
      quantidade,
    }),
  );

  const existingSales = getSales();

  const valorTotal = normalizedItems.reduce(
    (total, item) =>
      total +
      Math.round(item.produto.precoVenda * 100) *
        item.quantidade,
    0,
  ) / 100;

  const sale: Sale = {
    id: Math.max(0, ...existingSales.map((s) => s.id)) + 1,
    cliente: cliente || 'Não informado',
    pagamento,
    data: new Date().toLocaleDateString('sv-SE'),
    valorTotal,
    itens: normalizedItems,
  };

  sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([sale, ...getSavedSales()]),
  );

  return sale;
}
