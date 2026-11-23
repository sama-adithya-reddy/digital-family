import { Router } from 'express';
import { connectionController } from '../controllers/connectionController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/search', connectionController.search);
router.post('/request', connectionController.sendRequest);
router.get('/requests', connectionController.getRequests);
router.post('/requests/:requestId/respond', connectionController.respond);
router.post('/requests/:requestId/cancel', connectionController.cancel);

export default router;
