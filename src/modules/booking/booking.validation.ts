import { z } from 'zod';

export const createBookingSchema = z.object({
  event_id: z.coerce.number().int().positive('event_id is required'),
  tickets_booked: z.coerce.number().int().positive('Must be at least 1'),
});

export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, 'Invalid id')
    .refine((value) => Number(value) > 0, { message: 'Invalid id' }),
});
