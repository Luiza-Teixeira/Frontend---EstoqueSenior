
import type { Product, Customer } from '../types/sale';

export const productsMock: Product[] = [
  {
    id: 1,
    nome: 'Arroz (5 kg)',
    codigo: 'P0001',
    precoVenda: 25.90,
    quantidadeEstoque: 30,
  },
  {
    id: 2,
    nome: 'Óleo de Soja (900 ml)',
    codigo: 'P0002',
    precoVenda: 8.90,
    quantidadeEstoque: 40,
  },
  {
    id: 3,
    nome: 'Feijão (1 kg)',
    codigo: 'P0003',
    precoVenda: 7.50,
    quantidadeEstoque: 25,
  },
  {
    id: 4,
    nome: 'Açúcar (1 kg)',
    codigo: 'P0004',
    precoVenda: 4.90,
    quantidadeEstoque: 20,
  },
  {
    id: 5,
    nome: 'Café (500 g)',
    codigo: 'P0005',
    precoVenda: 18.90,
    quantidadeEstoque: 10,
  },
  {
    id: 6,
    nome: 'Leite Integral (1 L)',
    codigo: 'P0006',
    precoVenda: 6.50,
    quantidadeEstoque: 15,
  },
];

export const customersMock: Customer[] = [
  { id: 1, nome: 'Maria Silva' },
  { id: 2, nome: 'João Alves' },
  { id: 3, nome: 'Ana Costa' },
  { id: 4, nome: 'Carlos Lima' },
];
