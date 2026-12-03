import { z } from 'zod';

export const createEventSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  category: z.string().min(1, 'Category is required'),
  date: z.string().min(1, 'Date is required').refine((value) => !Number.isNaN(Date.parse(value)), {
    message: 'Invalid date',
  }),
  location: z.string().min(1, 'Location is required'),
  total_seats: z.coerce.number().int().positive('total_seats must be greater than 0'),
  price: z.coerce.number().min(0, 'price must be 0 or greater'),
});

export const updateEventSchema = z
  .object({
    title: z.string().min(1).optional(),
    description: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    date: z
      .string()
      .refine((value) => !Number.isNaN(Date.parse(value)), { message: 'Invalid date' })
      .optional(),
    location: z.string().min(1).optional(),
    total_seats: z.coerce.number().int().positive('total_seats must be greater than 0').optional(),
    price: z.coerce.number().min(0, 'price must be 0 or greater').optional(),
  })
  .refine(
    (data) =>
      data.title !== undefined ||
      data.description !== undefined ||
      data.category !== undefined ||
      data.date !== undefined ||
      data.location !== undefined ||
      data.total_seats !== undefined ||
      data.price !== undefined,
    {
      message: 'At least one field is required',
    }
  );

export const eventQuerySchema = z.object({
  search: z.string().optional(),
});

export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, 'Invalid id')
    .refine((value) => Number(value) > 0, { message: 'Invalid id' }),
});
