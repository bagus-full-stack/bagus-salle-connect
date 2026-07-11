import { Injectable, signal, computed } from '@angular/core';
import { Room, Booking, User, BookingStatus } from '../models';

@Injectable({
  providedIn: 'root'
})
export class SallesService {
  // Mock Data
  private initialRooms: Room[] = [
    {
      id: 'r1',
      name: 'Salle Baobab',
      capacity: 50,
      pricePerDay: 150000,
      description: 'Salle spacieuse et lumineuse, idéale pour les grandes conférences et séminaires.',
      amenities: ['Projecteur 4K', 'Climatisation', 'Wifi Haut Débit', 'Tableau interactif'],
      imageUrl: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&q=80&w=800'
    },
    {
      id: 'r2',
      name: 'Salle Karité',
      capacity: 20,
      pricePerDay: 75000,
      description: 'Salle de réunion intime, parfaite pour les sessions de travail en équipe.',
      amenities: ['Écran TV', 'Climatisation', 'Wifi'],
      imageUrl: 'https://images.unsplash.com/photo-1577412647305-991150c7d163?auto=format&fit=crop&q=80&w=800'
    },
    {
      id: 'r3',
      name: 'Auditorium UEMOA',
      capacity: 200,
      pricePerDay: 500000,
      description: 'Auditorium de prestige avec équipement audiovisuel complet.',
      amenities: ['Sonorisation complète', 'Cabines de traduction', 'Sièges VIP', 'Wifi Haut Débit'],
      imageUrl: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&q=80&w=800'
    }
  ];

  private initialBookings: Booking[] = [
    {
      id: 'b1',
      roomId: 'r1',
      userId: 'u1',
      startDate: '2026-08-10',
      endDate: '2026-08-12',
      status: 'CONFIRMED',
      totalAmount: 450000,
      createdAt: '2026-07-01T10:00:00Z'
    },
    {
      id: 'b2',
      roomId: 'r2',
      userId: 'u1',
      startDate: '2026-08-15',
      endDate: '2026-08-15',
      status: 'PENDING_APPROVAL',
      totalAmount: 75000,
      createdAt: '2026-07-05T14:30:00Z'
    }
  ];

  // État de l'application (Signals)
  rooms = signal<Room[]>(this.initialRooms);
  bookings = signal<Booking[]>(this.initialBookings);
  currentUser = signal<User>({ id: 'u1', name: 'Jean Dupont', email: 'jean.dupont@example.com', role: 'CLIENT' });

  // État de chargement
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  // Computed
  clientBookings = computed(() => {
    const userId = this.currentUser().id;
    return this.bookings().filter(b => b.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  });

  adminPendingBookings = computed(() => {
    return this.bookings().filter(b => b.status === 'PENDING_APPROVAL').sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  });

  // Méthodes
  getRoomById(id: string): Room | undefined {
    return this.rooms().find(r => r.id === id);
  }

  createBooking(roomId: string, startDate: string, endDate: string) {
    this.isLoading.set(true);
    // Simulation d'un appel réseau
    setTimeout(() => {
      try {
        const room = this.getRoomById(roomId);
        if (!room) throw new Error("Salle introuvable");

        const start = new Date(startDate);
        const end = new Date(endDate);
        const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
        const totalAmount = room.pricePerDay * days;

        const newBooking: Booking = {
          id: 'b' + Math.random().toString(36).substring(2, 9),
          roomId,
          userId: this.currentUser().id,
          startDate,
          endDate,
          status: 'PENDING_APPROVAL',
          totalAmount,
          createdAt: new Date().toISOString()
        };

        this.bookings.update(prev => [...prev, newBooking]);
        this.isLoading.set(false);
      } catch (err: any) {
        this.error.set(err.message || 'Erreur lors de la réservation');
        this.isLoading.set(false);
      }
    }, 1000);
  }

  updateBookingStatus(bookingId: string, status: BookingStatus) {
    this.bookings.update(prev => 
      prev.map(b => b.id === bookingId ? { ...b, status } : b)
    );
  }

  setUserRole(role: 'CLIENT' | 'ADMIN') {
    this.currentUser.update(user => ({ ...user, role }));
  }
}
