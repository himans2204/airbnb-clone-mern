import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  getHostBookings,
  cancelBooking,
} from '../controllers/bookingController.js';
import { protect, restrictTo } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, createBooking);
router.get('/mine', protect, getMyBookings);
router.get('/host', protect, restrictTo('host'), getHostBookings);
router.patch('/:id/cancel', protect, cancelBooking);

export default router;
