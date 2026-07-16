import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { AppError, ErrorCode } from '../types';

const prisma = new PrismaClient();

// Validation schemas
export const createCourtSchema = z.object({
  name: z.string().min(1, '球场名称不能为空').max(50, '球场名称最多50个字符'),
  address: z.string().min(1, '地址不能为空'),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  description: z.string().max(500).optional(),
  facilities: z.string().max(200).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
});

export const listCourtsQuerySchema = z.object({
  sw_lat: z.coerce.number().min(-90).max(90).optional(),
  sw_lng: z.coerce.number().min(-180).max(180).optional(),
  ne_lat: z.coerce.number().min(-90).max(90).optional(),
  ne_lng: z.coerce.number().min(-180).max(180).optional(),
  facilities: z.string().optional(),
});

export async function listCourts(query: {
  sw_lat?: number;
  sw_lng?: number;
  ne_lat?: number;
  ne_lng?: number;
  facilities?: string;
}) {
  const where: Record<string, unknown> = {};

  // Bounds filter (GCJ-02 coordinates)
  if (
    query.sw_lat !== undefined &&
    query.sw_lng !== undefined &&
    query.ne_lat !== undefined &&
    query.ne_lng !== undefined
  ) {
    where.latitude = {
      gte: query.sw_lat,
      lte: query.ne_lat,
    };
    where.longitude = {
      gte: query.sw_lng,
      lte: query.ne_lng,
    };
  }

  // Facilities filter (comma-separated, match any)
  if (query.facilities) {
    const facilityList = query.facilities.split(',').map((f) => f.trim());
    where.OR = facilityList.map((facility) => ({
      facilities: { contains: facility },
    }));
  }

  const courts = await prisma.court.findMany({
    where,
    include: {
      _count: {
        select: {
          reviews: true,
          favorites: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return courts;
}

export async function getCourtById(id: number) {
  const court = await prisma.court.findUnique({
    where: { id },
    include: {
      creator: {
        select: {
          id: true,
          nickname: true,
          avatarUrl: true,
        },
      },
      images: {
        include: {
          uploader: {
            select: {
              id: true,
              nickname: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      },
      _count: {
        select: {
          reviews: true,
          favorites: true,
        },
      },
    },
  });

  if (!court) {
    throw new AppError(ErrorCode.NOT_FOUND, '球场不存在');
  }

  return court;
}

export async function createCourt(
  data: {
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    description?: string;
    facilities?: string;
    imageUrl?: string;
  },
  userId: number,
) {
  const court = await prisma.court.create({
    data: {
      name: data.name,
      address: data.address,
      latitude: data.latitude,
      longitude: data.longitude,
      description: data.description || '',
      facilities: data.facilities || '',
      imageUrl: data.imageUrl || null,
      createdBy: userId,
    },
    include: {
      _count: {
        select: {
          reviews: true,
          favorites: true,
        },
      },
    },
  });

  return court;
}
