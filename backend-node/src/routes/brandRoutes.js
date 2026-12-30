import { Router } from 'express';
import { BrandController } from '../controllers/brandController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/', BrandController.getAll);
router.post('/', BrandController.create);
router.put('/:id', BrandController.update);
router.delete('/:id', BrandController.remove);

export default router;
