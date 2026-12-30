import { Router } from 'express';
import { ReportController } from '../controllers/reportController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/dashboard', ReportController.getDashboard);
router.get('/data', ReportController.getData);
router.get('/export/pdf', ReportController.exportPdf);
router.get('/export/excel', ReportController.exportExcel);

export default router;
