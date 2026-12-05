import { Router } from 'express';
import { protect, allowRoles } from '../middleware/auth.js';
import { reportJob } from '../controller/reportController.js';

const router = Router();
router.use(protect, allowRoles('candidate'));
router.post('/jobs/:jobId', reportJob);
export default router;
