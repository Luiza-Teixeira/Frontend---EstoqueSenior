import type { Product } from '../../products/types/product';

export type StockSituation = 'critical' | 'low' | 'ok';

export interface StockItem extends Product {
  codigo: string;
  categoria: string;
  situation: StockSituation;
}
