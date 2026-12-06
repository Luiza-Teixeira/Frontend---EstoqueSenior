import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInterfaceMode } from '../../../hooks/useInterfaceMode';
import type { StockItem } from '../types/inventory';
import { listStock, registerStockEntry } from '../services/inventory-service';
import '../styles/inventory.css';

interface FieldErrors {
  product?: string;
  quantity?: string;
  unitCost?: string;
}

export function InventoryMovementPage() {
  const navigate = useNavigate();
  const { mode } = useInterfaceMode();
  const isSimplified = mode === 'simplified';

  const [products, setProducts] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reload, setReload] = useState(0);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitCost, setUnitCost] = useState('');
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
    const parsedCost = Number(unitCost.replace(',', '.'));
    if (
      unitCost.trim() === '' ||
      !Number.isFinite(parsedCost) ||
      parsedCost <= 0
    ) {
      next.unitCost = 'Informe um custo unitário maior que zero.';
    }

    return next;
  }

  function hasChanges() {
    return Boolean(productId || quantity || unitCost);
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
    const parsedCost = Number(unitCost.replace(',', '.'));
    const produtoId = Number(product.id);
    if (!Number.isInteger(produtoId) || produtoId <= 0) {
      setSubmitError('O produto selecionado possui um identificador inválido.');
      return;
    }

    if (submissionLock.current) return;
    submissionLock.current = true;
    setSubmitting(true);

    try {
      await registerStockEntry({
        produtoId,
        quantidade: value,
        custoUnitario: parsedCost,
      });
      setSuccess(`Entrada registrada: ${value} unidade${value === 1 ? '' : 's'} de ${product.nome}.`);
      setQuantity('');
      setUnitCost('');
      setReload((valueToReload) => valueToReload + 1);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Não foi possível salvar a alteração.');
    } finally {
      setSubmitting(false);
      submissionLock.current = false;
    }
  }

  const title = 'Entrada de mercadoria';

  return (
    <section className={`inventory-page inventory-movement ${isSimplified ? 'inventory-movement--simplified' : ''}`} aria-labelledby="movement-title">
      <button type="button" className="inventory-back" onClick={cancel}>← Estoque</button>
      <header className="inventory-heading">
        <h1 id="movement-title">{title}</h1>
        <p>Informe o produto, a quantidade e o custo unitário.</p>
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

                <div className="inventory-field">
                  <label htmlFor="inventory-unit-cost">Custo unitário (R$) *</label>
                  <input
                    id="inventory-unit-cost"
                    type="number"
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    value={unitCost}
                    aria-invalid={Boolean(errors.unitCost)}
                    aria-describedby={errors.unitCost ? 'inventory-unit-cost-error' : undefined}
                    onChange={(event) => { setUnitCost(event.target.value); setErrors((current) => ({ ...current, unitCost: undefined })); }}
                  />
                  {errors.unitCost && <span id="inventory-unit-cost-error" className="inventory-field-error">{errors.unitCost}</span>}
                </div>
              </div>

              <div className="inventory-form-actions">
                <button type="button" className="inventory-secondary-button" onClick={cancel} disabled={submitting}>Cancelar</button>
                <button type="submit" className="inventory-primary-button" disabled={submitting}>
                  {submitting ? 'Salvando…' : 'Registrar entrada'}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  );
}
