import bcrypt from 'bcryptjs';
import { sign, verify, Secret, SignOptions } from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { PrismaClient } from '@prisma/client';
import { env } from '../../../config/environment';
import logger from '../../../config/logger';
import { CustomError } from '../../../common/middleware/errorHandler';
import { 
  RegisterInput, 
  LoginInput, 
  RefreshTokenInput, 
  ChangePasswordInput,
  JwtPayload,
  AuthResponse 
} from '../types';

const prisma = new PrismaClient();

export class AuthService {
  /**
   * Register a new user
   */
  async register(input: RegisterInput): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [
            { email: input.email },
            { username: input.username },
          ],
        },
      });

      if (existingUser) {
        throw new CustomError('User with this email or username already exists', 409);
      }

      // Hash password
      const passwordHash = await bcrypt.hash(input.password, env.BCRYPT_ROUNDS);

      // Create user
      const user = await prisma.user.create({
        data: {
          email: input.email,
          username: input.username ?? null,
          firstName: input.firstName ?? null,
          lastName: input.lastName ?? null,
          passwordHash,
          dateOfBirth: new Date(input.dateOfBirth),
          country: input.country ?? null,
          phoneNumber: input.phoneNumber ?? null,
          role: 'PLAYER',
          status: 'PENDING',
        },
      });

      // Create wallet for user
      await prisma.wallet.create({
        data: {
          userId: user.id,
          balance: 0.00,
          bonusBalance: 0.00,
          currency: 'USD',
        },
      });

      // Generate tokens
      const tokens = await this.generateTokens(user.id, user.email, user.role);

      // Create session
      await this.createSession(user.id, tokens.refreshToken);

      logger.info('User registered successfully', { userId: user.id, email: user.email });

      return {
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            id: user.id,
            email: user.email,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            status: user.status,
            isEmailVerified: user.isEmailVerified,
            isKycVerified: user.isKycVerified,
          },
          tokens,
        },
      };
    } catch (error) {
      logger.error('Registration failed', { error, input });
      throw error;
    }
  }

  /**
   * Login user
   */
  async login(input: LoginInput): Promise<AuthResponse> {
    try {
      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email: input.email },
      });

      if (!user) {
        throw new CustomError('Invalid email or password', 401);
      }

      // Check if user is blocked
      if (user.isBlocked || user.status === 'BANNED') {
        throw new CustomError('Account is blocked', 403);
      }

      // Verify password
      if (!user.passwordHash || !await bcrypt.compare(input.password, user.passwordHash)) {
        throw new CustomError('Invalid email or password', 401);
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      // Generate tokens
      const tokens = await this.generateTokens(user.id, user.email, user.role);

      // Create session
      await this.createSession(user.id, tokens.refreshToken);

      logger.info('User logged in successfully', { userId: user.id, email: user.email });

      return {
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            status: user.status,
            isEmailVerified: user.isEmailVerified,
            isKycVerified: user.isKycVerified,
          },
          tokens,
        },
      };
    } catch (error) {
      logger.error('Login failed', { error, input });
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(input: RefreshTokenInput): Promise<{ accessToken: string; expiresIn: number }> {
    try {
      // Verify refresh token (throws if invalid)
      verify(input.refreshToken, env.JWT_REFRESH_SECRET as Secret) as JwtPayload;

      // Find session
      const session = await prisma.session.findFirst({
        where: {
          refreshToken: input.refreshToken,
          isActive: true,
          expiresAt: { gt: new Date() },
        },
        include: { user: true },
      });

      if (!session) {
        throw new CustomError('Invalid refresh token', 401);
      }

      // Check if user is still active
      if (session.user.isBlocked || session.user.status === 'BANNED') {
        throw new CustomError('Account is blocked', 403);
      }

      // Generate new access token
      const accessToken = sign(
        { userId: session.userId, email: session.user.email, role: session.user.role },
        env.JWT_SECRET as Secret,
        { expiresIn: env.JWT_EXPIRES_IN as unknown as number } as SignOptions
      );

      const expiresIn = this.getTokenExpiration(env.JWT_EXPIRES_IN);

      logger.info('Token refreshed successfully', { userId: session.userId });

      return { accessToken, expiresIn };
    } catch (error) {
      logger.error('Token refresh failed', { error, input });
      throw error;
    }
  }

  /**
   * Logout user
   */
  async logout(userId: string, refreshToken?: string): Promise<void> {
    try {
      if (refreshToken) {
        // Deactivate specific session
        await prisma.session.updateMany({
          where: {
            userId,
            refreshToken,
            isActive: true,
          },
          data: {
            isActive: false,
          },
        });
      } else {
        // Deactivate all sessions for user
        await prisma.session.updateMany({
          where: {
            userId,
            isActive: true,
          },
          data: {
            isActive: false,
          },
        });
      }

      logger.info('User logged out successfully', { userId });
    } catch (error) {
      logger.error('Logout failed', { error, userId });
      throw error;
    }
  }

  /**
   * Change password
   */
  async changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user || !user.passwordHash) {
        throw new CustomError('User not found', 404);
      }

      // Verify current password
      if (!await bcrypt.compare(input.currentPassword, user.passwordHash)) {
        throw new CustomError('Current password is incorrect', 400);
      }

      // Hash new password
      const newPasswordHash = await bcrypt.hash(input.newPassword, env.BCRYPT_ROUNDS);

      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
      });

      // Deactivate all sessions (force re-login)
      await prisma.session.updateMany({
        where: { userId, isActive: true },
        data: { isActive: false },
      });

      logger.info('Password changed successfully', { userId });
    } catch (error) {
      logger.error('Password change failed', { error, userId });
      throw error;
    }
  }

  /**
   * Generate JWT tokens
   */
  private async generateTokens(userId: string, email: string, role: string) {
    const accessToken = sign(
      { userId, email, role },
      env.JWT_SECRET as Secret,
      { expiresIn: env.JWT_EXPIRES_IN as unknown as number } as SignOptions
    );

    const refreshToken = sign(
      { userId, email, role },
      env.JWT_REFRESH_SECRET as Secret,
      { expiresIn: env.JWT_REFRESH_EXPIRES_IN as unknown as number } as SignOptions
    );

    const expiresIn = this.getTokenExpiration(env.JWT_EXPIRES_IN);

    return {
      accessToken,
      refreshToken,
      expiresIn,
    };
  }

  /**
   * Create user session
   */
  private async createSession(userId: string, refreshToken: string): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    await prisma.session.create({
      data: {
        userId,
        token: uuidv4(),
        refreshToken,
        expiresAt,
        isActive: true,
      },
    });
  }

  /**
   * Get token expiration in seconds
   */
  private getTokenExpiration(expiresIn: string): number {
    const value = parseInt(expiresIn);
    const unit = expiresIn.slice(-1);

    if (Number.isNaN(value)) {
      return 0;
    }

    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 60 * 60;
      case 'd': return value * 60 * 60 * 24;
      default: return value;
    }
  }
}

export const authService = new AuthService();
