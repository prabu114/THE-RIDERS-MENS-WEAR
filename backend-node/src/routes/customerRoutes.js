import { Router } from 'express';
import { CustomerController } from '../controllers/customerController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/', CustomerController.getAll);
router.get('/phone/:phone', CustomerController.getByPhone);
router.get('/:id', CustomerController.getById);
router.post('/', CustomerController.create);
router.put('/:id', CustomerController.update);
router.delete('/:id', CustomerController.remove);

export default router;
