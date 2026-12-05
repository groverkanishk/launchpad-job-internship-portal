import { Router } from 'express';
import { protect, allowRoles } from '../middleware/auth.js';
import { getMyCompany, saveCompany } from '../controller/companyController.js';

const router = Router();
router.use(protect, allowRoles('recruiter'));
router.get('/me', getMyCompany);
router.put('/me', saveCompany);
export default router;
