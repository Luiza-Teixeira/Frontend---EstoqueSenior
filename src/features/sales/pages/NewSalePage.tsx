import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useInterfaceMode } from '../../../hooks/useInterfaceMode';

import { SaleFormStandard } from '../components/SaleFormStandard';
import { SaleFormSimplified } from '../components/SaleFormSimplified';
import { SaleConfirmation } from '../components/SaleConfirmation';

import {
  createSale,
  getProducts,
} from '../services/sales-service';

import type {
  PaymentMethod,
  Product,
  Sale,
  SaleItem,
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

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reload, setReload] = useState(0);

  const [pendingSale, setPendingSale] =
    useState<PendingSale | null>(null);

  const [completedSale, setCompletedSale] =
    useState<Sale | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submissionLock = useRef(false);

  const isSimplified = mode === 'simplified';

  useEffect(() => {
    let active = true;

    getProducts()
      .then((data) => {
        if (active) {
          setProducts(data);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar os produtos.',
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [reload]);

  function refreshProducts() {
    setLoading(true);
    setLoadError('');
    setReload((current) => current + 1);
  }

  function reviewSale(
    cliente: string,
    pagamento: PaymentMethod,
    itens: SaleItem[],
  ) {
    setError('');

    setPendingSale({
      cliente,
      pagamento,
      itens,
    });
  }

  async function confirmSale() {
    if (!pendingSale || submissionLock.current) {
      return;
    }

    submissionLock.current = true;
    setSubmitting(true);
    setError('');

    try {
      const sale = await createSale(
        pendingSale.cliente,
        pendingSale.pagamento,
        pendingSale.itens,
      );

      setPendingSale(null);
      setCompletedSale(sale);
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
          <div
            className="sale-success-icon"
            aria-hidden="true"
          >
            ✓
          </div>

          <h1>Venda realizada com sucesso!</h1>

          <p>
            Venda V
            {String(completedSale.id).padStart(5, '0')}{' '}
            registrada no servidor.
          </p>

          <strong>
            {completedSale.valorTotal.toLocaleString(
              'pt-BR',
              {
                style: 'currency',
                currency: 'BRL',
              },
            )}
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
              onClick={() => {
                setCompletedSale(null);
                refreshProducts();
              }}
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
              : 'Adicione os produtos e finalize a venda.'}
          </p>
        </div>
      </header>

      {loading && (
        <p className="sales-loading" role="status">
          Carregando produtos...
        </p>
      )}

      {loadError && (
        <div className="sale-error" role="alert">
          <p>{loadError}</p>

          <button
            type="button"
            className="sales-secondary-button"
            onClick={refreshProducts}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && !loadError && (
        <>
          {products.length === 0 ? (
            <aside className="sales-tip">
              Nenhum produto cadastrado. Cadastre produtos
              antes de realizar uma venda.
            </aside>
          ) : isSimplified ? (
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
        </>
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