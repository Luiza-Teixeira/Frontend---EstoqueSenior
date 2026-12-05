import { useMemo, useState, type FormEvent } from "react";

import { ApiError } from "../../../services/api";
import { useInterfaceMode } from "../../../hooks/useInterfaceMode";
import { useProducts } from "../hooks/useProducts";
import {
  createProduct,
  updateProduct,
  type Product,
  type ProductCreateData,
  type ProductUpdateData,
} from "../services/product-service";

import "./products.css";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function getStockStatus(product: Product) {
  if (product.quantidadeEstoque === 0) {
    return {
      label: "Sem estoque",
      className: "out",
    };
  }

  if (product.quantidadeEstoque <= product.estoqueMinimo) {
    return {
      label: "Estoque baixo",
      className: "low",
    };
  }

  return {
    label: "Disponível",
    className: "available",
  };
}

export function ProductsPage() {
  const { mode } = useInterfaceMode();

  const { products, isLoading, errorMessage, retry } = useProducts();

  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const isSimplified = mode === "simplified";

  const filteredProducts = useMemo(() => {
    const search = searchTerm.trim().toLocaleLowerCase("pt-BR");

    if (!search) {
      return products;
    }

    return products.filter((product) =>
      product.nome.toLocaleLowerCase("pt-BR").includes(search),
    );
  }, [products, searchTerm]);

  async function handleSaveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const nome = String(formData.get("nome") ?? "").trim();
    const precoValue = String(formData.get("precoVenda") ?? "");
    const quantidadeValue = String(formData.get("quantidadeEstoque") ?? "");
    const minimoValue = String(formData.get("estoqueMinimo") ?? "");

    const precoVenda = Number(precoValue);
    const quantidadeEstoque = Number(quantidadeValue);
    const estoqueMinimo = Number(minimoValue);

    const productBeingEdited = editingProduct;

    if (!nome) {
      setFormError("Informe o nome do produto.");
      return;
    }

    if (!precoValue || !Number.isFinite(precoVenda) || precoVenda <= 0) {
      setFormError("Informe um preço de venda maior que zero.");
      return;
    }

    if (
      !productBeingEdited &&
      (quantidadeValue === "" ||
        !Number.isInteger(quantidadeEstoque) ||
        quantidadeEstoque < 0)
    ) {
      setFormError("Informe uma quantidade inteira igual ou maior que zero.");
      return;
    }

    if (
      minimoValue === "" ||
      !Number.isInteger(estoqueMinimo) ||
      estoqueMinimo < 0
    ) {
      setFormError(
        "Informe um estoque mínimo inteiro igual ou maior que zero.",
      );
      return;
    }

    setIsCreating(true);
    setFormError("");
    setSuccessMessage("");

    try {
      if (productBeingEdited) {
        const updateData: ProductUpdateData = {
          nome,
          precoVenda,
          estoqueMinimo,
        };

        await updateProduct(productBeingEdited.id, updateData);
      } else {
        const createData: ProductCreateData = {
          nome,
          precoVenda,
          quantidadeEstoque,
          estoqueMinimo,
        };

        await createProduct(createData);
      }

      form.reset();

      setIsFormOpen(false);
      setEditingProduct(null);

      setSuccessMessage(
        productBeingEdited
          ? `Produto "${nome}" atualizado com sucesso.`
          : `Produto "${nome}" cadastrado com sucesso.`,
      );

      retry();
    } catch (error: unknown) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : "Não foi possível salvar o produto.",
      );
    } finally {
      setIsCreating(false);
    }
  }

  function openCreateForm() {
    setEditingProduct(null);
    setFormError("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function openEditForm(product: Product) {
    setEditingProduct(product);
    setFormError("");
    setSuccessMessage("");
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingProduct(null);
    setFormError("");
  }

  return (
    <section
      className={`products-page ${
        isSimplified ? "products-page--simplified" : ""
      }`}
      aria-labelledby="products-title"
    >
      <header className="products-page__header">
        <div>
          <p className="products-page__eyebrow">GERENCIAMENTO</p>

          <h1 id="products-title">Produtos</h1>

          <p>Consulte os produtos cadastrados no seu estabelecimento.</p>
        </div>

        <button
          className="products-page__add-button"
          type="button"
          onClick={openCreateForm}
        >
          + Adicionar produto
        </button>
      </header>

      {successMessage && (
        <div className="products-page__success" role="status">
          {successMessage}
        </div>
      )}

      {isFormOpen && (
        <section className="products-form" aria-labelledby="product-form-title">
          <h2 id="product-form-title">
            {editingProduct ? "Editar produto" : "Cadastrar novo produto"}
          </h2>

          <p>
            {editingProduct
              ? "Atualize as informações do produto."
              : "Preencha as informações para adicionar um produto ao estoque."}
          </p>

          <form key={editingProduct?.id ?? "new"} onSubmit={handleSaveProduct}>
            <div className="products-form__grid">
              <div className="products-form__field products-form__field--full">
                <label htmlFor="product-name">Nome do produto</label>

                <input
                  id="product-name"
                  name="nome"
                  type="text"
                  placeholder="Ex.: Coca-Cola 2L"
                  defaultValue={editingProduct?.nome ?? ""}
                  required
                  disabled={isCreating}
                />
              </div>

              <div className="products-form__field">
                <label htmlFor="product-price">Preço de venda (R$)</label>

                <input
                  id="product-price"
                  name="precoVenda"
                  type="number"
                  placeholder="10.50"
                  defaultValue={editingProduct?.precoVenda ?? ""}
                  min="0.01"
                  step="0.01"
                  required
                  disabled={isCreating}
                />
              </div>

              {!editingProduct && (
                <div className="products-form__field">
                  <label htmlFor="product-quantity">Quantidade inicial</label>

                  <input
                    id="product-quantity"
                    name="quantidadeEstoque"
                    type="number"
                    placeholder="20"
                    min="0"
                    step="1"
                    required
                    disabled={isCreating}
                  />
                </div>
              )}

              <div className="products-form__field">
                <label htmlFor="product-minimum">Estoque mínimo</label>

                <input
                  id="product-minimum"
                  name="estoqueMinimo"
                  type="number"
                  placeholder="5"
                  defaultValue={editingProduct?.estoqueMinimo ?? ""}
                  min="0"
                  step="1"
                  required
                  disabled={isCreating}
                />
              </div>
            </div>

            {formError && (
              <p className="products-form__error" role="alert">
                {formError}
              </p>
            )}

            <div className="products-form__actions">
              <button
                type="button"
                className="products-form__cancel"
                onClick={closeForm}
                disabled={isCreating}
              >
                Cancelar
              </button>

              <button
                type="submit"
                className="products-form__submit"
                disabled={isCreating}
              >
                {isCreating
                  ? "Salvando..."
                  : editingProduct
                    ? "Atualizar produto"
                    : "Salvar produto"}
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="products-page__toolbar">
        <label htmlFor="products-search">Buscar produto</label>

        <input
          id="products-search"
          type="search"
          placeholder="Digite o nome do produto..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        {!isLoading && !errorMessage && (
          <span className="products-page__count">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "produto" : "produtos"}
          </span>
        )}
      </div>

      {isLoading && (
        <div className="products-page__feedback" role="status">
          Carregando produtos...
        </div>
      )}

      {!isLoading && errorMessage && (
        <div
          className="products-page__feedback products-page__feedback--error"
          role="alert"
        >
          <p>{errorMessage}</p>

          <button type="button" onClick={retry}>
            Tentar novamente
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && products.length === 0 && (
        <div className="products-page__feedback">
          <h2>Nenhum produto cadastrado</h2>
          <p>Quando você cadastrar produtos, eles aparecerão nesta tela.</p>
        </div>
      )}

      {!isLoading &&
        !errorMessage &&
        products.length > 0 &&
        filteredProducts.length === 0 && (
          <div className="products-page__feedback">
            <h2>Nenhum resultado encontrado</h2>
            <p>Não encontramos produtos com esse nome.</p>
          </div>
        )}

      {!isLoading &&
        !errorMessage &&
        filteredProducts.length > 0 &&
        (isSimplified ? (
          <div className="products-page__cards">
            {filteredProducts.map((product) => {
              const status = getStockStatus(product);

              return (
                <article className="product-card" key={product.id}>
                  <div className="product-card__header">
                    <h2>{product.nome}</h2>

                    <span
                      className={`product-status product-status--${status.className}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <dl>
                    <div>
                      <dt>Preço de venda</dt>
                      <dd>{formatCurrency(product.precoVenda)}</dd>
                    </div>

                    <div>
                      <dt>Quantidade em estoque</dt>
                      <dd>{product.quantidadeEstoque}</dd>
                    </div>

                    <div>
                      <dt>Estoque mínimo</dt>
                      <dd>{product.estoqueMinimo}</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    className="product-card__edit-button"
                    onClick={() => openEditForm(product)}
                  >
                    Editar produto
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="products-page__table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Preço de venda</th>
                  <th>Quantidade</th>
                  <th>Estoque mínimo</th>
                  <th>Situação</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const status = getStockStatus(product);

                  return (
                    <tr key={product.id}>
                      <td>{product.nome}</td>

                      <td>{formatCurrency(product.precoVenda)}</td>

                      <td>{product.quantidadeEstoque}</td>

                      <td>{product.estoqueMinimo}</td>

                      <td>
                        <span
                          className={`product-status product-status--${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="products-table__edit-button"
                          onClick={() => openEditForm(product)}
                        >
                          Editar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))}
    </section>
  );
}
