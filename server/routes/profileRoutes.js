import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { updateProfile, uploadResume } from '../controller/profileController.js';
import { resumeUpload } from '../middleware/upload.js';

const router = Router();
router.use(protect);
router.put('/', updateProfile);
router.post('/resume', resumeUpload.single('resume'), uploadResume);
export default router;
