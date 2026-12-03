
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterfaceMode } from '../../../hooks/useInterfaceMode';
import { getSales } from '../services/sales-service';
import type { Sale } from '../types/sale';
import '../styles/sales.css';

export function SalesPage() {
  const { mode } = useInterfaceMode();
  const navigate = useNavigate();

  const [sales] = useState(getSales);
  const [search, setSearch] = useState('');
  const [payment, setPayment] = useState('');
  const [order, setOrder] = useState('recent');
  const [showList, setShowList] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);

  const isSimplified = mode === 'simplified';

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
    return date.split('-').reverse().join('/');
  }

  const filteredSales = sales
    .filter((sale) => {
      const term = search.trim().toLowerCase();

      const matchesSearch =
        sale.cliente.toLowerCase().includes(term) ||
        formatSaleId(sale.id).toLowerCase().includes(term) ||
        String(sale.id).includes(term);

      const matchesPayment =
        !payment || sale.pagamento === payment;

      return matchesSearch && matchesPayment;
    })
    .sort((a, b) => {
      if (order === 'highest') {
        return b.valorTotal - a.valorTotal;
      }

      if (order === 'oldest') {
        return a.data.localeCompare(b.data) || a.id - b.id;
      }

      return b.data.localeCompare(a.data) || b.id - a.id;
    });

  // MODO SIMPLIFICADO

  if (isSimplified && !showList) {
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
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 3h3l3 13h12l2-10H6" />
                <path d="M11 10h6M14 7v6" />
                <circle cx="9" cy="21" r="1" />
                <circle cx="19" cy="21" r="1" />
              </svg>
            </span>

            <strong>Realizar nova venda</strong>

            <span className="sales-action-arrow" aria-hidden="true">
              ›
            </span>
          </button>

          <button
            type="button"
            className="sales-action-card"
            onClick={() => {
              setSearch('');
              setPayment('');
              setSelectedSale(null);
              setShowList(true);
            }}
          >
            <span className="sales-action-icon" aria-hidden="true">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M9 5h12M9 12h12M9 19h12" />
                <circle cx="3" cy="5" r="1" />
                <circle cx="3" cy="12" r="1" />
                <circle cx="3" cy="19" r="1" />
              </svg>
            </span>

            <strong>Ver vendas realizadas</strong>

            <span className="sales-action-arrow" aria-hidden="true">
              ›
            </span>
          </button>

          <button
            type="button"
            className="sales-action-card"
            onClick={() => {
              setSearch('');
              setPayment('');
              setSelectedSale(null);
              setShowList(true);
            }}
          >
            <span className="sales-action-icon" aria-hidden="true">
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <circle cx="10" cy="10" r="7" />
                <path d="m15 15 7 7" />
              </svg>
            </span>

            <strong>Consultar uma venda</strong>

            <span className="sales-action-arrow" aria-hidden="true">
              ›
            </span>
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

  // MODO PADRÃO E LISTAGEM DE VENDAS

  return (
    <section className="sales-page">
      {isSimplified && (
        <button
          type="button"
          className="sales-secondary-button"
          onClick={() => {
            setShowList(false);
            setSelectedSale(null);
          }}
        >
          ← Voltar
        </button>
      )}

      <header className="sales-heading">
        <div>
          <h1>Vendas</h1>

          <p>
            Gerencie as vendas realizadas e registre novas.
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
          placeholder="Buscar venda por cliente ou nº"
          aria-label="Buscar venda por cliente ou número"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setSelectedSale(null);
          }}
        />

        <select
          aria-label="Filtrar por forma de pagamento"
          value={payment}
          onChange={(event) => {
            setPayment(event.target.value);
            setSelectedSale(null);
          }}
        >
          <option value="">Filtrar pagamento</option>
          <option value="Cartão">Cartão</option>
          <option value="Pix">Pix</option>
          <option value="Dinheiro">Dinheiro</option>
        </select>

        <select
          aria-label="Ordenar vendas"
          value={order}
          onChange={(event) => setOrder(event.target.value)}
        >
          <option value="recent">Mais recente</option>
          <option value="oldest">Mais antiga</option>
          <option value="highest">Maior valor</option>
        </select>
      </div>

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
            {filteredSales.map((sale) => (
              <tr key={sale.id}>
                <td>{formatSaleId(sale.id)}</td>

                <td>{sale.cliente}</td>

                <td>{formatDate(sale.data)}</td>

                <td>{formatCurrency(sale.valorTotal)}</td>

                <td>
                  <span
                    className={`sales-payment ${
                      sale.pagamento === 'Pix'
                        ? 'sales-payment-pix'
                        : sale.pagamento === 'Dinheiro'
                          ? 'sales-payment-cash'
                          : 'sales-payment-card'
                    }`}
                  >
                    {sale.pagamento}
                  </span>
                </td>

                <td>
                  <button
                    type="button"
                    className="sales-detail-button"
                    aria-label={`Ver detalhes da venda ${formatSaleId(sale.id)}`}
                    onClick={() => setSelectedSale(sale)}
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

            {filteredSales.length === 0 && (
              <tr>
                <td colSpan={6} className="sales-empty">
                  Nenhuma venda encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className="sales-footer" aria-live="polite">
        Mostrando {filteredSales.length} de {sales.length} vendas
      </footer>

      {selectedSale && (
        <section
          className="sales-details"
          aria-label="Detalhes da venda"
        >
          <h2>
            Venda {formatSaleId(selectedSale.id)}
          </h2>

          <p>
            <strong>Cliente:</strong> {selectedSale.cliente}
          </p>

          <p>
            <strong>Data:</strong> {formatDate(selectedSale.data)}
          </p>

          <p>
            <strong>Pagamento:</strong> {selectedSale.pagamento}
          </p>

          {selectedSale.itens && selectedSale.itens.length > 0 && (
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
                  {selectedSale.itens.map((item) => (
                    <tr key={item.produto.id}>
                      <td>{item.produto.nome}</td>

                      <td>{item.quantidade}</td>

                      <td>
                        {formatCurrency(item.produto.precoVenda)}
                      </td>

                      <td>
                        {formatCurrency(
                          item.produto.precoVenda * item.quantidade,
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p>
            <strong>
              Total: {formatCurrency(selectedSale.valorTotal)}
            </strong>
          </p>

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
