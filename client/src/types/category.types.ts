export interface Category {
  id: number;
  name: string;
  description: string | null;
  createdAt: string;
  productCount: number;
}

export interface CategoryPayload {
  name: string;
  description: string | null;
}
