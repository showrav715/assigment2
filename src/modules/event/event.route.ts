import { Router } from 'express';
import { auth, authorize } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validate.middleware';
import { EventController } from './event.controller';
import {
  createEventSchema,
  eventQuerySchema,
  idParamSchema,
  updateEventSchema,
} from './event.validation';

const router = Router();

router.post(
  '/',
  auth,
  authorize('organizer'),
  validateRequest(createEventSchema),
  EventController.createEvent
);

router.get('/', validateRequest(eventQuerySchema, 'query'), EventController.getAllEvents);

router.get('/:id', validateRequest(idParamSchema, 'params'), EventController.getEventById);

router.patch(
  '/:id',
  auth,
  validateRequest(idParamSchema, 'params'),
  validateRequest(updateEventSchema),
  EventController.updateEvent
);

router.delete(
  '/:id',
  auth,
  validateRequest(idParamSchema, 'params'),
  EventController.deleteEvent
);

export default router;
