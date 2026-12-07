import {
  useEffect,
  useRef,
} from 'react';

import type {
  PaymentMethod,
  SaleItem,
} from '../types/sale';

interface SaleConfirmationProps {
  cliente: string;
  pagamento: PaymentMethod;
  itens: SaleItem[];
  onConfirm: () => void;
  onCancel: () => void;
  submitting: boolean;
  error: string;
}

export function SaleConfirmation({
  cliente,
  pagamento,
  itens,
  onConfirm,
  onCancel,
  submitting,
  error,
}: SaleConfirmationProps) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog =
      dialogRef.current;

    if (
      dialog &&
      !dialog.open
    ) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  const currency = (value: number) =>
    value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });

  const total =
    itens.reduce(
      (sum, item) =>
        sum +
        Math.round(
          item.produto.precoVenda *
            100,
        ) *
          item.quantidade,
      0,
    ) / 100;

  return (
    <dialog
      ref={dialogRef}
      className="sale-confirmation"
      aria-labelledby="sale-confirmation-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!submitting) {
          onCancel();
        }
      }}
    >
      <h2 id="sale-confirmation-title">
        Confirmar venda
      </h2>

      <p>
        Confira os dados antes de
        finalizar a venda.
      </p>

      <div className="sale-confirmation-info">
        <p>
          <strong>
            Cliente:{' '}
          </strong>

          {cliente.trim() ||
            'Não informado'}
        </p>

        <p>
          <strong>
            Forma de pagamento:{' '}
          </strong>

          {pagamento}
        </p>
      </div>

      <div className="sale-confirmation-info">
        <strong>
          Produtos da venda:
        </strong>

        <ul>
          {itens.map((item) => (
            <li
              key={
                item.produto.id
              }
            >
              {
                item.produto.nome
              }{' '}
              × {item.quantidade}
              {' — '}
              {currency(
                (Math.round(
                  item.produto
                    .precoVenda *
                    100,
                ) *
                  item.quantidade) /
                  100,
              )}
            </li>
          ))}
        </ul>
      </div>

      <div
        className="sale-total"
        aria-live="polite"
      >
        <strong>Total</strong>

        <strong>
          {currency(total)}
        </strong>
      </div>

      {error && (
        <p
          className="sale-error"
          role="alert"
        >
          {error}
        </p>
      )}

      {submitting && (
        <p role="status">
          Registrando venda no
          servidor...
        </p>
      )}

      <div className="sale-form-actions">
        <button
          type="button"
          className="sales-secondary-button"
          disabled={submitting}
          onClick={onCancel}
        >
          Voltar
        </button>

        <button
          type="button"
          className="sales-primary-button"
          disabled={
            submitting ||
            itens.length === 0
          }
          onClick={onConfirm}
        >
          {submitting
            ? 'Registrando...'
            : 'Confirmar venda'}
        </button>
      </div>
    </dialog>
  );
}