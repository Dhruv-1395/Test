export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  customerId: number;
  orderValue: number;
  orderDate: string;
  items: OrderItem[];
}

export interface OrderItemPayload {
  productId: number;
  quantity: number;
}

export interface OrderPayload {
  customerId: number;
  orderDate: string;
  items: OrderItemPayload[];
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
