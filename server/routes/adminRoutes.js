import { Router } from 'express';
import { protect, allowRoles } from '../middleware/auth.js';
import {
  overview,
  listUsers,
  toggleUser,
  listAllJobs,
  listCompanies,
  toggleCompany,
  listJobReports,
  reviewJobReport
} from '../controller/adminController.js';

const router = Router();
router.use(protect, allowRoles('admin'));
router.get('/overview', overview);
router.get('/users', listUsers);
router.patch('/users/:id/toggle', toggleUser);
router.get('/jobs', listAllJobs);
router.get('/companies', listCompanies);
router.patch('/companies/:id/toggle', toggleCompany);
router.get('/reports', listJobReports);
router.patch('/reports/:id/review', reviewJobReport);
export default router;
