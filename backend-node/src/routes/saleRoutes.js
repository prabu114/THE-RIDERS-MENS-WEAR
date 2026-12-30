import { Router } from 'express';
import { SaleController } from '../controllers/saleController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/', SaleController.getAll);
router.get('/hold', SaleController.getHeld);
router.get('/returns', SaleController.getReturns);
router.get('/:id/invoice/pdf', SaleController.getInvoicePdf);
router.get('/:id', SaleController.getById);
router.post('/', SaleController.create);
router.put('/:id/resume', SaleController.resume);
router.post('/:id/return', SaleController.processReturn);
router.delete('/:id', SaleController.remove);

export default router;
