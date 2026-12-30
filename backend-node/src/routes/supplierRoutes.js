import { Router } from 'express';
import { SupplierController } from '../controllers/supplierController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/', SupplierController.getAll);
router.post('/', SupplierController.create);
router.put('/:id', SupplierController.update);
router.delete('/:id', SupplierController.remove);

export default router;
