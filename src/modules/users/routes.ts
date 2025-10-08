import { Router } from 'express';
import { usersController } from './controllers/usersController';

const router = Router();

// GET profile
router.get('/profile', usersController.getProfile);

// PUT update profile
router.put('/profile', usersController.updateProfile);

// POST submit KYC
router.post('/kyc', usersController.submitKyc);

export default router;
