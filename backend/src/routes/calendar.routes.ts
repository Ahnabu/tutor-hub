import { Router } from 'express';
import { CalendarController } from '../controllers/calendar.controller.js';
import { authenticate, authorizeRoles } from '../middlewares/auth.js';
import { validateRequest } from '../middlewares/validate.js';
import { UserRole } from '../enums/index.js';
import {
  calendarFeedQuerySchema,
  calendarReportQuerySchema,
  createCalendarEventSchema,
  overrideTuitionSlotSchema,
  updateCalendarEventSchema,
} from '../schemas/calendar.schema.js';

const router = Router();

router.use(authenticate, authorizeRoles(UserRole.TEACHER));

router.get('/', validateRequest({ query: calendarFeedQuerySchema }), CalendarController.getFeed);
router.post('/', validateRequest({ body: createCalendarEventSchema }), CalendarController.createEvent);
router.post(
  '/override-tuition',
  validateRequest({ body: overrideTuitionSlotSchema }),
  CalendarController.overrideTuitionSlot
);
router.get(
  '/report',
  validateRequest({ query: calendarReportQuerySchema }),
  CalendarController.getReport
);
router.get('/reminders', CalendarController.getTeacherReminders);
router.post('/reminders/read', CalendarController.markRemindersRead);
router.patch(
  '/:id',
  validateRequest({ body: updateCalendarEventSchema }),
  CalendarController.updateEvent
);
router.delete('/:id', CalendarController.deleteEvent);

export const calendarRoutes = router;
