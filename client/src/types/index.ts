/** User profile */
export interface User {
  id: number;
  email: string;
  nickname: string;
  avatarUrl: string | null;
  createdAt: string;
  courtsCount?: number;
  reviewsCount?: number;
  favoritesCount?: number;
}

/** Court (list item, includes counts) */
export interface CourtListItem {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  description: string;
  facilities: string;
  imageUrl: string | null;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  _count: {
    reviews: number;
    favorites: number;
  };
}

/** Court detail (includes creator, images) */
export interface CourtDetail {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  description: string;
  facilities: string;
  imageUrl: string | null;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  creator: {
    id: number;
    nickname: string;
    avatarUrl: string | null;
  };
  images: CourtImage[];
  _count: {
    reviews: number;
    favorites: number;
  };
}

/** Court image */
export interface CourtImage {
  id: number;
  courtId: number;
  url: string;
  uploadedBy: number;
  createdAt: string;
  uploader: {
    id: number;
    nickname: string;
  };
}

/** Review */
export interface Review {
  id: number;
  courtId: number;
  userId: number;
  rating: number;
  content: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: number;
    nickname: string;
    avatarUrl: string | null;
  };
}

/** Favorite */
export interface Favorite {
  id: number;
  userId: number;
  courtId: number;
  createdAt: string;
  court: CourtListItem;
}

/** API response wrapper */
export interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

/** Login response */
export interface LoginData {
  user: User;
  token: string;
}

/** Map bounds for court queries */
export interface MapBounds {
  sw_lat: number;
  sw_lng: number;
  ne_lat: number;
  ne_lng: number;
}

/** Court form data */
export interface CourtFormData {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  description: string;
  facilities: string;
  imageUrl: string;
}
