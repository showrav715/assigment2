import { Router } from 'express';
import authRoutes from '../modules/auth/auth.route';
import bookingRoutes from '../modules/booking/booking.route';
import eventRoutes from '../modules/event/event.route';

const router = Router();

router.use('/auth', authRoutes);
router.use('/bookings', bookingRoutes);
router.use('/events', eventRoutes);

export default router;
