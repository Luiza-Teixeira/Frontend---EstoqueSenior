import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Link,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';

import { useInterfaceMode } from '../../../hooks/useInterfaceMode';

import { listStock } from '../services/inventory-service';

import type {
  StockItem,
  StockSituation,
} from '../types/inventory';

import { STOCK_STATUS } from '../utils/stock';

import '../styles/inventory.css';

const PAGE_SIZE = 8;

function StockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="inventory-card-icon"
    >
      <path d="M4 7h16M5 7l1 13h12l1-13M8 11h8M9 4h6l1 3H8l1-3Z" />
    </svg>
  );
}

function EntryIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="inventory-card-icon"
    >
      <path d="M4 7.5 12 3l8 4.5-8 4.5-8-4.5ZM4 7.5v9L12 21l8-4.5v-9M12 12v9M18 14v6M15 17h6" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="inventory-card-icon"
    >
      <circle
        cx="12"
        cy="12"
        r="8"
      />

      <path d="M12 8v5l3 2" />
    </svg>
  );
}

export function InventoryPage() {
  const { mode } =
    useInterfaceMode();

  const navigate =
    useNavigate();

  const [searchParams] =
    useSearchParams();

  const isSimplified =
    mode === 'simplified';

  const [
    products,
    setProducts,
  ] = useState<StockItem[]>(
    [],
  );

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [reload, setReload] =
    useState(0);

  const [search, setSearch] =
    useState('');

  const [
    situation,
    setSituation,
  ] = useState<
    'all' | StockSituation
  >(
    searchParams.get(
      'situacao',
    ) === 'baixo'
      ? 'low'
      : 'all',
  );

  const [sort, setSort] =
    useState<
      'name' | 'stock'
    >('name');

  const [page, setPage] =
    useState(1);

  useEffect(() => {
    let active = true;

    listStock()
      .then((data) => {
        if (active) {
          setProducts(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar o estoque.',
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

  const filtered =
    useMemo(() => {
      const query = search
        .trim()
        .toLowerCase();

      const items =
        products.filter(
          (product) => {
            const matchesText =
              !query ||
              product.nome
                .toLowerCase()
                .includes(query);

            const matchesSituation =
              situation ===
                'all' ||
              product.situation ===
                situation ||
              (situation ===
                'low' &&
                product.situation ===
                  'critical');

            return (
              matchesText &&
              matchesSituation
            );
          },
        );

      return [...items].sort(
        (a, b) =>
          sort === 'stock'
            ? a.quantidadeEstoque -
              b.quantidadeEstoque
            : a.nome.localeCompare(
                b.nome,
                'pt-BR',
              ),
      );
    }, [
      products,
      search,
      situation,
      sort,
    ]);

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        filtered.length /
          PAGE_SIZE,
      ),
    );

  const currentPage =
    Math.min(
      page,
      totalPages,
    );

  const pageItems =
    filtered.slice(
      (currentPage - 1) *
        PAGE_SIZE,
      currentPage *
        PAGE_SIZE,
    );

  const showList =
    !isSimplified ||
    searchParams.get(
      'view',
    ) === 'lista';

  const showLow =
    searchParams.get(
      'situacao',
    ) === 'baixo';

  if (
    isSimplified &&
    !showList
  ) {
    return (
      <section
        className="inventory-page inventory-page--simplified"
        aria-labelledby="inventory-title"
      >
        <header className="inventory-heading">
          <h1 id="inventory-title">
            Estoque
          </h1>

          <p>
            Escolha o que você
            precisa fazer.
          </p>
        </header>

        <div className="inventory-action-grid">
          <button
            type="button"
            className="inventory-action-card"
            onClick={() =>
              navigate(
                '/estoque/entrada',
              )
            }
          >
            <EntryIcon />

            <strong>
              Registrar entrada de
              mercadoria
            </strong>

            <span
              aria-hidden="true"
            >
              ›
            </span>
          </button>

          <button
            type="button"
            className="inventory-action-card"
            onClick={() =>
              navigate(
                '/estoque?view=lista',
              )
            }
          >
            <StockIcon />

            <strong>
              Ver estoque
            </strong>

            <span
              aria-hidden="true"
            >
              ›
            </span>
          </button>

          <button
            type="button"
            className="inventory-action-card"
            onClick={() =>
              navigate(
                '/historico',
              )
            }
          >
            <HistoryIcon />

            <strong>
              Ver histórico de
              movimentações
            </strong>

            <span
              aria-hidden="true"
            >
              ›
            </span>
          </button>

          <button
            type="button"
            className="inventory-action-card"
            onClick={() =>
              navigate(
                '/estoque?view=lista&situacao=baixo',
              )
            }
          >
            <span
              className="inventory-action-symbol"
              aria-hidden="true"
            >
              !
            </span>

            <strong>
              Ver produtos com
              estoque baixo
            </strong>

            <span
              aria-hidden="true"
            >
              ›
            </span>
          </button>
        </div>

        <aside className="inventory-tip">
          <span
            aria-hidden="true"
          >
            i
          </span>

          <p>
            <strong>
              Dica:
            </strong>{' '}
            confira o estoque baixo
            antes que falte
            mercadoria.
          </p>
        </aside>
      </section>
    );
  }

  return (
    <section
      className={`inventory-page ${
        isSimplified
          ? 'inventory-page--simplified-list'
          : ''
      }`}
      aria-labelledby="inventory-title"
    >
      <header className="inventory-top-bar">
        <div className="inventory-heading">
          {isSimplified && (
            <button
              type="button"
              className="inventory-back"
              onClick={() =>
                navigate(
                  '/estoque',
                )
              }
            >
              ← Voltar
            </button>
          )}

          <h1 id="inventory-title">
            {showLow
              ? 'Estoque baixo'
              : 'Estoque'}
          </h1>

          <p>
            {isSimplified
              ? 'Confira as quantidades dos produtos.'
              : 'Controle as quantidades e consulte a situação dos produtos.'}
          </p>
        </div>

        <Link
          className="inventory-primary-cta"
          to="/estoque/entrada"
        >
          + Entrada de
          mercadoria
        </Link>
      </header>

      {loading && (
        <p
          className="inventory-status"
          role="status"
        >
          Carregando estoque…
        </p>
      )}

      {error && (
        <div
          className="inventory-status inventory-status--error"
          role="alert"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError('');

              setReload(
                (value) =>
                  value + 1,
              );
            }}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!loading &&
        !error && (
          <>
            <div className="inventory-toolbar">
              <label className="inventory-search">
                <span>
                  Buscar produto
                </span>

                <input
                  value={search}
                  onChange={(
                    event,
                  ) => {
                    setSearch(
                      event.target
                        .value,
                    );

                    setPage(1);
                  }}
                  placeholder="Nome do produto"
                />
              </label>

              <label>
                <span>
                  Situação
                </span>

                <select
                  value={
                    situation
                  }
                  onChange={(
                    event,
                  ) => {
                    setSituation(
                      event.target
                        .value as
                        | 'all'
                        | StockSituation,
                    );

                    setPage(1);
                  }}
                >
                  <option value="all">
                    Todas
                  </option>

                  <option value="ok">
                    Em estoque
                  </option>

                  <option value="low">
                    Estoque baixo
                  </option>

                  <option value="critical">
                    Estoque crítico
                  </option>
                </select>
              </label>

              <label>
                <span>
                  Ordenar
                </span>

                <select
                  value={sort}
                  onChange={(
                    event,
                  ) => {
                    setSort(
                      event.target
                        .value as
                        | 'name'
                        | 'stock',
                    );

                    setPage(1);
                  }}
                >
                  <option value="name">
                    Nome A-Z
                  </option>

                  <option value="stock">
                    Menor quantidade
                  </option>
                </select>
              </label>
            </div>

            {filtered.length ===
            0 ? (
              <p className="inventory-empty">
                Nenhum produto
                encontrado com os
                filtros selecionados.
              </p>
            ) : (
              <>
                {!isSimplified ? (
                  <div className="inventory-table-card">
                    <div className="inventory-table-scroll">
                      <table className="inventory-table">
                        <thead>
                          <tr>
                            <th>
                              Produto
                            </th>

                            <th>
                              Quantidade
                            </th>

                            <th>
                              Estoque
                              mínimo
                            </th>

                            <th>
                              Situação
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {pageItems.map(
                            (
                              product,
                            ) => (
                              <tr
                                key={
                                  product.id
                                }
                              >
                                <td>
                                  <strong>
                                    {
                                      product.nome
                                    }
                                  </strong>
                                </td>

                                <td>
                                  {
                                    product.quantidadeEstoque
                                  }{' '}
                                  un.
                                </td>

                                <td>
                                  {
                                    product.estoqueMinimo
                                  }{' '}
                                  un.
                                </td>

                                <td>
                                  <span
                                    className={`inventory-badge inventory-badge--${product.situation}`}
                                  >
                                    {
                                      STOCK_STATUS[
                                        product
                                          .situation
                                      ]
                                    }
                                  </span>
                                </td>
                              </tr>
                            ),
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <ul className="inventory-simplified-list">
                    {pageItems.map(
                      (
                        product,
                      ) => (
                        <li
                          key={
                            product.id
                          }
                        >
                          <div>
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

                          <div className="inventory-simplified-quantity">
                            {
                              product.quantidadeEstoque
                            }{' '}
                            un.
                          </div>

                          <span
                            className={`inventory-badge inventory-badge--${product.situation}`}
                          >
                            {
                              STOCK_STATUS[
                                product
                                  .situation
                              ]
                            }
                          </span>
                        </li>
                      ),
                    )}
                  </ul>
                )}

                <div className="inventory-pagination">
                  <p>
                    {
                      filtered.length
                    }{' '}
                    produto
                    {filtered.length ===
                    1
                      ? ''
                      : 's'}{' '}
                    encontrado
                    {filtered.length ===
                    1
                      ? ''
                      : 's'}
                  </p>

                  <div>
                    <button
                      type="button"
                      disabled={
                        currentPage ===
                        1
                      }
                      onClick={() =>
                        setPage(
                          currentPage -
                            1,
                        )
                      }
                    >
                      Anterior
                    </button>

                    <span>
                      Página{' '}
                      {
                        currentPage
                      }{' '}
                      de{' '}
                      {
                        totalPages
                      }
                    </span>

                    <button
                      type="button"
                      disabled={
                        currentPage ===
                        totalPages
                      }
                      onClick={() =>
                        setPage(
                          currentPage +
                            1,
                        )
                      }
                    >
                      Próxima
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}
    </section>
  );
}