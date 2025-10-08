import { z } from 'zod';

export const updateProfileSchema = z.object({
  firstName: z.string().max(50).optional(),
  lastName: z.string().max(50).optional(),
  username: z.string().min(3).max(20).optional(),
  phoneNumber: z.string().max(30).optional(),
  country: z.string().max(3).optional(),
  city: z.string().max(100).optional(),
  address: z.string().max(200).optional(),
  postalCode: z.string().max(20).optional(),
  language: z.string().max(10).optional(),
  timezone: z.string().max(50).optional(),
  currency: z.string().max(3).optional(),
  notifications: z.any().optional(),
});

export const submitKycSchema = z.object({
  documents: z.array(
    z.object({
      type: z.string().min(1),
      number: z.string().min(1),
      issuedAt: z.string().optional(),
      expiresAt: z.string().optional(),
      attachments: z.array(z.string()).optional(),
    })
  ).min(1),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type SubmitKycInput = z.infer<typeof submitKycSchema>;
