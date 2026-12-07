import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { InterfaceModeProvider } from '../../../context/InterfaceModeProvider';

import { InventoryPage } from '../pages/InventoryPage';
import { InventoryMovementPage } from '../pages/InventoryMovementPage';

import * as inventoryService from '../services/inventory-service';

vi.mock(
  '../services/inventory-service',
  () => ({
    listStock: vi.fn(),
    registerStockEntry:
      vi.fn(),
  }),
);

const mockProducts = [
  {
    id: 1,
    nome: 'Arroz (5 kg)',
    precoVenda: 25.9,
    quantidadeEstoque: 18,
    estoqueMinimo: 5,
    situation: 'ok' as const,
  },
];

describe(
  'Feature Estoque',
  () => {
    beforeEach(() => {
      vi.clearAllMocks();

      localStorage.clear();

      localStorage.setItem(
        'estoque-senior-interface-mode',
        'standard',
      );

      vi.mocked(
        inventoryService.listStock,
      ).mockResolvedValue(
        mockProducts,
      );
    });

    afterEach(() => {
      cleanup();
    });

    it(
      'registra entrada pelo endpoint com produto, quantidade e custo unitário',
      async () => {
        vi.mocked(
          inventoryService.registerStockEntry,
        ).mockResolvedValue();

        render(
          <InterfaceModeProvider>
            <MemoryRouter
              initialEntries={[
                '/estoque/entrada',
              ]}
            >
              <InventoryMovementPage />
            </MemoryRouter>
          </InterfaceModeProvider>,
        );

        fireEvent.change(
          await screen.findByLabelText(
            /produto/i,
          ),
          {
            target: {
              value: '1',
            },
          },
        );

        fireEvent.change(
          screen.getByLabelText(
            /quantidade/i,
          ),
          {
            target: {
              value: '12',
            },
          },
        );

        fireEvent.change(
          screen.getByLabelText(
            /custo unitário/i,
          ),
          {
            target: {
              value: '18.50',
            },
          },
        );

        fireEvent.click(
          screen.getByRole(
            'button',
            {
              name:
                'Registrar entrada',
            },
          ),
        );

        await waitFor(() => {
          expect(
            inventoryService.registerStockEntry,
          ).toHaveBeenCalledWith(
            {
              produtoId: 1,
              quantidade: 12,
              custoUnitario:
                18.5,
            },
          );
        });

        expect(
          screen.queryByLabelText(
            /data da entrada/i,
          ),
        ).toBeNull();
      },
    );

    it(
      'não oferece ajuste direto no Modo Simplificado',
      async () => {
        localStorage.setItem(
          'estoque-senior-interface-mode',
          'simplified',
        );

        render(
          <InterfaceModeProvider>
            <MemoryRouter
              initialEntries={[
                '/estoque',
              ]}
            >
              <InventoryPage />
            </MemoryRouter>
          </InterfaceModeProvider>,
        );

        expect(
          await screen.findByRole(
            'heading',
            {
              name:
                'Estoque',
            },
          ),
        ).toBeDefined();

        expect(
          screen.queryByText(
            'Ajustar quantidade',
          ),
        ).toBeNull();
      },
    );
  },
);