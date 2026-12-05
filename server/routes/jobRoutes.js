import { Router } from 'express';
import { protect, allowRoles, optionalAuth } from '../middleware/auth.js';
import { listJobs, getJob, createJob, myJobs, updateJob, deleteJob } from '../controller/jobController.js';

const router = Router();
router.get('/', listJobs);
router.get('/mine', protect, allowRoles('recruiter'), myJobs);
router.get('/:id', optionalAuth, getJob);
router.post('/', protect, allowRoles('recruiter'), createJob);
router.put('/:id', protect, allowRoles('recruiter', 'admin'), updateJob);
router.delete('/:id', protect, allowRoles('recruiter', 'admin'), deleteJob);
export default router;
