import { z } from 'zod';

export const orderItemSchema = z.object({
  productId: z
    .number({ error: 'Select a product.' })
    .int()
    .gt(0, 'Select a valid product.'),
  quantity: z
    .number({ error: 'Enter a valid quantity.' })
    .int('Quantity must be a whole number.')
    .min(1, 'Quantity must be at least 1.'),
});

export const orderSchema = z.object({
  customerId: z
    .number({ error: 'Enter a valid customer ID.' })
    .int('Customer ID must be a whole number.')
    .gt(0, 'Customer ID must be greater than 0.'),
  orderDate: z
    .string()
    .trim()
    .min(1, 'Order date is required.'),
  items: z
    .array(orderItemSchema)
    .min(1, 'Select at least one product for this order.'),
});

export type OrderFormValues = z.infer<typeof orderSchema>;
