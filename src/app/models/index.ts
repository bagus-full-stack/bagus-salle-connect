export type BookingStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'CONFIRMED' | 'REJECTED';

export interface Room {
  id: string;
  name: string;
  capacity: number;
  pricePerDay: number;
  description: string;
  amenities: string[];
  imageUrl: string;
}

export interface Booking {
  id: string;
  roomId: string;
  userId: string;
  startDate: string;
  endDate: string;
  status: BookingStatus;
  totalAmount: number;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'CLIENT' | 'ADMIN';
}
