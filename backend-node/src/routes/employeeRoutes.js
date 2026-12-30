import { Router } from 'express';
import { EmployeeController } from '../controllers/employeeController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authenticate);

router.get('/', EmployeeController.getAll);
router.post('/', EmployeeController.create);
router.put('/:id', EmployeeController.update);
router.delete('/:id', EmployeeController.remove);
router.get('/attendance', EmployeeController.getAttendance);
router.post('/attendance', EmployeeController.markAttendance);

export default router;
