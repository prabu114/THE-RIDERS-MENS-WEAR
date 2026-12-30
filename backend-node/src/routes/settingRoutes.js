import { Router } from 'express';
import { SettingController } from '../controllers/settingController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/', SettingController.getAll);
router.post('/', SettingController.upsertOne);
router.put('/', SettingController.upsertMany);
router.get('/backup', SettingController.backup);
router.post('/restore', upload.single('file'), SettingController.restore);

export default router;
