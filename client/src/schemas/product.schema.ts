import { z } from 'zod';

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Product name must be at least 3 characters.')
    .max(100, 'Product name must be at most 100 characters.'),
  description: z
    .string()
    .trim()
    .min(1, 'Description is required.')
    .max(500, 'Description must be at most 500 characters.'),
  price: z
    .number({ error: 'Enter a valid price.' })
    .gt(0, 'Price must be greater than ₹0.00.'),
  stockQuantity: z
    .number({ error: 'Enter a valid stock quantity.' })
    .int('Stock quantity must be a whole number.')
    .min(0, 'Stock quantity cannot be negative.'),
  categoryIds: z
    .array(z.number().int().positive())
    .min(1, 'Select at least one category.'),
});

export type ProductFormValues = z.infer<typeof productSchema>;
