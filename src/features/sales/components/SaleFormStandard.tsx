import { useState } from 'react';

import { QuantityControl } from './QuantityControl';

import type {
  PaymentMethod,
  Product,
  SaleItem,
} from '../types/sale';

export interface SaleFormProps {
  products: Product[];
  onCancel: () => void;
  onReview: (
    cliente: string,
    pagamento: PaymentMethod,
    itens: SaleItem[],
  ) => void;
}

export function SaleFormStandard({
  products,
  onCancel,
  onReview,
}: SaleFormProps) {
  const [cliente, setCliente] = useState('');
  const [pagamento, setPagamento] =
    useState<PaymentMethod | ''>('');

  const [search, setSearch] = useState('');
  const [productId, setProductId] = useState('');

  const [items, setItems] =
    useState<SaleItem[]>([]);

  const [error, setError] = useState('');

  const currency = (value: number) =>
    value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });

  const filteredProducts = products.filter(
    (product) => {
      const term = search
        .toLowerCase()
        .trim();

      return (
        product.nome
          .toLowerCase()
          .includes(term) ||
        String(product.id).includes(term)
      );
    },
  );

  const total =
    items.reduce(
      (sum, item) =>
        sum +
        Math.round(
          item.produto.precoVenda * 100,
        ) *
          item.quantidade,
      0,
    ) / 100;

  function addProduct() {
    setError('');

    const product = products.find(
      (item) =>
        item.id === Number(productId),
    );

    if (!product) {
      setError('Selecione um produto.');
      return;
    }

    if (product.quantidadeEstoque <= 0) {
      setError(
        'Este produto está sem estoque.',
      );
      return;
    }

    const existing = items.find(
      (item) =>
        item.produto.id === product.id,
    );

    if (existing) {
      if (
        existing.quantidade >=
        product.quantidadeEstoque
      ) {
        setError(
          'Quantidade superior ao estoque disponível.',
        );
        return;
      }

      setItems((current) =>
        current.map((item) =>
          item.produto.id === product.id
            ? {
                ...item,
                quantidade:
                  item.quantidade + 1,
              }
            : item,
        ),
      );
    } else {
      setItems((current) => [
        ...current,
        {
          produto: product,
          quantidade: 1,
        },
      ]);
    }

    setProductId('');
    setSearch('');
  }

  function updateQuantity(
    id: number,
    quantity: number,
  ) {
    setError('');

    const product = products.find(
      (item) => item.id === id,
    );

    if (
      !product ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > product.quantidadeEstoque
    ) {
      setError(
        'Quantidade inválida ou estoque insuficiente.',
      );
      return;
    }

    setItems((current) =>
      current.map((item) =>
        item.produto.id === id
          ? {
              ...item,
              quantidade: quantity,
            }
          : item,
      ),
    );
  }

  function removeProduct(id: number) {
    setError('');

    setItems((current) =>
      current.filter(
        (item) =>
          item.produto.id !== id,
      ),
    );
  }

  function reviewSale() {
    if (!pagamento) {
      setError(
        'Selecione a forma de pagamento.',
      );
      return;
    }

    if (items.length === 0) {
      setError(
        'Adicione pelo menos um produto.',
      );
      return;
    }

    for (const item of items) {
      const product = products.find(
        (currentProduct) =>
          currentProduct.id ===
          item.produto.id,
      );

      if (
        !product ||
        !Number.isInteger(
          item.quantidade,
        ) ||
        item.quantidade < 1 ||
        item.quantidade >
          product.quantidadeEstoque
      ) {
        setError(
          `Quantidade inválida ou estoque insuficiente para ${item.produto.nome}.`,
        );

        return;
      }
    }

    setError('');

    onReview(
      cliente.trim(),
      pagamento,
      items,
    );
  }

  return (
    <div className="sale-form">
      <div className="sale-fields-grid">
        <label className="sale-field">
          <span>Cliente (opcional)</span>

          <input
            type="text"
            value={cliente}
            placeholder="Ex.: Maria"
            maxLength={120}
            onChange={(event) =>
              setCliente(
                event.target.value,
              )
            }
          />
        </label>

        <label className="sale-field">
          <span>
            Forma de pagamento *
          </span>

          <select
            value={pagamento}
            aria-required="true"
            onChange={(event) => {
              setPagamento(
                event.target
                  .value as
                  | PaymentMethod
                  | '',
              );

              setError('');
            }}
          >
            <option value="">
              Selecione
            </option>

            <option value="Dinheiro">
              Dinheiro
            </option>

            <option value="Pix">
              Pix
            </option>

            <option value="Cartão">
              Cartão
            </option>
          </select>
        </label>
      </div>

      <section className="sale-products-section">
        <h2>Produtos da venda</h2>

        <div className="sale-product-search">
          <input
            type="search"
            placeholder="Buscar produto por nome ou ID"
            aria-label="Buscar produto por nome ou ID"
            value={search}
            onChange={(event) => {
              setSearch(
                event.target.value,
              );

              setProductId('');
            }}
          />

          <select
            aria-label="Selecionar produto"
            value={productId}
            onChange={(event) =>
              setProductId(
                event.target.value,
              )
            }
          >
            <option value="">
              {filteredProducts.length
                ? 'Selecione um produto'
                : 'Nenhum produto encontrado'}
            </option>

            {filteredProducts.map(
              (product) => (
                <option
                  key={product.id}
                  value={product.id}
                  disabled={
                    product.quantidadeEstoque <=
                    0
                  }
                >
                  {product.nome} —{' '}
                  {currency(
                    product.precoVenda,
                  )}{' '}
                  (
                  {
                    product.quantidadeEstoque
                  }{' '}
                  disponíveis)
                </option>
              ),
            )}
          </select>

          <button
            type="button"
            className="sales-primary-button"
            onClick={addProduct}
          >
            + Adicionar
          </button>
        </div>

        <div className="sales-table-container">
          <table className="sales-table">
            <thead>
              <tr>
                <th scope="col">
                  Produto
                </th>

                <th scope="col">
                  Quantidade
                </th>

                <th scope="col">
                  Valor unitário
                </th>

                <th scope="col">
                  Subtotal
                </th>

                <th scope="col">
                  Ações
                </th>
              </tr>
            </thead>

            <tbody>
              {items.map((item) => (
                <tr
                  key={
                    item.produto.id
                  }
                >
                  <td>
                    {
                      item.produto
                        .nome
                    }
                  </td>

                  <td>
                    <QuantityControl
                      value={
                        item.quantidade
                      }
                      max={
                        item.produto
                          .quantidadeEstoque
                      }
                      label={`Quantidade de ${item.produto.nome}`}
                      onChange={(
                        quantity,
                      ) =>
                        updateQuantity(
                          item
                            .produto
                            .id,
                          quantity,
                        )
                      }
                    />
                  </td>

                  <td>
                    {currency(
                      item.produto
                        .precoVenda,
                    )}
                  </td>

                  <td>
                    {currency(
                      item.produto
                        .precoVenda *
                        item.quantidade,
                    )}
                  </td>

                  <td>
                    <button
                      type="button"
                      className="sale-remove-button"
                      aria-label={`Remover ${item.produto.nome}`}
                      onClick={() =>
                        removeProduct(
                          item.produto
                            .id,
                        )
                      }
                    >
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <path d="M3 6h18M9 6V3h6v3" />
                        <path d="m5 6 1 15h12l1-15" />
                        <path d="M10 10v7M14 10v7" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}

              {items.length ===
                0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="sales-empty"
                  >
                    Nenhum produto
                    adicionado à
                    venda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div
        className="sale-total"
        aria-live="polite"
      >
        <strong>
          Total da venda
        </strong>

        <strong>
          {currency(total)}
        </strong>
      </div>

      {error && (
        <div
          className="sale-error"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="sale-form-actions">
        <button
          type="button"
          className="sales-secondary-button"
          onClick={onCancel}
        >
          Cancelar
        </button>

        <button
          type="button"
          className="sales-primary-button"
          onClick={reviewSale}
        >
          Finalizar venda
        </button>
      </div>
    </div>
  );
}