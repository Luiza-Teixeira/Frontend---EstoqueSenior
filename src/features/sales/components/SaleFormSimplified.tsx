import { useState } from 'react';

import { QuantityControl } from './QuantityControl';

import type { SaleFormProps } from './SaleFormStandard';

import type {
  PaymentMethod,
  SaleItem,
} from '../types/sale';

export function SaleFormSimplified({
  products,
  onCancel,
  onReview,
}: SaleFormProps) {
  const [cliente, setCliente] =
    useState('');

  const [pagamento, setPagamento] =
    useState<PaymentMethod | ''>('');

  const [productId, setProductId] =
    useState('');

  const [quantity, setQuantity] =
    useState(1);

  const [items, setItems] =
    useState<SaleItem[]>([]);

  const [error, setError] =
    useState('');

  const product = products.find(
    (item) =>
      item.id === Number(productId),
  );

  const currency = (value: number) =>
    value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });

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

  function updateSelectionQuantity(
    value: number,
  ) {
    setError('');

    if (
      !product ||
      !Number.isInteger(value) ||
      value < 1 ||
      value >
        product.quantidadeEstoque
    ) {
      setError(
        'Quantidade indisponível no estoque.',
      );
      return;
    }

    setQuantity(value);
  }

  function addProduct() {
    setError('');

    if (!product) {
      setError(
        'Escolha o produto que deseja adicionar.',
      );
      return;
    }

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      quantity >
        product.quantidadeEstoque
    ) {
      setError(
        'Quantidade indisponível no estoque.',
      );
      return;
    }

    const existing = items.find(
      (item) =>
        item.produto.id ===
        product.id,
    );

    if (existing) {
      const nextQuantity =
        existing.quantidade +
        quantity;

      if (
        nextQuantity >
        product.quantidadeEstoque
      ) {
        setError(
          `Não há estoque suficiente de ${product.nome}.`,
        );
        return;
      }

      setItems((current) =>
        current.map((item) =>
          item.produto.id ===
          product.id
            ? {
                ...item,
                quantidade:
                  nextQuantity,
              }
            : item,
        ),
      );
    } else {
      setItems((current) => [
        ...current,
        {
          produto: product,
          quantidade: quantity,
        },
      ]);
    }

    setProductId('');
    setQuantity(1);
  }

  function updateItemQuantity(
    id: number,
    value: number,
  ) {
    setError('');

    const currentProduct =
      products.find(
        (item) => item.id === id,
      );

    if (
      !currentProduct ||
      !Number.isInteger(value) ||
      value < 1 ||
      value >
        currentProduct.quantidadeEstoque
    ) {
      setError(
        'Quantidade indisponível no estoque.',
      );
      return;
    }

    setItems((current) =>
      current.map((item) =>
        item.produto.id === id
          ? {
              ...item,
              quantidade: value,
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
        'Adicione pelo menos um produto à venda.',
      );
      return;
    }

    for (const item of items) {
      const currentProduct =
        products.find(
          (productItem) =>
            productItem.id ===
            item.produto.id,
        );

      if (
        !currentProduct ||
        item.quantidade <= 0 ||
        item.quantidade >
          currentProduct.quantidadeEstoque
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
    <div className="sale-form sale-form-simplified">
      <div className="sale-simple-row">
        <span
          className="sale-field-icon"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle
              cx="12"
              cy="7"
              r="4"
            />

            <path d="M4 21v-3a8 8 0 0 1 16 0v3Z" />
          </svg>
        </span>

        <label className="sale-field">
          <span>
            Cliente (opcional)
          </span>

          <input
            type="text"
            value={cliente}
            maxLength={120}
            placeholder="Ex.: Maria"
            onChange={(event) =>
              setCliente(
                event.target.value,
              )
            }
          />
        </label>
      </div>

      <div className="sale-simple-row">
        <span
          className="sale-field-icon"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="m12 2 9 5v10l-9 5-9-5V7Z" />
            <path d="m3 7 9 5 9-5M12 12v10" />
          </svg>
        </span>

        <label className="sale-field">
          <span>
            Produto *
          </span>

          <select
            value={productId}
            onChange={(event) => {
              setProductId(
                event.target.value,
              );

              setQuantity(1);
              setError('');
            }}
          >
            <option value="">
              {products.length
                ? 'Selecione o produto'
                : 'Nenhum produto disponível'}
            </option>

            {products.map(
              (item) => (
                <option
                  key={item.id}
                  value={item.id}
                  disabled={
                    item.quantidadeEstoque <=
                    0
                  }
                >
                  {item.nome} —{' '}
                  {currency(
                    item.precoVenda,
                  )}
                  {item.quantidadeEstoque <=
                  0
                    ? ' (Sem estoque)'
                    : ` (${item.quantidadeEstoque} disponíveis)`}
                </option>
              ),
            )}
          </select>
        </label>
      </div>

      <div className="sale-simple-row">
        <span
          className="sale-field-icon"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M2 12h10M7 7v10M15 12h7" />
          </svg>
        </span>

        <div className="sale-field">
          <span>
            Quantidade *
          </span>

          <QuantityControl
            value={quantity}
            max={Math.max(
              1,
              product
                ?.quantidadeEstoque ??
                1,
            )}
            label="Quantidade do produto"
            onChange={
              updateSelectionQuantity
            }
          />

          {product ? (
            <small>
              {
                product.quantidadeEstoque
              }{' '}
              unidades disponíveis
            </small>
          ) : (
            <small>
              Selecione um produto
              primeiro.
            </small>
          )}

          <button
            type="button"
            className="sales-primary-button"
            onClick={addProduct}
          >
            + Adicionar à venda
          </button>
        </div>
      </div>

      <section className="sale-products-section">
        <h2>
          Produtos adicionados
        </h2>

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
                  Subtotal
                </th>

                <th scope="col">
                  Remover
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
                        value,
                      ) =>
                        updateItemQuantity(
                          item
                            .produto
                            .id,
                          value,
                        )
                      }
                    />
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
                    colSpan={4}
                    className="sales-empty"
                  >
                    Nenhum produto
                    adicionado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="sale-simple-row">
        <span
          className="sale-field-icon"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect
              x="2"
              y="4"
              width="20"
              height="16"
              rx="3"
            />

            <path d="M2 9h20M6 15h5" />
          </svg>
        </span>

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