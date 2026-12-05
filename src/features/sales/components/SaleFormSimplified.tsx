
import { useState } from 'react';

import { QuantityControl } from './QuantityControl';
import type { SaleFormProps } from './SaleFormStandard';

export function SaleFormSimplified({
  products,
  onCancel,
  onReview,
}: SaleFormProps) {
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  const product = products.find(
    (p) => p.id === Number(productId),
  );

  const total =
    (Math.round((product?.precoVenda ?? 0) * 100) *
      quantity) / 100;

  function updateQuantity(value: number) {
    setError('');

    if (
      !product ||
      !Number.isInteger(value) ||
      value < 1 ||
      value > product.quantidadeEstoque
    ) {
      setError('Quantidade indisponível no estoque.');
      return;
    }

    setQuantity(value);
  }

  function reviewSale() {
    if (!product) {
      setError('Escolha o produto que deseja vender.');
      return;
    }

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      quantity > product.quantidadeEstoque
    ) {
      setError('Quantidade indisponível no estoque.');
      return;
    }

    setError('');

    // Compatibilidade temporária com SaleFormProps.
    // Cliente e pagamento não são enviados à API.
    onReview('', 'Dinheiro', [
      {
        produto: product,
        quantidade: quantity,
      },
    ]);
  }

  return (
    <div className="sale-form sale-form-simplified">
      <div className="sale-simple-row">
        <span className="sale-field-icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="12" cy="7" r="4" />
            <path d="M4 21v-3a8 8 0 0 1 16 0v3Z" />
          </svg>
        </span>

        <label className="sale-field">
          <span>Cliente (opcional)</span>

          <select disabled>
            <option>Indisponível na API atual</option>
          </select>
        </label>
      </div>

      <div className="sale-simple-row">
        <span className="sale-field-icon" aria-hidden="true">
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
          <span>Produto *</span>

          <select
            value={productId}
            onChange={(e) => {
              setProductId(e.target.value);
              setQuantity(1);
              setError('');
            }}
          >
            <option value="">
              {products.length
                ? 'Selecione o produto'
                : 'Nenhum produto disponível'}
            </option>

            {products.map((item) => (
              <option
                key={item.id}
                value={item.id}
                disabled={item.quantidadeEstoque <= 0}
              >
                {item.nome} —{' '}
                {item.precoVenda.toLocaleString('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                })}
                {item.quantidadeEstoque <= 0
                  ? ' (Sem estoque)'
                  : ''}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="sale-simple-row">
        <span className="sale-field-icon" aria-hidden="true">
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
          <span>Quantidade *</span>

          <QuantityControl
            value={quantity}
            max={Math.max(
              1,
              product?.quantidadeEstoque ?? 1,
            )}
            label="Quantidade do produto"
            onChange={updateQuantity}
          />

          {product && (
            <small>
              {product.quantidadeEstoque} unidades disponíveis
            </small>
          )}

          {!product && (
            <small>
              Selecione um produto primeiro.
            </small>
          )}
        </div>
      </div>

      <div className="sale-simple-row">
        <span className="sale-field-icon" aria-hidden="true">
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
          <span>Forma de pagamento</span>

          <select disabled>
            <option>Indisponível na API atual</option>
          </select>
        </label>
      </div>

      <div className="sale-total" aria-live="polite">
        <strong>Total da venda</strong>

        <strong>
          {total.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </strong>
      </div>

      {error && (
        <div className="sale-error" role="alert">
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
