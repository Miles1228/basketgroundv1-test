import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { AppError, ErrorCode } from '../types';

const prisma = new PrismaClient();

// Validation schemas
export const createReviewSchema = z.object({
  rating: z.number().int().min(1, '评分最少1星').max(5, '评分最多5星'),
  content: z.string().min(1, '评论内容不能为空').max(500, '评论最多500个字符'),
});

export async function listReviews(courtId: number) {
  const reviews = await prisma.review.findMany({
    where: { courtId },
    include: {
      user: {
        select: {
          id: true,
          nickname: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return reviews;
}

export async function createReview(
  courtId: number,
  userId: number,
  data: { rating: number; content: string },
) {
  // Verify court exists
  const court = await prisma.court.findUnique({ where: { id: courtId } });
  if (!court) {
    throw new AppError(ErrorCode.NOT_FOUND, '球场不存在');
  }

  const review = await prisma.review.create({
    data: {
      courtId,
      userId,
      rating: data.rating,
      content: data.content,
    },
    include: {
      user: {
        select: {
          id: true,
          nickname: true,
          avatarUrl: true,
        },
      },
    },
  });

  return review;
}
