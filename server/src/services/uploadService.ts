import { PrismaClient } from '@prisma/client';
import { AppError, ErrorCode } from '../types';
import config from '../config';

const prisma = new PrismaClient();

export async function uploadCourtImage(
  courtId: number,
  userId: number,
  file: Express.Multer.File,
) {
  // Verify court exists
  const court = await prisma.court.findUnique({ where: { id: courtId } });
  if (!court) {
    throw new AppError(ErrorCode.NOT_FOUND, '球场不存在');
  }

  // Check image count limit (max 5 per court)
  const imageCount = await prisma.courtImage.count({ where: { courtId } });
  if (imageCount >= config.maxImagesPerCourt) {
    throw new AppError(
      ErrorCode.VALIDATION_ERROR,
      `每个球场最多上传 ${config.maxImagesPerCourt} 张图片`,
    );
  }

  // Build the URL relative to the uploads directory
  const url = `/uploads/${file.filename}`;

  const courtImage = await prisma.courtImage.create({
    data: {
      courtId,
      url,
      uploadedBy: userId,
    },
  });

  return courtImage;
}
