
import { useEffect, useRef } from 'react';
import type {
  SaleItem,
  PaymentMethod,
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
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  const total = itens.reduce(
    (sum, item) =>
      sum + Math.round(item.produto.precoVenda * 100) *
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

      <p>Confira as informações antes de finalizar.</p>

      <div className="sale-confirmation-info">
        <p>
          <strong>Cliente:</strong>{' '}
          {cliente || 'Não informado'}
        </p>

        <p>
          <strong>Pagamento:</strong> {pagamento}
        </p>

        <ul>
          {itens.map((item) => (
            <li key={item.produto.id}>
              {item.produto.nome} × {item.quantidade}
            </li>
          ))}
        </ul>
      </div>

      <div className="sale-total">
        <strong>Total</strong>
        <strong>
          {total.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </strong>
      </div>

      {error && (
        <p className="sale-error" role="alert">
          {error}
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
          disabled={submitting}
          onClick={onConfirm}
        >
          {submitting ? 'Registrando...' : 'Confirmar venda'}
        </button>
      </div>
    </dialog>
  );
}
