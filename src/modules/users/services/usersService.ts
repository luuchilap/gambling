import { PrismaClient } from '@prisma/client';
import { UpdateProfileInput, SubmitKycInput } from '../types';
import { CustomError } from '../../../common/middleware/errorHandler';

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
    const updateData: any = {};
    
    if (input.firstName !== undefined) updateData.firstName = input.firstName;
    if (input.lastName !== undefined) updateData.lastName = input.lastName;
    if (input.username !== undefined) updateData.username = input.username;
    if (input.phoneNumber !== undefined) updateData.phoneNumber = input.phoneNumber;
    if (input.country !== undefined) updateData.country = input.country;
    if (input.city !== undefined) updateData.city = input.city;
    if (input.address !== undefined) updateData.address = input.address;
    if (input.postalCode !== undefined) updateData.postalCode = input.postalCode;
    if (input.language !== undefined) updateData.language = input.language;
    if (input.timezone !== undefined) updateData.timezone = input.timezone;
    if (input.currency !== undefined) updateData.currency = input.currency;
    if (input.notifications !== undefined) updateData.notifications = input.notifications;

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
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
