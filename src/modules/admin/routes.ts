import { Router } from 'express';
import { adminController } from './controllers/adminController';
import { authGuard, adminGuard } from '../../common/guards/authGuard';
import { validateBody, validateQuery } from '../../common/middleware/validation';
import { adjustWalletSchema, listUsersQuerySchema, updateUserSchema, listTransactionsQuerySchema, listSessionsQuerySchema } from './types';

const router = Router();

// Protect all admin routes: authenticate first, then enforce admin role
router.use(authGuard, adminGuard);

// Dashboard metrics
router.get('/metrics', adminController.getMetrics);

// User management
router.get('/users', validateQuery(listUsersQuerySchema), adminController.listUsers);
router.patch('/users/:userId', validateBody(updateUserSchema), adminController.updateUser);

// Wallet adjustments
router.post('/wallet/adjust', validateBody(adjustWalletSchema), adminController.adjustWallet);

// Transactions listing
router.get('/transactions', validateQuery(listTransactionsQuerySchema), adminController.listTransactions);

// Sessions admin
router.get('/sessions', validateQuery(listSessionsQuerySchema), adminController.listSessions);
router.delete('/sessions/:sessionId', adminController.revokeSession);

export default router;


