import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import {
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';

import {
  afterEach,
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

describe(
  'Feature Produtos (Contrato real da API)',
  () => {
    beforeEach(() => {
      vi.clearAllMocks();
      localStorage.clear();

      vi.mocked(
        productService.listProducts,
      ).mockResolvedValue(mockProducts);
    });

    afterEach(() => {
      cleanup();
    });

    it(
      'renderiza a tabela no Modo Padrão e filtra produtos por busca',
      async () => {
        localStorage.setItem(
          'estoque-senior-interface-mode',
          'standard',
        );

        render(
          <InterfaceModeProvider>
            <MemoryRouter
              initialEntries={[
                '/produtos',
              ]}
            >
              <ProductsPage />
            </MemoryRouter>
          </InterfaceModeProvider>,
        );

        expect(
          await screen.findByText(
            'Arroz (5 kg)',
          ),
        ).toBeDefined();

        expect(
          screen.getByText(
            'Feijão (1 kg)',
          ),
        ).toBeDefined();

        const searchInput =
          screen.getByLabelText(
            /buscar produto por nome/i,
          );

        fireEvent.change(
          searchInput,
          {
            target: {
              value: 'Feijão',
            },
          },
        );

        expect(
          screen.queryByText(
            'Arroz (5 kg)',
          ),
        ).toBeNull();

        expect(
          screen.getByText(
            'Feijão (1 kg)',
          ),
        ).toBeDefined();
      },
    );

    it(
      'exibe as 3 ações principais no Modo Simplificado (sem exclusão)',
      async () => {
        localStorage.setItem(
          'estoque-senior-interface-mode',
          'simplified',
        );

        render(
          <InterfaceModeProvider>
            <MemoryRouter
              initialEntries={[
                '/produtos',
              ]}
            >
              <ProductsPage />
            </MemoryRouter>
          </InterfaceModeProvider>,
        );

        expect(
          await screen.findByText(
            'Cadastrar novo produto',
          ),
        ).toBeDefined();

        expect(
          screen.getByText(
            'Ver lista de produtos',
          ),
        ).toBeDefined();

        expect(
          screen.getByText(
            'Editar produto',
          ),
        ).toBeDefined();

        expect(
          screen.queryByText(
            'Excluir produto',
          ),
        ).toBeNull();
      },
    );

    it(
      'cadastra produto enviando nome, precoVenda e estoqueMinimo',
      async () => {
        localStorage.setItem(
          'estoque-senior-interface-mode',
          'standard',
        );

        vi.mocked(
          productService.createProduct,
        ).mockResolvedValue({
          id: 3,
          nome: 'Café (500 g)',
          precoVenda: 12.9,
          quantidadeEstoque: 0,
          estoqueMinimo: 4,
        });

        render(
          <InterfaceModeProvider>
            <MemoryRouter
              initialEntries={[
                '/produtos/novo',
              ]}
            >
              <ProductFormPage />
            </MemoryRouter>
          </InterfaceModeProvider>,
        );

        const submitButton =
          await screen.findByRole(
            'button',
            {
              name: /salvar produto/i,
            },
          );

        fireEvent.click(
          submitButton,
        );

        expect(
          await screen.findByText(
            'Informe o nome do produto.',
          ),
        ).toBeDefined();

        fireEvent.change(
          screen.getByLabelText(
            /nome do produto/i,
          ),
          {
            target: {
              value: 'Café (500 g)',
            },
          },
        );

        fireEvent.change(
          screen.getByLabelText(
            /preço de venda/i,
          ),
          {
            target: {
              value: '12,90',
            },
          },
        );

        fireEvent.change(
          screen.getByLabelText(
            /estoque mínimo/i,
          ),
          {
            target: {
              value: '4',
            },
          },
        );

        expect(
          screen.queryByLabelText(
            /quantidade em estoque/i,
          ),
        ).toBeNull();

        fireEvent.click(
          submitButton,
        );

        await waitFor(() => {
          expect(
            productService.createProduct,
          ).toHaveBeenCalledWith({
            nome: 'Café (500 g)',
            precoVenda: 12.9,
            estoqueMinimo: 4,
          });
        });
      },
    );

    it(
      'edita produto enviando apenas nome, precoVenda e estoqueMinimo no PUT',
      async () => {
        localStorage.setItem(
          'estoque-senior-interface-mode',
          'standard',
        );

        vi.mocked(
          productService.getProductById,
        ).mockResolvedValue({
          id: 1,
          nome: 'Arroz (5 kg)',
          precoVenda: 25.9,
          quantidadeEstoque: 18,
          estoqueMinimo: 5,
        });

        vi.mocked(
          productService.updateProduct,
        ).mockResolvedValue({
          id: 1,
          nome: 'Arroz Integral (5 kg)',
          precoVenda: 28.5,
          quantidadeEstoque: 18,
          estoqueMinimo: 6,
        });

        render(
          <InterfaceModeProvider>
            <MemoryRouter
              initialEntries={[
                '/produtos/1/editar',
              ]}
            >
              <Routes>
                <Route
                  path="/produtos/:id/editar"
                  element={
                    <ProductFormPage />
                  }
                />

                <Route
                  path="/produtos"
                  element={
                    <div>Lista</div>
                  }
                />
              </Routes>
            </MemoryRouter>
          </InterfaceModeProvider>,
        );

        const nameInput =
          await screen.findByDisplayValue(
            'Arroz (5 kg)',
          );

        expect(
          screen.queryByLabelText(
            /quantidade em estoque/i,
          ),
        ).toBeNull();

        fireEvent.change(
          nameInput,
          {
            target: {
              value:
                'Arroz Integral (5 kg)',
            },
          },
        );

        fireEvent.change(
          screen.getByLabelText(
            /preço de venda/i,
          ),
          {
            target: {
              value: '28,50',
            },
          },
        );

        fireEvent.change(
          screen.getByLabelText(
            /estoque mínimo/i,
          ),
          {
            target: {
              value: '6',
            },
          },
        );

        fireEvent.click(
          screen.getByRole(
            'button',
            {
              name: /salvar produto/i,
            },
          ),
        );

        await waitFor(() => {
          expect(
            productService.updateProduct,
          ).toHaveBeenCalledWith(
            '1',
            {
              nome:
                'Arroz Integral (5 kg)',
              precoVenda: 28.5,
              estoqueMinimo: 6,
            },
          );
        });
      },
    );
  },
);