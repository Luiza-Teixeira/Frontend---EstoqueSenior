
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterfaceMode } from '../../../hooks/useInterfaceMode';
import { SaleFormStandard } from '../components/SaleFormStandard';
import { SaleFormSimplified } from '../components/SaleFormSimplified';
import { SaleConfirmation } from '../components/SaleConfirmation';
import { createSale, getProducts } from '../services/sales-service';
import type {
  Sale,
  SaleItem,
  PaymentMethod,
} from '../types/sale';

import '../styles/sales.css';
import '../styles/sale-form.css';

interface PendingSale {
  cliente: string;
  pagamento: PaymentMethod;
  itens: SaleItem[];
}

export function NewSalePage() {
  const navigate = useNavigate();
  const { mode } = useInterfaceMode();

  const [products, setProducts] = useState(getProducts);
  const [pendingSale, setPendingSale] =
    useState<PendingSale | null>(null);

  const [completedSale, setCompletedSale] =
    useState<Sale | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const submissionLock = useRef(false);

  const isSimplified = mode === 'simplified';

  function reviewSale(
    cliente: string,
    pagamento: PaymentMethod,
    itens: SaleItem[],
  ) {
    setError('');
    setPendingSale({ cliente, pagamento, itens });
  }

  function confirmSale() {
    if (!pendingSale || submissionLock.current) {
      return;
    }

    submissionLock.current = true;
    setSubmitting(true);
    setError('');

    try {
      const sale = createSale(
        pendingSale.cliente,
        pendingSale.pagamento,
        pendingSale.itens,
      );

      setPendingSale(null);
      setCompletedSale(sale);
      setProducts(getProducts());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível registrar a venda.',
      );
    } finally {
      setSubmitting(false);
      submissionLock.current = false;
    }
  }

  function cancelSale() {
    navigate('/vendas');
  }

  if (completedSale) {
    return (
      <section className="sales-page">
        <div className="sale-success" role="status">
          <div className="sale-success-icon" aria-hidden="true">
            ✓
          </div>

          <h1>Venda realizada com sucesso!</h1>

          <p>
            Venda V{String(completedSale.id).padStart(5, '0')}
            {' '}registrada no ambiente de demonstração.
          </p>

          <strong>
            {completedSale.valorTotal.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </strong>

          <div className="sale-form-actions">
            <button
              type="button"
              className="sales-secondary-button"
              onClick={() => navigate('/vendas')}
            >
              Voltar para vendas
            </button>

            <button
              type="button"
              className="sales-primary-button"
              onClick={() => setCompletedSale(null)}
            >
              Realizar outra venda
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="sales-page">
      <button
        type="button"
        className="sale-back-button"
        onClick={cancelSale}
      >
        ← Vendas
      </button>

      <header className="sales-heading">
        <div>
          <h1>Realizar venda</h1>

          <p>
            {isSimplified
              ? 'Preencha as informações e finalize a venda.'
              : 'Adicione os produtos, informe o cliente e finalize a venda.'}
          </p>
        </div>
      </header>

      {isSimplified ? (
        <SaleFormSimplified
          products={products}
          onCancel={cancelSale}
          onReview={reviewSale}
        />
      ) : (
        <SaleFormStandard
          products={products}
          onCancel={cancelSale}
          onReview={reviewSale}
        />
      )}

      {pendingSale && (
        <SaleConfirmation
          cliente={pendingSale.cliente}
          pagamento={pendingSale.pagamento}
          itens={pendingSale.itens}
          onConfirm={confirmSale}
          onCancel={() => setPendingSale(null)}
          submitting={submitting}
          error={error}
        />
      )}
    </section>
  );
}
