import {
  useEffect,
  useState,
  type SubmitEvent,
} from 'react';

import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom';

import { useInterfaceMode } from '../../../hooks/useInterfaceMode';
import { ApiError } from '../../../services/api';
import {
  createProduct,
  getProductById,
  updateProduct,
} from '../services/product-service';
import '../styles/products.css';

interface FormErrors {
  nome?: string;
  precoVenda?: string;
  quantidadeEstoque?: string;
  estoqueMinimo?: string;
}

function parsePriceInput(rawValue: string): number {
  const normalized = rawValue
    .replace(/\s/g, '')
    .replace('R$', '')
    .replace(/\./g, '')
    .replace(',', '.');

  return Number(normalized);
}

function CubeFieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="simplified-field-icon"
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

function CurrencyFieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="simplified-field-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M14.8 9.2c-.5-.8-1.4-1.2-2.8-1.2-1.6 0-2.6.7-2.6 1.8 0 2.5 5.2 1.2 5.2 3.8 0 1.1-1 1.8-2.6 1.8-1.4 0-2.4-.5-2.9-1.3" />
      <path d="M12 6.5v11" />
    </svg>
  );
}

function BoxesFieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="simplified-field-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="8" height="7" rx="1" />
      <rect x="13" y="4" width="8" height="7" rx="1" />
      <rect x="8" y="13" width="8" height="7" rx="1" />
    </svg>
  );
}

function AlertFieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="simplified-field-icon"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
      <path d="M10.3 3.9 2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    </svg>
  );
}

export function ProductFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { mode } = useInterfaceMode();
  const isSimplified = mode === 'simplified';

  const [nome, setNome] = useState('');
  const [precoVenda, setPrecoVenda] = useState('');
  const [quantidadeEstoque, setQuantidadeEstoque] = useState('');
  const [estoqueMinimo, setEstoqueMinimo] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState('');
  const [isLoadingInitial, setIsLoadingInitial] = useState(
    Boolean(id),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditing || !id) return;

    let isMounted = true;

    getProductById(id)
      .then((product) => {
        if (!isMounted) return;

        setNome(product.nome);
        setPrecoVenda(
          product.precoVenda.toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }),
        );
        setEstoqueMinimo(String(product.estoqueMinimo));
      })
      .catch((error: unknown) => {
        if (!isMounted) return;

        if (error instanceof ApiError) {
          setApiError(error.message);
        } else {
          setApiError(
            'Não foi possível carregar os dados do produto.',
          );
        }
      })
      .finally(() => {
        if (isMounted) setIsLoadingInitial(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id, isEditing]);

  function validateForm(): FormErrors {
    const nextErrors: FormErrors = {};

    if (!nome.trim()) {
      nextErrors.nome = 'Informe o nome do produto.';
    }

    const parsedPrice = parsePriceInput(precoVenda);
    if (
      !precoVenda.trim() ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice <= 0
    ) {
      nextErrors.precoVenda =
        'Informe um preço de venda maior que zero.';
    }

    if (!isEditing) {
      const parsedQuantity = Number(quantidadeEstoque);
      if (
        quantidadeEstoque.trim() === '' ||
        !Number.isInteger(parsedQuantity) ||
        parsedQuantity < 0
      ) {
        nextErrors.quantidadeEstoque =
          'Informe uma quantidade em estoque válida (0 ou mais).';
      }
    }

    const parsedMinimum = Number(estoqueMinimo);
    if (
      estoqueMinimo.trim() === '' ||
      !Number.isInteger(parsedMinimum) ||
      parsedMinimum < 0
    ) {
      nextErrors.estoqueMinimo =
        'Informe um estoque mínimo válido (0 ou mais).';
    }

    return nextErrors;
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiError('');

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const trimmedName = nome.trim();
    const parsedPrice = parsePriceInput(precoVenda);
    const parsedMinimum = Number(estoqueMinimo);

    setIsSubmitting(true);

    try {
      if (isEditing && id) {
        await updateProduct(id, {
          nome: trimmedName,
          precoVenda: parsedPrice,
          estoqueMinimo: parsedMinimum,
        });
        navigate('/produtos', {
          replace: true,
          state: {
            feedbackMessage:
              'Produto "' +
              trimmedName +
              '" atualizado com sucesso.',
          },
        });
      } else {
        await createProduct({
          nome: trimmedName,
          precoVenda: parsedPrice,
          quantidadeEstoque: Number(quantidadeEstoque),
          estoqueMinimo: parsedMinimum,
        });
        navigate('/produtos', {
          replace: true,
          state: {
            feedbackMessage:
              'Produto "' +
              trimmedName +
              '" cadastrado com sucesso.',
          },
        });
      }
    } catch (error: unknown) {
      if (error instanceof ApiError) {
        setApiError(error.message);
      } else {
        setApiError(
          'Não foi possível salvar o produto. Tente novamente.',
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const pageTitle = isEditing
    ? 'Editar produto'
    : 'Cadastrar produto';

  // =========================================================
  // MODO SIMPLIFICADO (Cadastro / Edição)
  // =========================================================
  if (isSimplified) {
    return (
      <section
        className="products-page products-page--simplified"
        aria-labelledby="product-form-title"
      >
        <header className="products-simplified-header">
          <Link
            to="/produtos"
            className="products-back-link"
            aria-label="Voltar para produtos"
          >
            <span aria-hidden="true">←</span>
            <h1 id="product-form-title">{pageTitle}</h1>
          </Link>
          <p className="products-simplified-subtitle">
            Informe os dados principais.
          </p>
        </header>

        {isLoadingInitial ? (
          <p className="products-empty-state" role="status">
            Carregando formulário...
          </p>
        ) : (
          <form
            className="product-form-simplified"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="simplified-field-row">
              <div className="simplified-field-badge">
                <CubeFieldIcon />
              </div>

              <div className="product-field-group">
                <label htmlFor="simple-product-name">
                  Nome do produto{' '}
                  <span aria-hidden="true">*</span>
                </label>
                <input
                  id="simple-product-name"
                  className="product-input product-input--large"
                  type="text"
                  value={nome}
                  disabled={isSubmitting}
                  placeholder="Ex.: Café (500 g)"
                  aria-required="true"
                  aria-invalid={Boolean(errors.nome)}
                  aria-describedby={
                    errors.nome ? 'simple-name-error' : undefined
                  }
                  onChange={(event) => {
                    setNome(event.target.value);
                    if (errors.nome) {
                      setErrors((prev) => ({
                        ...prev,
                        nome: undefined,
                      }));
                    }
                  }}
                />
                {errors.nome && (
                  <p
                    id="simple-name-error"
                    className="field-error"
                    role="alert"
                  >
                    {errors.nome}
                  </p>
                )}
              </div>
            </div>

            <div className="simplified-field-row">
              <div className="simplified-field-badge">
                <CurrencyFieldIcon />
              </div>

              <div className="product-field-group">
                <label htmlFor="simple-product-price">
                  Preço de venda (R$){' '}
                  <span aria-hidden="true">*</span>
                </label>
                <input
                  id="simple-product-price"
                  className="product-input product-input--large"
                  type="text"
                  inputMode="decimal"
                  value={precoVenda}
                  disabled={isSubmitting}
                  placeholder="Ex.: 12,90"
                  aria-required="true"
                  aria-invalid={Boolean(errors.precoVenda)}
                  aria-describedby={
                    errors.precoVenda
                      ? 'simple-price-error'
                      : undefined
                  }
                  onChange={(event) => {
                    setPrecoVenda(event.target.value);
                    if (errors.precoVenda) {
                      setErrors((prev) => ({
                        ...prev,
                        precoVenda: undefined,
                      }));
                    }
                  }}
                />
                {errors.precoVenda && (
                  <p
                    id="simple-price-error"
                    className="field-error"
                    role="alert"
                  >
                    {errors.precoVenda}
                  </p>
                )}
              </div>
            </div>

            {!isEditing && (
              <div className="simplified-field-row">
                <div className="simplified-field-badge">
                  <BoxesFieldIcon />
                </div>

                <div className="product-field-group">
                  <label htmlFor="simple-product-stock">
                    Quantidade em estoque{' '}
                    <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="simple-product-stock"
                    className="product-input product-input--large"
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    value={quantidadeEstoque}
                    disabled={isSubmitting}
                    placeholder="Ex.: 10"
                    aria-required="true"
                    aria-invalid={Boolean(errors.quantidadeEstoque)}
                    aria-describedby={
                      errors.quantidadeEstoque
                        ? 'simple-stock-error'
                        : undefined
                    }
                    onChange={(event) => {
                      setQuantidadeEstoque(event.target.value);
                      if (errors.quantidadeEstoque) {
                        setErrors((prev) => ({
                          ...prev,
                          quantidadeEstoque: undefined,
                        }));
                      }
                    }}
                  />
                  {errors.quantidadeEstoque && (
                    <p
                      id="simple-stock-error"
                      className="field-error"
                      role="alert"
                    >
                      {errors.quantidadeEstoque}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="simplified-field-row">
              <div className="simplified-field-badge">
                <AlertFieldIcon />
              </div>

              <div className="product-field-group">
                <label htmlFor="simple-product-min-stock">
                  Estoque mínimo{' '}
                  <span aria-hidden="true">*</span>
                </label>
                <input
                  id="simple-product-min-stock"
                  className="product-input product-input--large"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={estoqueMinimo}
                  disabled={isSubmitting}
                  placeholder="Ex.: 5"
                  aria-required="true"
                  aria-invalid={Boolean(errors.estoqueMinimo)}
                  aria-describedby={
                    errors.estoqueMinimo
                      ? 'simple-min-stock-error'
                      : undefined
                  }
                  onChange={(event) => {
                    setEstoqueMinimo(event.target.value);
                    if (errors.estoqueMinimo) {
                      setErrors((prev) => ({
                        ...prev,
                        estoqueMinimo: undefined,
                      }));
                    }
                  }}
                />
                {errors.estoqueMinimo && (
                  <p
                    id="simple-min-stock-error"
                    className="field-error"
                    role="alert"
                  >
                    {errors.estoqueMinimo}
                  </p>
                )}
              </div>
            </div>

            {apiError && (
              <p className="products-feedback-error" role="alert">
                {apiError}
              </p>
            )}

            <div className="product-form-actions product-form-actions--simplified">
              <button
                type="button"
                className="product-cancel-button product-cancel-button--large"
                disabled={isSubmitting}
                onClick={() => navigate('/produtos')}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="product-submit-button product-submit-button--large"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Salvando...' : 'Salvar produto'}
              </button>
            </div>
          </form>
        )}
      </section>
    );
  }

  // =========================================================
  // MODO PADRÃO (Cadastro / Edição)
  // =========================================================
  return (
    <section
      className="products-page"
      aria-labelledby="product-form-title"
    >
      <nav
        className="products-breadcrumb"
        aria-label="Navegação estrutural"
      >
        <Link to="/produtos">← Produtos</Link>
        <span aria-hidden="true">›</span>
        <span>{pageTitle}</span>
      </nav>

      <header className="products-heading">
        <h1 id="product-form-title">{pageTitle}</h1>
        <p>Preencha os dados do produto.</p>
      </header>

      {isLoadingInitial ? (
        <p className="products-empty-state" role="status">
          Carregando formulário...
        </p>
      ) : (
        <form
          className="product-form-card"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="product-form-grid">
            <div className="product-field-group">
              <label htmlFor="product-name">
                Nome do produto{' '}
                <span aria-hidden="true">*</span>
              </label>
              <input
                id="product-name"
                className="product-input"
                type="text"
                value={nome}
                disabled={isSubmitting}
                placeholder="Ex.: Café (500 g)"
                aria-required="true"
                aria-invalid={Boolean(errors.nome)}
                aria-describedby={
                  errors.nome ? 'name-error' : undefined
                }
                onChange={(event) => {
                  setNome(event.target.value);
                  if (errors.nome) {
                    setErrors((prev) => ({
                      ...prev,
                      nome: undefined,
                    }));
                  }
                }}
              />
              {errors.nome && (
                <p
                  id="name-error"
                  className="field-error"
                  role="alert"
                >
                  {errors.nome}
                </p>
              )}
            </div>

            <div className="product-field-group">
              <label htmlFor="product-price">
                Preço de venda (R$){' '}
                <span aria-hidden="true">*</span>
              </label>
              <input
                id="product-price"
                className="product-input"
                type="text"
                inputMode="decimal"
                value={precoVenda}
                disabled={isSubmitting}
                placeholder="Ex.: 12,90"
                aria-required="true"
                aria-invalid={Boolean(errors.precoVenda)}
                aria-describedby={
                  errors.precoVenda ? 'price-error' : undefined
                }
                onChange={(event) => {
                  setPrecoVenda(event.target.value);
                  if (errors.precoVenda) {
                    setErrors((prev) => ({
                      ...prev,
                      precoVenda: undefined,
                    }));
                  }
                }}
              />
              {errors.precoVenda && (
                <p
                  id="price-error"
                  className="field-error"
                  role="alert"
                >
                  {errors.precoVenda}
                </p>
              )}
            </div>

            {!isEditing && (
              <div className="product-field-group">
                <label htmlFor="product-stock">
                  Quantidade em estoque{' '}
                  <span aria-hidden="true">*</span>
                </label>
                <input
                  id="product-stock"
                  className="product-input"
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={quantidadeEstoque}
                  disabled={isSubmitting}
                  placeholder="Ex.: 10"
                  aria-required="true"
                  aria-invalid={Boolean(errors.quantidadeEstoque)}
                  aria-describedby={
                    errors.quantidadeEstoque
                      ? 'stock-error'
                      : undefined
                  }
                  onChange={(event) => {
                    setQuantidadeEstoque(event.target.value);
                    if (errors.quantidadeEstoque) {
                      setErrors((prev) => ({
                        ...prev,
                        quantidadeEstoque: undefined,
                      }));
                    }
                  }}
                />
                {errors.quantidadeEstoque && (
                  <p
                    id="stock-error"
                    className="field-error"
                    role="alert"
                  >
                    {errors.quantidadeEstoque}
                  </p>
                )}
              </div>
            )}

            <div className="product-field-group">
              <label htmlFor="product-min-stock">
                Estoque mínimo{' '}
                <span aria-hidden="true">*</span>
              </label>
              <input
                id="product-min-stock"
                className="product-input"
                type="number"
                min={0}
                step={1}
                inputMode="numeric"
                value={estoqueMinimo}
                disabled={isSubmitting}
                placeholder="Ex.: 5"
                aria-required="true"
                aria-invalid={Boolean(errors.estoqueMinimo)}
                aria-describedby={
                  errors.estoqueMinimo
                    ? 'min-stock-error'
                    : undefined
                }
                onChange={(event) => {
                  setEstoqueMinimo(event.target.value);
                  if (errors.estoqueMinimo) {
                    setErrors((prev) => ({
                      ...prev,
                      estoqueMinimo: undefined,
                    }));
                  }
                }}
              />
              {errors.estoqueMinimo && (
                <p
                  id="min-stock-error"
                  className="field-error"
                  role="alert"
                >
                  {errors.estoqueMinimo}
                </p>
              )}
            </div>
          </div>

          {apiError && (
            <p className="products-feedback-error" role="alert">
              {apiError}
            </p>
          )}

          <div className="product-form-actions">
            <button
              type="button"
              className="product-cancel-button"
              disabled={isSubmitting}
              onClick={() => navigate('/produtos')}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="product-submit-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Salvando...' : 'Salvar produto'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}