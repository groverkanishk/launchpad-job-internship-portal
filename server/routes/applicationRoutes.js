import { Router } from 'express';
import { protect, allowRoles } from '../middleware/auth.js';
import { applyToJob, myApplications, jobApplications, updateApplicationStatus, updateApplicationNotes } from '../controller/applicationController.js';

const router = Router();
router.use(protect);
router.get('/mine', allowRoles('candidate'), myApplications);
router.post('/job/:jobId', allowRoles('candidate'), applyToJob);
router.get('/job/:jobId', allowRoles('recruiter', 'admin'), jobApplications);
router.patch('/:id/status', allowRoles('recruiter', 'admin'), updateApplicationStatus);
router.patch('/:id/notes', allowRoles('recruiter', 'admin'), updateApplicationNotes);
export default router;
