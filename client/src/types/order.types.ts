export interface Order {
  id: number;
  customerId: number;
  orderValue: number;
  orderDate: string;
}

export interface OrderPayload {
  customerId: number;
  orderValue: number;
  orderDate: string;
}

export type OrderSortField = 'id' | 'customerId' | 'orderValue' | 'orderDate';

export interface OrderQueryParams {
  pageNumber?: number;
  pageSize?: number;
  customerId?: number;
  minOrderValue?: number;
  maxOrderValue?: number;
  startDate?: string;
  endDate?: string;
  sortBy?: OrderSortField;
  sortOrder?: 'asc' | 'desc';
}
