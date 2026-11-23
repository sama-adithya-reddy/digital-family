import { Router } from 'express';
import { notificationController } from '../controllers/notificationController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', notificationController.getNotifications);
router.patch('/:notificationId/read', notificationController.markOne);
router.post('/mark-all-read', notificationController.markAll);

export default router;
