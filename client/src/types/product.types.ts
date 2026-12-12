export interface ProductCategory {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  createdAt: string;
  updatedAt: string;
  categories: ProductCategory[];
}

export interface ProductPayload {
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  categoryIds: number[];
}

export type ProductSortField = 'name' | 'price' | 'stockQuantity' | 'createdAt';

export interface ProductQueryParams {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  categoryId?: number;
  inStock?: boolean;
  sortBy?: ProductSortField;
  sortOrder?: 'asc' | 'desc';
}
