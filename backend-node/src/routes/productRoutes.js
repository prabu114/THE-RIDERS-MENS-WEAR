import { Router } from 'express';
import { ProductController } from '../controllers/productController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/', ProductController.getAll);
router.get('/low-stock', ProductController.getLowStock);
router.get('/export', ProductController.exportExcel);
router.post('/import', upload.single('file'), ProductController.importExcel);
router.get('/barcode/:barcode', ProductController.getByBarcode);
router.get('/:id/barcode', ProductController.getBarcodeImage);
router.get('/:id/qrcode', ProductController.getQrCodeImage);
router.get('/:id', ProductController.getById);
router.post('/', ProductController.create);
router.put('/:id', ProductController.update);
router.delete('/:id', ProductController.remove);

export default router;
