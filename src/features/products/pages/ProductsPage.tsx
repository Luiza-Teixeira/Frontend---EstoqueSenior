import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Link,
  useLocation,
} from 'react-router-dom';

import { useInterfaceMode } from '../../../hooks/useInterfaceMode';
import { ApiError } from '../../../services/api';
import { listProducts } from '../services/product-service';
import type { Product } from '../types/product';
import '../styles/products.css';

type SortOption =
  | 'name-asc'
  | 'name-desc'
  | 'stock-asc'
  | 'price-desc';

type SimplifiedView = 'menu' | 'list' | 'edit';

interface ProductsLocationState {
  feedbackMessage?: string;
}

const ITEMS_PER_PAGE = 6;

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getStockBadgeVariant(
  quantity: number,
  minimum: number,
) {
  if (quantity <= minimum) return 'danger';
  if (quantity <= minimum + 5) return 'warning';
  return 'success';
}

function getStockStatusLabel(
  quantity: number,
  minimum: number,
) {
  if (quantity <= minimum) return 'Estoque baixo';
  if (quantity <= minimum + 5) return 'Atenção ao estoque';
  return 'Estoque normal';
}

function BoxPlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="products-card-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3 4.5 7.2 12 11.4l7.5-4.2L12 3Z" />
      <path d="M4.5 7.2v8.6L12 20l3.5-2" />
      <path d="M12 11.4V20" />
      <path d="M18 14v6" />
      <path d="M15 17h6" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="products-card-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="9" y1="6" x2="20" y2="6" />
      <line x1="9" y1="12" x2="20" y2="12" />
      <line x1="9" y1="18" x2="20" y2="18" />
      <circle cx="5" cy="6" r="1" fill="currentColor" />
      <circle cx="5" cy="12" r="1" fill="currentColor" />
      <circle cx="5" cy="18" r="1" fill="currentColor" />
    </svg>
  );
}

function EditIcon({ className }: { className?: string }) {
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
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function ProductsPage() {
  const { mode } = useInterfaceMode();
  const location = useLocation();

  const locationState =
    location.state as ProductsLocationState | null;

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const feedbackMessage = locationState?.feedbackMessage ?? '';

  // Filtros e paginação (Modo Padrão)
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [currentPage, setCurrentPage] = useState(1);

  // Navegação interna do Modo Simplificado
  const [simplifiedView, setSimplifiedView] =
    useState<SimplifiedView>('menu');
  const [simplifiedSearch, setSimplifiedSearch] = useState('');
  const [prevMode, setPrevMode] = useState(mode);

  if (prevMode !== mode) {
    setPrevMode(mode);
    setSimplifiedView('menu');
    setSimplifiedSearch('');
  }

  useEffect(() => {
    let isMounted = true;

    listProducts()
      .then((data) => {
        if (isMounted) setProducts(data);
      })
      .catch((error: unknown) => {
        if (!isMounted) return;

        if (error instanceof ApiError) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage(
            'Não foi possível carregar a lista de produtos.',
          );
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesQuery =
        !query || product.nome.toLowerCase().includes(query);

      const matchesLowStock =
        !onlyLowStock ||
        product.quantidadeEstoque <= product.estoqueMinimo;

      return matchesQuery && matchesLowStock;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name-desc') {
        return b.nome.localeCompare(a.nome, 'pt-BR');
      }
      if (sortBy === 'stock-asc') {
        return a.quantidadeEstoque - b.quantidadeEstoque;
      }
      if (sortBy === 'price-desc') {
        return b.precoVenda - a.precoVenda;
      }
      return a.nome.localeCompare(b.nome, 'pt-BR');
    });
  }, [products, searchTerm, onlyLowStock, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE),
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE,
    );
  }, [filteredProducts, safeCurrentPage]);

  const simplifiedFilteredProducts = useMemo(() => {
    const query = simplifiedSearch.trim().toLowerCase();
    if (!query) return products;

    return products.filter((product) =>
      product.nome.toLowerCase().includes(query),
    );
  }, [products, simplifiedSearch]);

  // =========================================================
  // MODO SIMPLIFICADO
  // =========================================================
  if (mode === 'simplified') {
    if (simplifiedView !== 'menu') {
      const viewConfig = {
        list: {
          title: 'Lista de produtos',
          subtitle:
            'Veja os produtos cadastrados e o estoque atual.',
        },
        edit: {
          title: 'Editar produto',
          subtitle:
            'Escolha o produto que você deseja alterar.',
        },
      }[simplifiedView];

      return (
        <section
          className="products-page products-page--simplified"
          aria-labelledby="products-simplified-sub-title"
        >
          <header className="products-simplified-header">
            <button
              type="button"
              className="products-back-button"
              onClick={() => {
                setSimplifiedView('menu');
                setSimplifiedSearch('');
              }}
            >
              <span aria-hidden="true">←</span>
              <span>Voltar</span>
            </button>

            <div>
              <h1 id="products-simplified-sub-title">
                {viewConfig.title}
              </h1>
              <p>{viewConfig.subtitle}</p>
            </div>
          </header>

          {feedbackMessage && (
            <p className="products-feedback-success" role="status">
              {feedbackMessage}
            </p>
          )}

          {errorMessage && (
            <p className="products-feedback-error" role="alert">
              {errorMessage}
            </p>
          )}

          <div className="products-simplified-search">
            <label htmlFor="simplified-product-search">
              Buscar produto pelo nome
            </label>
            <div className="products-search-box products-search-box--large">
              <SearchIcon />
              <input
                id="simplified-product-search"
                type="search"
                value={simplifiedSearch}
                onChange={(event) =>
                  setSimplifiedSearch(event.target.value)
                }
                placeholder="Digite o nome do produto..."
              />
            </div>
          </div>

          {isLoading ? (
            <p className="products-empty-state" role="status">
              Carregando produtos...
            </p>
          ) : simplifiedFilteredProducts.length === 0 ? (
            <p className="products-empty-state" role="status">
              Nenhum produto encontrado.
            </p>
          ) : (
            <ul className="products-simplified-list">
              {simplifiedFilteredProducts.map((product) => {
                const variant = getStockBadgeVariant(
                  product.quantidadeEstoque,
                  product.estoqueMinimo,
                );
                const statusLabel = getStockStatusLabel(
                  product.quantidadeEstoque,
                  product.estoqueMinimo,
                );

                return (
                  <li
                    key={product.id}
                    className="products-simplified-item"
                  >
                    <div className="products-simplified-item-info">
                      <strong>{product.nome}</strong>
                      <span>
                        Preço: R$ {formatPrice(product.precoVenda)}{' '}
                        • Estoque mínimo: {product.estoqueMinimo} un
                      </span>
                      <span
                        className={
                          'stock-badge stock-badge--' + variant
                        }
                      >
                        Estoque: {product.quantidadeEstoque} un (
                        {statusLabel})
                      </span>
                    </div>

                    {simplifiedView === 'edit' && (
                      <Link
                        to={'/produtos/' + product.id + '/editar'}
                        className="products-simplified-item-action"
                      >
                        <EditIcon className="products-inline-icon" />
                        <span>Editar</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      );
    }

    return (
      <section
        className="products-page products-page--simplified"
        aria-labelledby="products-title"
      >
        <header className="products-heading">
          <h1 id="products-title">Produtos</h1>
          <p>O que você deseja fazer?</p>
        </header>

        {feedbackMessage && (
          <p className="products-feedback-success" role="status">
            {feedbackMessage}
          </p>
        )}

        {errorMessage && (
          <p className="products-feedback-error" role="alert">
            {errorMessage}
          </p>
        )}

        <div
          className="products-simplified-grid"
          aria-label="Ações principais de produtos"
        >
          <Link
            to="/produtos/novo"
            className="products-simplified-card"
          >
            <BoxPlusIcon />
            <strong>Cadastrar novo produto</strong>
            <span
              className="products-card-arrow"
              aria-hidden="true"
            >
              ›
            </span>
          </Link>

          <button
            type="button"
            className="products-simplified-card"
            onClick={() => setSimplifiedView('list')}
          >
            <ListIcon />
            <strong>Ver lista de produtos</strong>
            <span
              className="products-card-arrow"
              aria-hidden="true"
            >
              ›
            </span>
          </button>

          <button
            type="button"
            className="products-simplified-card products-simplified-card--wide"
            onClick={() => setSimplifiedView('edit')}
          >
            <EditIcon className="products-card-icon" />
            <strong>Editar produto</strong>
            <span
              className="products-card-arrow"
              aria-hidden="true"
            >
              ›
            </span>
          </button>
        </div>

        <aside className="products-tip">
          <span aria-hidden="true">i</span>
          <p>
            <strong>Dica</strong>
            Mantenha os produtos sempre atualizados para um
            controle de estoque mais seguro.
          </p>
        </aside>
      </section>
    );
  }

  // =========================================================
  // MODO PADRÃO
  // =========================================================
  return (
    <section
      className="products-page"
      aria-labelledby="products-title"
    >
      <header className="products-top-bar">
        <div className="products-heading">
          <h1 id="products-title">Produtos</h1>
          <p>Gerencie os produtos do seu estoque.</p>
        </div>

        <Link
          to="/produtos/novo"
          className="products-primary-cta"
        >
          <span aria-hidden="true">+</span>
          <span>Novo produto</span>
        </Link>
      </header>

      {feedbackMessage && (
        <p className="products-feedback-success" role="status">
          {feedbackMessage}
        </p>
      )}

      {errorMessage && (
        <p className="products-feedback-error" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="products-toolbar">
        <div className="products-search-box">
          <label htmlFor="products-search" className="sr-only">
            Buscar produto por nome
          </label>
          <SearchIcon />
          <input
            id="products-search"
            type="search"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="Buscar produto por nome"
          />
        </div>

        <button
          type="button"
          className={
            onlyLowStock
              ? 'products-toolbar-button products-toolbar-button--active'
              : 'products-toolbar-button'
          }
          aria-pressed={onlyLowStock}
          onClick={() => {
            setOnlyLowStock((current) => !current);
            setCurrentPage(1);
          }}
        >
          <span>Estoque baixo</span>
        </button>

        <div className="products-sort-wrapper">
          <label htmlFor="products-sort" className="sr-only">
            Ordenar produtos
          </label>
          <select
            id="products-sort"
            className="products-toolbar-select"
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value as SortOption);
              setCurrentPage(1);
            }}
          >
            <option value="name-asc">
              Ordenar por: Nome (A - Z)
            </option>
            <option value="name-desc">
              Ordenar por: Nome (Z - A)
            </option>
            <option value="stock-asc">
              Ordenar por: Menor estoque
            </option>
            <option value="price-desc">
              Ordenar por: Maior preço
            </option>
          </select>
        </div>
      </div>

      <div
        className="products-table-card"
        aria-busy={isLoading}
      >
        {isLoading ? (
          <p className="products-empty-state" role="status">
            Carregando produtos...
          </p>
        ) : paginatedProducts.length === 0 ? (
          <p className="products-empty-state" role="status">
            Nenhum produto encontrado com os filtros informados.
          </p>
        ) : (
          <div className="products-table-scroll">
            <table className="products-table">
              <thead>
                <tr>
                  <th scope="col">Nome do produto</th>
                  <th scope="col">Preço (R$)</th>
                  <th scope="col">Estoque atual</th>
                  <th scope="col">Estoque mínimo</th>
                  <th scope="col" className="products-actions-col">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.map((product) => {
                  const variant = getStockBadgeVariant(
                    product.quantidadeEstoque,
                    product.estoqueMinimo,
                  );
                  const stockLabel = getStockStatusLabel(
                    product.quantidadeEstoque,
                    product.estoqueMinimo,
                  );

                  return (
                    <tr key={product.id}>
                      <td className="products-name-cell">
                        {product.nome}
                      </td>
                      <td className="products-price-cell">
                        {formatPrice(product.precoVenda)}
                      </td>
                      <td>
                        <span
                          className={
                            'stock-badge stock-badge--' + variant
                          }
                          aria-label={
                            product.quantidadeEstoque +
                            ' unidades - ' +
                            stockLabel
                          }
                        >
                          {product.quantidadeEstoque} un
                        </span>
                      </td>
                      <td>{product.estoqueMinimo} un</td>
                      <td className="products-actions-cell">
                        <Link
                          to={'/produtos/' + product.id + '/editar'}
                          className="products-icon-action"
                          aria-label={
                            'Editar produto ' + product.nome
                          }
                          title="Editar"
                        >
                          <EditIcon className="products-table-icon" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {!isLoading && filteredProducts.length > 0 && (
        <nav
          className="products-pagination"
          aria-label="Paginação de produtos"
        >
          <p className="products-pagination-info">
            Mostrando {paginatedProducts.length} de{' '}
            {filteredProducts.length} produtos
          </p>

          <div className="products-pagination-controls">
            <button
              type="button"
              className="products-page-btn"
              disabled={safeCurrentPage === 1}
              aria-label="Página anterior"
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
            >
              ‹
            </button>

            {Array.from(
              { length: totalPages },
              (_, index) => index + 1,
            ).map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                className={
                  pageNumber === safeCurrentPage
                    ? 'products-page-btn products-page-btn--active'
                    : 'products-page-btn'
                }
                aria-current={
                  pageNumber === safeCurrentPage
                    ? 'page'
                    : undefined
                }
                onClick={() => setCurrentPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}

            <button
              type="button"
              className="products-page-btn"
              disabled={safeCurrentPage === totalPages}
              aria-label="Próxima página"
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1),
                )
              }
            >
              ›
            </button>
          </div>
        </nav>
      )}
    </section>
  );
}