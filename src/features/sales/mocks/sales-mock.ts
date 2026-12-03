
import type { Sale } from '../types/sale';

export const salesMock: Sale[] = [
  {
    id: 24,
    cliente: 'Maria Silva',
    data: '2026-11-03',
    valorTotal: 52.90,
    pagamento: 'Cartão',
  },
  {
    id: 23,
    cliente: 'João Alves',
    data: '2026-11-03',
    valorTotal: 18.50,
    pagamento: 'Pix',
  },
  {
    id: 22,
    cliente: 'Ana Costa',
    data: '2026-11-02',
    valorTotal: 76.90,
    pagamento: 'Dinheiro',
  },
  {
    id: 21,
    cliente: 'Carlos Lima',
    data: '2026-11-02',
    valorTotal: 24.90,
    pagamento: 'Cartão',
  },
];
