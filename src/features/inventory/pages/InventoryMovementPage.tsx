import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useInterfaceMode } from '../../../hooks/useInterfaceMode';
import type { StockItem } from '../types/inventory';
import { listStock, updateProductStock } from '../services/inventory-service';
import '../styles/inventory.css';

interface FieldErrors {
  product?: string;
  quantity?: string;
  date?: string;
  direction?: string;
  observation?: string;
}

function localToday() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function InventoryMovementPage() {
  const { movement } = useParams();
  const isEntry = movement === 'entrada';
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { mode } = useInterfaceMode();
  const isSimplified = mode === 'simplified';

  const [products, setProducts] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reload, setReload] = useState(0);
  const [productId, setProductId] = useState(searchParams.get('produto') ?? '');
  const [quantity, setQuantity] = useState('');
  const [date, setDate] = useState(localToday());
  const [direction, setDirection] = useState<'add' | 'subtract'>('add');
  const [observation, setObservation] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState('');
  const submissionLock = useRef(false);

  useEffect(() => {
    let active = true;

    listStock()
      .then((data) => active && setProducts(data))
      .catch((err) => active && setLoadError(err instanceof Error ? err.message : 'Não foi possível carregar os produtos.'))
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, [reload]);

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (!productId) next.product = 'Selecione um produto.';

    const value = Number(quantity);
    if (quantity.trim() === '' || !Number.isInteger(value) || value <= 0) {
      next.quantity = 'Informe uma quantidade inteira maior que zero.';
    }

    if (isEntry) {
      if (!date) {
        next.date = 'Informe a data da entrada.';
      } else {
        const parsed = new Date(`${date}T00:00:00`);
        if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
          next.date = 'Informe uma data válida.';
        } else if (parsed.getTime() > new Date().setHours(23, 59, 59, 999)) {
          next.date = 'A data da entrada não pode ser futura.';
        }
      }
    } else {
      if (direction !== 'add' && direction !== 'subtract') {
        next.direction = 'Selecione a direção do ajuste.';
      }
      if (observation.trim() === '') {
        next.observation = 'Informe uma justificativa para o ajuste.';
      }
    }

    if (productId && quantity.trim() && !isEntry && direction === 'subtract') {
      const product = products.find((item) => String(item.id) === productId);
      const value = Number(quantity);
      if (product && Number.isInteger(value) && value > product.quantidadeEstoque) {
        next.quantity = 'A quantidade não pode deixar o estoque negativo.';
      }
    }

    return next;
  }

  function hasChanges() {
    return Boolean(productId || quantity || observation || date !== localToday());
  }

  function cancel() {
    if (hasChanges() && !window.confirm('Descartar as alterações deste formulário?')) return;
    navigate('/estoque');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError('');
    setSuccess('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const product = products.find((item) => String(item.id) === productId);
    if (!product) {
      setSubmitError('Este produto não está mais disponível. Atualize a lista e selecione-o novamente.');
      return;
    }

    const value = Number(quantity);
    const nextQuantity = isEntry
      ? product.quantidadeEstoque + value
      : direction === 'add'
        ? product.quantidadeEstoque + value
        : product.quantidadeEstoque - value;

    if (!isEntry && !window.confirm(
      `Confirmar ajuste de ${value} unidade${value === 1 ? '' : 's'} ${direction === 'add' ? 'adicionada(s)' : 'retirada(s)'}?\nNova quantidade: ${nextQuantity}.`,
    )) return;

    if (submissionLock.current) return;
    submissionLock.current = true;
    setSubmitting(true);

    try {
      await updateProductStock(product, nextQuantity);
      setSuccess(
        isEntry
          ? `Entrada registrada: ${value} unidade${value === 1 ? '' : 's'} de ${product.nome}.`
          : `Quantidade ajustada: ${product.nome} agora tem ${nextQuantity} unidade${nextQuantity === 1 ? '' : 's'}.`,
      );
      setQuantity('');
      setObservation('');
      setReload((valueToReload) => valueToReload + 1);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Não foi possível salvar a alteração.');
    } finally {
      setSubmitting(false);
      submissionLock.current = false;
    }
  }

  const title = isEntry ? 'Entrada de mercadoria' : 'Ajustar quantidade';

  return (
    <section className={`inventory-page inventory-movement ${isSimplified ? 'inventory-movement--simplified' : ''}`} aria-labelledby="movement-title">
      <button type="button" className="inventory-back" onClick={cancel}>← Estoque</button>
      <header className="inventory-heading">
        <h1 id="movement-title">{title}</h1>
        <p>{isEntry ? 'Informe o produto e a quantidade que entrou.' : 'Confirme o produto e a direção da alteração.'}</p>
      </header>

      {loading && <p className="inventory-status" role="status">Carregando produtos…</p>}
      {loadError && (
        <div className="inventory-status inventory-status--error" role="alert">
          <p>{loadError}</p>
          <button type="button" onClick={() => {
            setLoading(true);
            setLoadError('');
            setReload((value) => value + 1);
          }}>Tentar novamente</button>
        </div>
      )}

      {!loading && !loadError && (
        <>
          {products.length === 0 ? (
            <p className="inventory-empty">Nenhum produto cadastrado. Cadastre um produto antes de registrar movimentações.</p>
          ) : (
            <form className="inventory-form" onSubmit={handleSubmit} noValidate>
              {success && <p className="inventory-feedback inventory-feedback--success" role="status">{success}</p>}
              {submitError && <p className="inventory-feedback inventory-feedback--error" role="alert">{submitError}</p>}

              <div className={`inventory-form-grid ${isSimplified ? 'inventory-form-grid--simplified' : ''}`}>
                <div className="inventory-field">
                  <label htmlFor="inventory-product">Produto *</label>
                  <select
                    id="inventory-product"
                    value={productId}
                    aria-invalid={Boolean(errors.product)}
                    aria-describedby={errors.product ? 'inventory-product-error' : undefined}
                    onChange={(event) => { setProductId(event.target.value); setErrors((current) => ({ ...current, product: undefined })); }}
                  >
                    <option value="">Selecione um produto</option>
                    {products.map((product) => (
                      <option key={product.id} value={String(product.id)}>{product.nome} — {product.quantidadeEstoque} un.</option>
                    ))}
                  </select>
                  {errors.product && <span id="inventory-product-error" className="inventory-field-error">{errors.product}</span>}
                </div>

                {!isEntry && (
                  <div className="inventory-field">
                    <span id="inventory-direction-label">Direção do ajuste *</span>
                    <div className="inventory-direction" role="radiogroup" aria-labelledby="inventory-direction-label">
                      <label><input type="radio" name="direction" value="add" checked={direction === 'add'} onChange={() => setDirection('add')} /> Adicionar unidades</label>
                      <label><input type="radio" name="direction" value="subtract" checked={direction === 'subtract'} onChange={() => setDirection('subtract')} /> Retirar unidades</label>
                    </div>
                    {errors.direction && <span className="inventory-field-error">{errors.direction}</span>}
                  </div>
                )}

                <div className="inventory-field">
                  <label htmlFor="inventory-quantity">Quantidade *</label>
                  <input
                    id="inventory-quantity"
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={quantity}
                    aria-invalid={Boolean(errors.quantity)}
                    aria-describedby={errors.quantity ? 'inventory-quantity-error' : undefined}
                    onChange={(event) => { setQuantity(event.target.value); setErrors((current) => ({ ...current, quantity: undefined })); }}
                  />
                  {errors.quantity && <span id="inventory-quantity-error" className="inventory-field-error">{errors.quantity}</span>}
                </div>

                {isEntry && (
                  <div className="inventory-field">
                    <label htmlFor="inventory-date">Data da entrada *</label>
                    <input
                      id="inventory-date"
                      type="date"
                      max={localToday()}
                      value={date}
                      aria-invalid={Boolean(errors.date)}
                      aria-describedby={errors.date ? 'inventory-date-error' : undefined}
                      onChange={(event) => { setDate(event.target.value); setErrors((current) => ({ ...current, date: undefined })); }}
                    />
                    {errors.date && <span id="inventory-date-error" className="inventory-field-error">{errors.date}</span>}
                  </div>
                )}

                {!isEntry && (
                  <div className="inventory-field inventory-field--wide">
                    <label htmlFor="inventory-observation">Justificativa *</label>
                    <textarea
                      id="inventory-observation"
                      rows={3}
                      value={observation}
                      aria-invalid={Boolean(errors.observation)}
                      aria-describedby={errors.observation ? 'inventory-observation-error' : undefined}
                      onChange={(event) => { setObservation(event.target.value); setErrors((current) => ({ ...current, observation: undefined })); }}
                    />
                    {errors.observation && <span id="inventory-observation-error" className="inventory-field-error">{errors.observation}</span>}
                  </div>
                )}
              </div>

              <div className="inventory-form-actions">
                <button type="button" className="inventory-secondary-button" onClick={cancel} disabled={submitting}>Cancelar</button>
                <button type="submit" className="inventory-primary-button" disabled={submitting}>
                  {submitting ? 'Salvando…' : isEntry ? 'Registrar entrada' : 'Confirmar ajuste'}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  );
}
