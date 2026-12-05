import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { InterfaceModeProvider } from '../../../context/InterfaceModeProvider';
import { ProductFormPage } from '../pages/ProductFormPage';
import { ProductsPage } from '../pages/ProductsPage';
import * as productService from '../services/product-service';

vi.mock('../services/product-service', () => ({
  listProducts: vi.fn(),
  getProductById: vi.fn(),
  createProduct: vi.fn(),
  updateProduct: vi.fn(),
}));

const mockProducts = [
  {
    id: 1,
    nome: 'Arroz (5 kg)',
    precoVenda: 25.9,
    quantidadeEstoque: 18,
    estoqueMinimo: 5,
  },
  {
    id: 2,
    nome: 'Feijão (1 kg)',
    precoVenda: 7.5,
    quantidadeEstoque: 4,
    estoqueMinimo: 5,
  },
];

describe('Feature Produtos (Contrato real da API)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.mocked(productService.listProducts).mockResolvedValue(
      mockProducts,
    );
  });

  it('renderiza a tabela no Modo Padrão e filtra produtos por busca', async () => {
    localStorage.setItem(
      'estoque-senior-interface-mode',
      'standard',
    );

    render(
      <InterfaceModeProvider>
        <MemoryRouter initialEntries={['/produtos']}>
          <ProductsPage />
        </MemoryRouter>
      </InterfaceModeProvider>,
    );

    expect(
      await screen.findByText('Arroz (5 kg)'),
    ).toBeDefined();
    expect(screen.getByText('Feijão (1 kg)')).toBeDefined();

    const searchInput = screen.getByLabelText(
      /buscar produto por nome/i,
    );
    fireEvent.change(searchInput, {
      target: { value: 'Feijão' },
    });

    expect(screen.queryByText('Arroz (5 kg)')).toBeNull();
    expect(screen.getByText('Feijão (1 kg)')).toBeDefined();
  });

  it('exibe as 3 ações principais no Modo Simplificado (sem exclusão)', async () => {
    localStorage.setItem(
      'estoque-senior-interface-mode',
      'simplified',
    );

    render(
      <InterfaceModeProvider>
        <MemoryRouter initialEntries={['/produtos']}>
          <ProductsPage />
        </MemoryRouter>
      </InterfaceModeProvider>,
    );

    expect(
      await screen.findByText('Cadastrar novo produto'),
    ).toBeDefined();
    expect(
      screen.getByText('Ver lista de produtos'),
    ).toBeDefined();
    expect(screen.getByText('Editar produto')).toBeDefined();
    expect(screen.queryByText('Excluir produto')).toBeNull();
  });

  it('valida campos obrigatórios e cadastra produto enviando estoqueMinimo', async () => {
    localStorage.setItem(
      'estoque-senior-interface-mode',
      'standard',
    );
    vi.mocked(productService.createProduct).mockResolvedValue({
      id: 3,
      nome: 'Café (500 g)',
      precoVenda: 12.9,
      quantidadeEstoque: 10,
      estoqueMinimo: 4,
    });

    render(
      <InterfaceModeProvider>
        <MemoryRouter initialEntries={['/produtos/novo']}>
          <ProductFormPage />
        </MemoryRouter>
      </InterfaceModeProvider>,
    );

    const submitButton = await screen.findByRole('button', {
      name: /salvar produto/i,
    });
    fireEvent.click(submitButton);

    expect(
      await screen.findByText('Informe o nome do produto.'),
    ).toBeDefined();

    fireEvent.change(
      screen.getByLabelText(/nome do produto/i),
      { target: { value: 'Café (500 g)' } },
    );
    fireEvent.change(
      screen.getByLabelText(/preço de venda/i),
      { target: { value: '12,90' } },
    );
    fireEvent.change(
      screen.getByLabelText(/quantidade em estoque/i),
      { target: { value: '10' } },
    );
    fireEvent.change(
      screen.getByLabelText(/estoque mínimo/i),
      { target: { value: '4' } },
    );

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        productService.createProduct,
      ).toHaveBeenCalledWith({
        nome: 'Café (500 g)',
        precoVenda: 12.9,
        quantidadeEstoque: 10,
        estoqueMinimo: 4,
      });
    });
  });
});