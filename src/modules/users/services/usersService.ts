import { PrismaClient } from '@prisma/client';
import { UpdateProfileInput, SubmitKycInput } from '../types';
import { CustomError } from '@/common/middleware/errorHandler';

const prisma = new PrismaClient();

export class UsersService {
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        dateOfBirth: true,
        country: true,
        city: true,
        address: true,
        postalCode: true,
        language: true,
        timezone: true,
        currency: true,
        isEmailVerified: true,
        isKycVerified: true,
        kycStatus: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) throw new CustomError('User not found', 404);

    return user;
  }

  async updateProfile(userId: string, input: UpdateProfileInput) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        firstName: input.firstName ?? undefined,
        lastName: input.lastName ?? undefined,
        username: input.username ?? undefined,
        phoneNumber: input.phoneNumber ?? undefined,
        country: input.country ?? undefined,
        city: input.city ?? undefined,
        address: input.address ?? undefined,
        postalCode: input.postalCode ?? undefined,
        language: input.language ?? undefined,
        timezone: input.timezone ?? undefined,
        currency: input.currency ?? undefined,
        notifications: input.notifications ?? undefined,
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        country: true,
        city: true,
        address: true,
        postalCode: true,
        language: true,
        timezone: true,
        currency: true,
        isEmailVerified: true,
        isKycVerified: true,
        kycStatus: true,
        updatedAt: true,
      },
    });

    return user;
  }

  async submitKyc(userId: string, input: SubmitKycInput) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        kycStatus: 'IN_PROGRESS',
        kycDocuments: input.documents,
      },
      select: { id: true, kycStatus: true, isKycVerified: true, kycDocuments: true },
    });

    return user;
  }
}

export const usersService = new UsersService();
