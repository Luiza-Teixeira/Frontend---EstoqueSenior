import { Link } from 'react-router-dom';

import { useHomeSales } from '../hooks/useHomeSales';
import { useHomeProducts } from '../hooks/useHomeProducts';
import { useDashboardSummary } from '../hooks/useDashboardSummary';

import { useInterfaceMode } from '../../../hooks/useInterfaceMode';

import '../styles/home.css';

type HomeIconProps = {
  className?: string;
};

function ProductIcon({
  className,
}: HomeIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3 4.5 7.2 12 11.4l7.5-4.2L12 3Z" />
      <path d="M4.5 7.2v8.6L12 20l7.5-4.2V7.2" />
      <path d="M12 11.4V20" />
    </svg>
  );
}

function InventoryIcon({
  className,
}: HomeIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 8h16v11H4z" />
      <path d="M7 5h10l2 3H5l2-3Z" />
      <path d="M8 12h3v3H8z" />
      <path d="M13 12h3v3h-3z" />
    </svg>
  );
}

function SaleIcon({
  className,
}: HomeIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 4h2l2.1 9.1a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 1.9-1.4L20 8H6.2" />

      <circle
        cx="9.5"
        cy="19"
        r="1.2"
      />

      <circle
        cx="17"
        cy="19"
        r="1.2"
      />
    </svg>
  );
}

function HistoryIcon({
  className,
}: HomeIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="8"
      />

      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function RevenueIcon({
  className,
}: HomeIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="5"
        width="18"
        height="14"
        rx="2"
      />

      <path d="M7 12h10" />
      <path d="M12 8v8" />
      <path d="M15 9.5c-.6-.8-1.6-1.2-3-1.2-1.7 0-2.8.7-2.8 1.8 0 2.7 5.6 1.2 5.6 3.8 0 1.1-1.1 1.8-2.8 1.8-1.4 0-2.5-.4-3.1-1.3" />
    </svg>
  );
}

function AlertIcon({
  className,
}: HomeIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.3 3.9 2.5 18a2 2 0 0 0 1.8 3h15.4a2 2 0 0 0 1.8-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />

      <path d="M12 9v4" />

      <circle
        cx="12"
        cy="17"
        r=".7"
      />
    </svg>
  );
}

function formatCurrency(
  value: number,
) {
  return new Intl.NumberFormat(
    'pt-BR',
    {
      style: 'currency',
      currency: 'BRL',
    },
  ).format(value ?? 0);
}

function formatSaleProducts(
  productNames: string[],
) {
  if (
    productNames.length === 0
  ) {
    return 'Produtos não informados';
  }

  if (
    productNames.length <= 2
  ) {
    return productNames.join(
      ', ',
    );
  }

  return `${productNames
    .slice(0, 2)
    .join(', ')} +${
    productNames.length - 2
  }`;
}

const simplifiedActions = [
  {
    id: 'sale',
    to: '/vendas',
    label: 'Registrar venda',
    description:
      'Fazer uma nova venda.',
    color: 'green',
    Icon: SaleIcon,
  },
  {
    id: 'entry',
    to: '/estoque/entrada',
    label:
      'Registrar entrada de mercadoria',
    description:
      'Registrar mercadorias que chegaram.',
    color: 'blue',
    Icon: ProductIcon,
  },
  {
    id: 'inventory',
    to: '/estoque',
    label: 'Consultar estoque',
    description:
      'Ver a quantidade disponível.',
    color: 'orange',
    Icon: InventoryIcon,
  },
  {
    id: 'history',
    to: '/historico',
    label: 'Ver histórico',
    description:
      'Consultar vendas e movimentações.',
    color: 'indigo',
    Icon: HistoryIcon,
  },
];

function SimplifiedHome() {
  const {
    summary,
    isLoading,
    errorMessage,
    retry,
  } = useDashboardSummary();

  return (
    <section
      className="home-page home-page--simplified"
      aria-labelledby="home-title"
    >
      <header className="home-heading">
        <h1 id="home-title">
          O que você deseja fazer?
        </h1>

        <p>
          Escolha uma ação principal
          para continuar.
        </p>
      </header>

      <div
        className="simplified-actions"
        aria-label="Ações principais"
      >
        {simplifiedActions.map(
          (action) => {
            const { Icon } =
              action;

            return (
              <Link
                key={action.id}
                to={action.to}
                className={`simplified-action-card action--${action.color}`}
              >
                <span className="action-icon-wrapper">
                  <Icon className="home-action-icon" />
                </span>

                <span className="action-content">
                  <strong>
                    {
                      action.label
                    }
                  </strong>

                  <span>
                    {
                      action.description
                    }
                  </span>
                </span>

                <span
                  className="home-action-arrow"
                  aria-hidden="true"
                >
                  ›
                </span>
              </Link>
            );
          },
        )}
      </div>

      {isLoading && (
        <p
          className="home-status-message"
          role="status"
        >
          Carregando o resumo do
          dia...
        </p>
      )}

      {errorMessage && (
        <div
          className="home-status-message"
          role="alert"
        >
          <p>{errorMessage}</p>

          <button
            type="button"
            className="home-retry-button"
            onClick={retry}
          >
            Tentar novamente
          </button>
        </div>
      )}

      <div
        className="simplified-summary"
        aria-label="Resumo do dia"
        aria-busy={isLoading}
      >
        <article className="simplified-summary-card action--orange">
          <span className="action-icon-wrapper">
            <AlertIcon className="home-action-icon" />
          </span>

          <div className="summary-content">
            <span>
              Estoque baixo:
            </span>

            <strong>
              {isLoading
                ? '...'
                : summary
                  ? `${
                      summary.quantidadeProdutosEstoqueBaixo
                    } ${
                      summary.quantidadeProdutosEstoqueBaixo ===
                      1
                        ? 'produto'
                        : 'produtos'
                    }`
                  : '—'}
            </strong>
          </div>
        </article>

        <article className="simplified-summary-card action--blue">
          <span className="action-icon-wrapper">
            <SaleIcon className="home-action-icon" />
          </span>

          <div className="summary-content">
            <span>
              Vendas de hoje:
            </span>

            <strong>
              {isLoading
                ? '...'
                : summary
                  ? formatCurrency(
                      summary.valorTotalVendidoDia,
                    )
                  : '—'}
            </strong>
          </div>
        </article>
      </div>
    </section>
  );
}

function StandardHome() {
  const {
    summary,
    isLoading,
    errorMessage,
    retry,
  } = useDashboardSummary();

  const {
    sales,
    isLoading:
      isSalesLoading,
    errorMessage:
      salesErrorMessage,
    retry: retrySales,
  } = useHomeSales();

  const {
    products,
    isLoading:
      isProductsLoading,
    errorMessage:
      productsErrorMessage,
    retry: retryProducts,
  } = useHomeProducts();

  const data =
    errorMessage
      ? null
      : summary;

  const outOfStockProducts =
    products.filter(
      (product) =>
        product.quantidadeEstoque ===
        0,
    );

  const lowStockProducts =
    products.filter(
      (product) =>
        product.quantidadeEstoque <=
        product.estoqueMinimo,
    );

  const cards = [
    {
      label:
        'Vendas do dia',

      value: data
        ? formatCurrency(
            data.valorTotalVendidoDia,
          )
        : '—',

      description: data
        ? `${
            data.quantidadeVendasDia
          } ${
            data.quantidadeVendasDia ===
            1
              ? 'venda realizada'
              : 'vendas realizadas'
          } hoje`
        : 'Resumo das vendas de hoje',

      color: 'green',
      Icon: RevenueIcon,
    },
    {
      label:
        'Produtos cadastrados',

      value:
        data
          ?.totalProdutosCadastrados ??
        '—',

      description:
        'Total de produtos cadastrados',

      color: 'blue',
      Icon: ProductIcon,
    },
    {
      label:
        'Estoque baixo',

      value: isProductsLoading
        ? '...'
        : productsErrorMessage
          ? '—'
          : lowStockProducts.length,

      description:
        'Produtos que precisam de atenção',

      color: 'orange',
      Icon: AlertIcon,
    },
    {
      label: 'Sem estoque',

      value: isProductsLoading
        ? '...'
        : productsErrorMessage
          ? '—'
          : outOfStockProducts.length,

      description:
        'Produtos com quantidade zerada',

      color: 'red',
      Icon: InventoryIcon,
    },
  ];

  return (
    <section
      className="home-page home-page--standard"
      aria-labelledby="home-title"
    >
      <header className="standard-home-header">
        <div className="home-heading">
          <h1 id="home-title">
            Visão geral
          </h1>

          <p>
            Acompanhe as vendas, o
            estoque e os principais
            alertas da sua loja.
          </p>
        </div>

        <div className="standard-header-actions">
          <Link
            to="/vendas"
            className="standard-action-button action--green"
          >
            <SaleIcon className="standard-button-icon" />

            Nova venda
          </Link>

          <Link
            to="/estoque/entrada"
            className="standard-action-button action--blue"
          >
            <ProductIcon className="standard-button-icon" />

            Registrar entrada de
            mercadoria
          </Link>
        </div>
      </header>

      {isLoading && (
        <p
          className="home-status-message"
          role="status"
        >
          Carregando o resumo do
          dia...
        </p>
      )}

      {errorMessage && (
        <div
          className="home-status-message"
          role="alert"
        >
          <p>{errorMessage}</p>

          <button
            type="button"
            className="home-retry-button"
            onClick={retry}
          >
            Tentar novamente
          </button>
        </div>
      )}

      <div
        className="standard-dashboard-cards"
        aria-label="Indicadores da loja"
        aria-busy={isLoading}
      >
        {cards.map((card) => {
          const { Icon } =
            card;

          return (
            <article
              key={card.label}
              className={`standard-dashboard-card action--${card.color}`}
            >
              <div className="standard-card-heading">
                <span className="standard-card-icon">
                  <Icon className="home-action-icon" />
                </span>

                <span>
                  {card.label}
                </span>
              </div>

              <strong>
                {isLoading
                  ? '...'
                  : card.value}
              </strong>

              <small>
                {
                  card.description
                }
              </small>
            </article>
          );
        })}
      </div>

      <div className="standard-dashboard-panels">
        <section
          className="standard-panel"
          aria-labelledby="recent-sales-title"
        >
          <header className="standard-panel-header">
            <h2 id="recent-sales-title">
              Últimas vendas
            </h2>

            <Link to="/historico">
              Ver histórico
            </Link>
          </header>

          <div className="standard-table-wrapper">
            <table className="standard-sales-table">
              <thead>
                <tr>
                  <th scope="col">
                    Data e hora
                  </th>

                  <th scope="col">
                    Produtos
                  </th>

                  <th scope="col">
                    Valor
                  </th>
                </tr>
              </thead>

              <tbody>
                {isSalesLoading ? (
                  <tr>
                    <td colSpan={3}>
                      <p className="standard-empty-message">
                        Carregando
                        vendas...
                      </p>
                    </td>
                  </tr>
                ) : salesErrorMessage ? (
                  <tr>
                    <td colSpan={3}>
                      <p className="standard-empty-message">
                        {
                          salesErrorMessage
                        }
                      </p>

                      <button
                        type="button"
                        onClick={
                          retrySales
                        }
                      >
                        Tentar
                        novamente
                      </button>
                    </td>
                  </tr>
                ) : sales.length ===
                  0 ? (
                  <tr>
                    <td colSpan={3}>
                      <p className="standard-empty-message">
                        Nenhuma venda
                        registrada.
                      </p>
                    </td>
                  </tr>
                ) : (
                  sales
                    .slice(0, 5)
                    .map(
                      (sale) => (
                        <tr
                          key={
                            sale.id
                          }
                        >
                          <td>
                            {new Date(
                              sale.dataHora,
                            ).toLocaleString(
                              'pt-BR',
                            )}
                          </td>

                          <td>
                            {formatSaleProducts(
                              sale.itens.map(
                                (
                                  item,
                                ) =>
                                  item
                                    .produto
                                    .nome,
                              ),
                            )}
                          </td>

                          <td>
                            {formatCurrency(
                              Number(
                                sale.valorTotal,
                              ),
                            )}
                          </td>
                        </tr>
                      ),
                    )
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section
          className="standard-panel"
          aria-labelledby="low-stock-title"
        >
          <header className="standard-panel-header">
            <h2 id="low-stock-title">
              Produtos com estoque
              baixo
            </h2>
          </header>

          <p className="standard-panel-description">
            Reponha em breve para
            evitar a falta de
            produtos.
          </p>

          {isProductsLoading ? (
            <p
              className="standard-empty-message"
              role="status"
            >
              Carregando produtos...
            </p>
          ) : productsErrorMessage ? (
            <div
              className="standard-stock-placeholder"
              role="alert"
            >
              <AlertIcon className="home-action-icon" />

              <div>
                <p>
                  {
                    productsErrorMessage
                  }
                </p>

                <button
                  type="button"
                  className="home-retry-button"
                  onClick={
                    retryProducts
                  }
                >
                  Tentar novamente
                </button>
              </div>
            </div>
          ) : lowStockProducts.length ===
            0 ? (
            <p
              className="standard-empty-message"
              role="status"
            >
              Nenhum produto com
              estoque baixo no
              momento.
            </p>
          ) : (
            <ul className="standard-stock-list">
              {lowStockProducts.map(
                (product) => (
                  <li
                    key={
                      product.id
                    }
                    className="standard-stock-item"
                  >
                    <div className="standard-stock-item-info">
                      <strong>
                        {
                          product.nome
                        }
                      </strong>

                      <span>
                        Estoque
                        mínimo:{' '}
                        {
                          product.estoqueMinimo
                        }{' '}
                        un.
                      </span>
                    </div>

                    <strong className="standard-stock-quantity">
                      {
                        product.quantidadeEstoque
                      }{' '}
                      un.
                    </strong>
                  </li>
                ),
              )}
            </ul>
          )}

          <Link
            to="/estoque"
            className="standard-panel-link"
          >
            Consultar estoque
          </Link>
        </section>
      </div>
    </section>
  );
}

export function HomePage() {
  const { mode } =
    useInterfaceMode();

  if (
    mode === 'simplified'
  ) {
    return <SimplifiedHome />;
  }

  return <StandardHome />;
}