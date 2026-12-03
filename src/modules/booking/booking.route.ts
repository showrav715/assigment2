import { Router } from 'express';
import { auth } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { BookingController } from './booking.controller';
import { createBookingSchema, idParamSchema } from './booking.validation';

const router = Router();

router.post('/', auth, validateRequest(createBookingSchema), BookingController.createBooking);

router.get('/', auth, BookingController.getUserBookings);

router.patch(
  '/:id/cancel',
  auth,
  validateRequest(idParamSchema, 'params'),
  BookingController.cancelBooking
);

export default router;
