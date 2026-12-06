
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterfaceMode } from '../../../hooks/useInterfaceMode';
import {
  getSales,
  getSaleById,
} from '../services/sales-service';
import type { Sale } from '../types/sale';
import '../styles/sales.css';

const PAGE_SIZE = 4;

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

function formatSaleId(id: number) {
  return `V${String(id).padStart(5, '0')}`;
}

function formatDate(date: string) {
  return date.substring(0, 10).split('-').reverse().join('/');
}

export function SalesPage() {
  const { mode } = useInterfaceMode();
  const navigate = useNavigate();

  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);

  const [search, setSearch] = useState('');
  const [order, setOrder] = useState('recent');
  const [page, setPage] = useState(1);

  const [view, setView] = useState<
    'menu' | 'list' | 'search'
  >('menu');

  const [selectedSale, setSelectedSale] =
    useState<Sale | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const isSimplified = mode === 'simplified';

  useEffect(() => {
    let active = true;

    getSales()
      .then((data) => {
        if (active) {
          setSales(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar as vendas.',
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

  function refreshSales() {
    setLoading(true);
    setError('');
    setReload((current) => current + 1);
  }

  async function showDetails(id: number) {
    setDetailLoading(true);
    setDetailError('');
    setSelectedSale(null);

    try {
      const sale = await getSaleById(id);
      setSelectedSale(sale);
    } catch (err) {
      setDetailError(
        err instanceof Error
          ? err.message
          : 'Não foi possível consultar a venda.',
      );
    } finally {
      setDetailLoading(false);
    }
  }

  function openView(nextView: 'list' | 'search') {
    setSearch('');
    setPage(1);
    setSelectedSale(null);
    setDetailError('');
    setView(nextView);
  }

  const filteredSales = sales
    .filter((sale) => {
      const term = search.trim().toLowerCase();

      return (
        formatSaleId(sale.id).toLowerCase().includes(term) ||
        String(sale.id).includes(term) ||
        (sale.itens ?? []).some((item) =>
          item.produto.nome.toLowerCase().includes(term),
        )
      );
    })
    .sort((a, b) => {
      if (order === 'highest') {
        return b.valorTotal - a.valorTotal;
      }

      const dateA = a.dataHora ?? a.data;
      const dateB = b.dataHora ?? b.data;

      if (order === 'oldest') {
        return dateA.localeCompare(dateB) || a.id - b.id;
      }

      return dateB.localeCompare(dateA) || b.id - a.id;
    });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSales.length / PAGE_SIZE),
  );

  const currentPage = Math.min(page, totalPages);

  const visibleSales = filteredSales.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  if (isSimplified && view === 'menu') {
    return (
      <section className="sales-page">
        <header className="sales-heading">
          <div>
            <h1>Vendas</h1>
            <p>O que você deseja fazer?</p>
          </div>
        </header>

        <div className="sales-action-grid">
          <button
            type="button"
            className="sales-action-card"
            onClick={() => navigate('/vendas/nova')}
          >
            <span className="sales-action-icon" aria-hidden="true">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M2 3h3l3 13h12l2-10H6" />
                <path d="M11 10h6M14 7v6" />
                <circle cx="9" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
              </svg>
            </span>

            <strong>Realizar nova venda</strong>
            <span className="sales-action-arrow">›</span>
          </button>

          <button
            type="button"
            className="sales-action-card"
            onClick={() => openView('list')}
          >
            <span className="sales-action-icon" aria-hidden="true">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M9 5h12M9 12h12M9 19h12" />
                <circle cx="3" cy="5" r="1" />
                <circle cx="3" cy="12" r="1" />
                <circle cx="3" cy="19" r="1" />
              </svg>
            </span>

            <strong>Ver vendas realizadas</strong>
            <span className="sales-action-arrow">›</span>
          </button>

          <button
            type="button"
            className="sales-action-card"
            onClick={() => openView('search')}
          >
            <span className="sales-action-icon" aria-hidden="true">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="10" cy="10" r="7" />
                <path d="m15 15 7 7" />
              </svg>
            </span>

            <strong>Consultar uma venda</strong>
            <span className="sales-action-arrow">›</span>
          </button>
        </div>

        <aside className="sales-tip">
          <span aria-hidden="true">ⓘ</span>
          <div>
            <strong>Dica</strong>
            <p>
              Registre as vendas e acompanhe o desempenho
              do seu negócio.
            </p>
          </div>
        </aside>
      </section>
    );
  }

  return (
    <section className="sales-page">
      {isSimplified && (
        <button
          type="button"
          className="sales-secondary-button"
          onClick={() => {
            setView('menu');
            setSelectedSale(null);
          }}
        >
          ← Voltar
        </button>
      )}

      <header className="sales-heading">
        <div>
          <h1>
            {isSimplified && view === 'search'
              ? 'Consultar uma venda'
              : 'Vendas'}
          </h1>

          <p>
            {isSimplified && view === 'search'
              ? 'Busque pelo número da venda ou pelo produto.'
              : 'Gerencie as vendas realizadas e registre novas.'}
          </p>
        </div>

        <button
          type="button"
          className="sales-primary-button"
          onClick={() => navigate('/vendas/nova')}
        >
          + Nova venda
        </button>
      </header>

      <div className="sales-filters">
        <input
          type="search"
          placeholder="Buscar venda por número ou produto"
          aria-label="Buscar venda por número ou produto"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
            setSelectedSale(null);
          }}
        />

        <select
          aria-label="Ordenar vendas"
          value={order}
          onChange={(event) => {
            setOrder(event.target.value);
            setPage(1);
          }}
        >
          <option value="recent">Mais recente</option>
          <option value="oldest">Mais antiga</option>
          <option value="highest">Maior valor</option>
        </select>

        <button
          type="button"
          className="sales-secondary-button"
          disabled={loading}
          onClick={refreshSales}
        >
          Atualizar vendas
        </button>
      </div>

      {loading && (
        <p className="sales-loading" role="status">
          Carregando vendas...
        </p>
      )}

      {error && (
        <div className="sale-error" role="alert">
          <p>{error}</p>
          <button
            type="button"
            className="sales-secondary-button"
            onClick={refreshSales}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="sales-table-container">
            <table className="sales-table">
              <thead>
                <tr>
                  <th scope="col">Nº da venda</th>
                  <th scope="col">Cliente</th>
                  <th scope="col">Data</th>
                  <th scope="col">Valor (R$)</th>
                  <th scope="col">Pagamento</th>
                  <th scope="col">Ações</th>
                </tr>
              </thead>

              <tbody>
                {visibleSales.map((sale) => (
                  <tr key={sale.id}>
                    <td>{formatSaleId(sale.id)}</td>
                    <td>{sale.cliente}</td>
                    <td>{formatDate(sale.data)}</td>
                    <td>{formatCurrency(sale.valorTotal)}</td>
                    <td>{sale.pagamento}</td>

                    <td>
                      <button
                        type="button"
                        className="sales-detail-button"
                        aria-label={`Ver detalhes da venda ${formatSaleId(sale.id)}`}
                        disabled={detailLoading}
                        onClick={() => showDetails(sale.id)}
                      >
                        <svg
                          width="22"
                          height="22"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          aria-hidden="true"
                        >
                          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}

                {visibleSales.length === 0 && (
                  <tr>
                    <td colSpan={6} className="sales-empty">
                      Nenhuma venda encontrada.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <footer className="sales-pagination-footer">
            <span aria-live="polite">
              Mostrando {visibleSales.length} de{' '}
              {filteredSales.length} vendas
            </span>

            <nav
              className="sales-pagination"
              aria-label="Paginação de vendas"
            >
              <button
                type="button"
                aria-label="Página anterior"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                ‹
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1,
              ).map((number) => (
                <button
                  type="button"
                  key={number}
                  aria-current={
                    currentPage === number ? 'page' : undefined
                  }
                  className={
                    currentPage === number ? 'active' : ''
                  }
                  onClick={() => setPage(number)}
                >
                  {number}
                </button>
              ))}

              <button
                type="button"
                aria-label="Próxima página"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                ›
              </button>
            </nav>
          </footer>
        </>
      )}

      {detailLoading && (
        <p role="status">Carregando detalhes da venda...</p>
      )}

      {detailError && (
        <p className="sale-error" role="alert">
          {detailError}
        </p>
      )}

      {selectedSale && (
        <section
          className="sales-details"
          aria-label="Detalhes da venda"
        >
          <h2>Venda {formatSaleId(selectedSale.id)}</h2>

          <p>Data: {formatDate(selectedSale.data)}</p>

          <div className="sales-table-container">
            <table className="sales-table">
              <thead>
                <tr>
                  <th scope="col">Produto</th>
                  <th scope="col">Quantidade</th>
                  <th scope="col">Valor unitário</th>
                  <th scope="col">Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {(selectedSale.itens ?? []).map((item) => (
                  <tr key={item.id ?? item.produto.id}>
                    <td>{item.produto.nome}</td>
                    <td>{item.quantidade}</td>
                    <td>
                      {item.valorUnitario !== undefined
                        ? formatCurrency(item.valorUnitario)
                        : 'Não informado'}
                    </td>
                    <td>
                      {item.subtotal !== undefined
                        ? formatCurrency(item.subtotal)
                        : 'Não informado'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sale-total">
            <strong>Total da venda</strong>
            <strong>
              {formatCurrency(selectedSale.valorTotal)}
            </strong>
          </div>

          <button
            type="button"
            className="sales-secondary-button"
            onClick={() => setSelectedSale(null)}
          >
            Fechar detalhes
          </button>
        </section>
      )}
    </section>
  );
}
