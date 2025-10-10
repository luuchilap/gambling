import { Router } from 'express';
import { usersController } from './controllers/usersController';

const router = Router();

/**
 * @swagger
 * /api/v1/users/profile:
 *   get:
 *     summary: Get user profile
 *     description: Retrieve the authenticated user's profile information
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Profile retrieved successfully
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/profile', usersController.getProfile);

/**
 * @swagger
 * /api/v1/users/profile:
 *   put:
 *     summary: Update user profile
 *     description: Update the authenticated user's profile information
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *                 example: John
 *               lastName:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *                 example: Doe
 *               username:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 20
 *                 example: johndoe123
 *               phoneNumber:
 *                 type: string
 *                 example: '+1234567890'
 *               country:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 3
 *                 example: US
 *               city:
 *                 type: string
 *                 maxLength: 100
 *                 example: New York
 *               address:
 *                 type: string
 *                 maxLength: 200
 *                 example: 123 Main St
 *               postalCode:
 *                 type: string
 *                 maxLength: 20
 *                 example: 10001
 *               language:
 *                 type: string
 *                 maxLength: 10
 *                 example: en
 *               timezone:
 *                 type: string
 *                 maxLength: 50
 *                 example: America/New_York
 *               currency:
 *                 type: string
 *                 maxLength: 3
 *                 example: USD
 *               notifications:
 *                 type: object
 *                 example: { email: true, sms: false }
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Profile updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/profile', usersController.updateProfile);

/**
 * @swagger
 * /api/v1/users/kyc:
 *   post:
 *     summary: Submit KYC documents
 *     description: Submit Know Your Customer documents for verification
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - documents
 *             properties:
 *               documents:
 *                 type: array
 *                 minItems: 1
 *                 items:
 *                   type: object
 *                   required:
 *                     - type
 *                     - number
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [PASSPORT, DRIVER_LICENSE, ID_CARD, UTILITY_BILL]
 *                       example: PASSPORT
 *                     number:
 *                       type: string
 *                       example: A12345678
 *                     issuedAt:
 *                       type: string
 *                       format: date
 *                       example: '2020-01-01'
 *                     expiresAt:
 *                       type: string
 *                       format: date
 *                       example: '2030-01-01'
 *                     attachments:
 *                       type: array
 *                       items:
 *                         type: string
 *                       example: ['doc1.pdf', 'doc2.jpg']
 *     responses:
 *       200:
 *         description: KYC submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: KYC submitted successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                       example: 123e4567-e89b-12d3-a456-426614174000
 *                     kycStatus:
 *                       type: string
 *                       enum: [PENDING, IN_PROGRESS, APPROVED, REJECTED]
 *                       example: IN_PROGRESS
 *                     isKycVerified:
 *                       type: boolean
 *                       example: false
 *                     kycDocuments:
 *                       type: array
 *                       items:
 *                         type: object
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/kyc', usersController.submitKyc);

export default router;
