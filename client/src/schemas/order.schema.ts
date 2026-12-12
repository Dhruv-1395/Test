import { z } from 'zod';

export const orderSchema = z.object({
  customerId: z
    .number({ error: 'Enter a valid customer ID.' })
    .int('Customer ID must be a whole number.')
    .gt(0, 'Customer ID must be greater than 0.'),
  orderValue: z
    .number({ error: 'Enter a valid order value.' })
    .gt(0, 'Order value must be greater than ₹0.00.'),
  orderDate: z
    .string()
    .trim()
    .min(1, 'Order date is required.'),
});

export type OrderFormValues = z.infer<typeof orderSchema>;
