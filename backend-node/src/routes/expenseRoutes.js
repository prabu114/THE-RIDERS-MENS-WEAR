import { Router } from 'express';
import { ExpenseController } from '../controllers/expenseController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/', ExpenseController.getAll);
router.post('/', ExpenseController.create);
router.put('/:id', ExpenseController.update);
router.delete('/:id', ExpenseController.remove);

export default router;
