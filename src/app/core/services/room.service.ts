import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

export interface Equipment {
  id: string;
  name: string;
  iconName: string;
}

export interface RoomImage {
  id: string;
  url: string;
  isPrimary: boolean;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  category: string;
  hourlyPrice: number;
  fullDayPrice: number;
  contactPhone: string;
  description: string;
  primaryImageUrl: string;
  equipment: Equipment[];
  isAvailable: boolean;
}

export interface RoomDetail {
  id: string;
  name: string;
  description: string;
  category: string;
  capacity: number;
  hourlyPrice: number;
  halfDayPrice: number;
  fullDayPrice: number;
  contactPhone: string;
  images: RoomImage[];
  equipment: Equipment[];
  isAvailable: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class RoomService {
  private mockRoomsDetail: RoomDetail[] = [
    {
      id: 'r1',
      name: 'Salle Baobab',
      capacity: 50,
      category: 'Conférence',
      hourlyPrice: 25000,
      halfDayPrice: 80000,
      fullDayPrice: 150000,
      contactPhone: '+226 25 10 20 30',
      description: 'Salle spacieuse et lumineuse, idéale pour les grandes conférences et séminaires. Équipée des dernières technologies de présentation et d\'une excellente acoustique pour garantir le succès de vos événements.',
      images: [
        { id: 'i1', url: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&q=80&w=800', isPrimary: true },
        { id: 'i2', url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32d7?auto=format&fit=crop&q=80&w=800', isPrimary: false },
        { id: 'i3', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800', isPrimary: false },
        { id: 'i4', url: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&q=80&w=800', isPrimary: false }
      ],
      equipment: [
        { id: 'e1', name: 'Wifi Haut Débit', iconName: 'wifi' },
        { id: 'e2', name: 'Projecteur 4K', iconName: 'videocam' },
        { id: 'e3', name: 'Climatisation', iconName: 'ac_unit' },
        { id: 'e4', name: 'Tableau interactif', iconName: 'edit' }
      ],
      isAvailable: true
    },
    {
      id: 'r2',
      name: 'Salle Karité',
      capacity: 15,
      category: 'Réunion',
      hourlyPrice: 10000,
      halfDayPrice: 35000,
      fullDayPrice: 60000,
      contactPhone: '+226 25 10 20 31',
      description: 'Salle de réunion intime, parfaite pour les sessions de travail en équipe. Dispose d\'un grand écran pour les présentations et d\'une vue dégagée.',
      images: [
        { id: 'i1', url: 'https://images.unsplash.com/photo-1577412647305-991150c7d163?auto=format&fit=crop&q=80&w=800', isPrimary: true },
        { id: 'i2', url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32d7?auto=format&fit=crop&q=80&w=800', isPrimary: false }
      ],
      equipment: [
        { id: 'e1', name: 'Wifi', iconName: 'wifi' },
        { id: 'e5', name: 'Écran TV', iconName: 'tv' },
        { id: 'e3', name: 'Climatisation', iconName: 'ac_unit' }
      ],
      isAvailable: true
    },
    {
      id: 'r3',
      name: 'Auditorium UEMOA',
      capacity: 200,
      category: 'Auditorium',
      hourlyPrice: 85000,
      halfDayPrice: 300000,
      fullDayPrice: 500000,
      contactPhone: '+226 25 10 20 32',
      description: 'Auditorium de prestige avec équipement audiovisuel complet et cabines de traduction. Parfait pour les congrès internationaux et les assemblées générales.',
      images: [
        { id: 'i1', url: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&q=80&w=800', isPrimary: true },
        { id: 'i2', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=800', isPrimary: false },
        { id: 'i3', url: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&q=80&w=800', isPrimary: false },
        { id: 'i4', url: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&q=80&w=800', isPrimary: false },
        { id: 'i5', url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32d7?auto=format&fit=crop&q=80&w=800', isPrimary: false }
      ],
      equipment: [
        { id: 'e1', name: 'Wifi Haut Débit', iconName: 'wifi' },
        { id: 'e6', name: 'Sonorisation', iconName: 'speaker' },
        { id: 'e7', name: 'Cabine traduction', iconName: 'translate' },
        { id: 'e8', name: 'Sièges VIP', iconName: 'event_seat' },
        { id: 'e3', name: 'Climatisation', iconName: 'ac_unit' }
      ],
      isAvailable: true
    }
  ];

  getById(id: string): Observable<RoomDetail> {
    const room = this.mockRoomsDetail.find(r => r.id === id);
    if (!room) {
      throw new Error('Room not found');
    }
    return of(room).pipe(delay(800));
  }

  getAll(): Observable<Room[]> {
    const mockRooms: Room[] = [
      {
        id: 'r1',
        name: 'Salle Baobab',
        capacity: 50,
        category: 'Conférence',
        hourlyPrice: 25000,
        fullDayPrice: 150000,
        contactPhone: '+226 25 10 20 30',
        description: 'Salle spacieuse et lumineuse, idéale pour les grandes conférences et séminaires.',
        primaryImageUrl: 'https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&q=80&w=800',
        equipment: [
          { id: 'e1', name: 'Wifi Haut Débit', iconName: 'wifi' },
          { id: 'e2', name: 'Projecteur 4K', iconName: 'videocam' },
          { id: 'e3', name: 'Climatisation', iconName: 'ac_unit' },
          { id: 'e4', name: 'Tableau interactif', iconName: 'edit' }
        ],
        isAvailable: true
      },
      {
        id: 'r2',
        name: 'Salle Karité',
        capacity: 15,
        category: 'Réunion',
        hourlyPrice: 10000,
        fullDayPrice: 60000,
        contactPhone: '+226 25 10 20 31',
        description: 'Salle de réunion intime, parfaite pour les sessions de travail en équipe.',
        primaryImageUrl: 'https://images.unsplash.com/photo-1577412647305-991150c7d163?auto=format&fit=crop&q=80&w=800',
        equipment: [
          { id: 'e1', name: 'Wifi', iconName: 'wifi' },
          { id: 'e5', name: 'Écran TV', iconName: 'tv' },
          { id: 'e3', name: 'Climatisation', iconName: 'ac_unit' }
        ],
        isAvailable: true
      },
      {
        id: 'r3',
        name: 'Auditorium UEMOA',
        capacity: 200,
        category: 'Auditorium',
        hourlyPrice: 85000,
        fullDayPrice: 500000,
        contactPhone: '+226 25 10 20 32',
        description: 'Auditorium de prestige avec équipement audiovisuel complet et cabines de traduction.',
        primaryImageUrl: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?auto=format&fit=crop&q=80&w=800',
        equipment: [
          { id: 'e1', name: 'Wifi Haut Débit', iconName: 'wifi' },
          { id: 'e6', name: 'Sonorisation', iconName: 'speaker' },
          { id: 'e7', name: 'Cabine traduction', iconName: 'translate' },
          { id: 'e8', name: 'Sièges VIP', iconName: 'event_seat' },
          { id: 'e3', name: 'Climatisation', iconName: 'ac_unit' }
        ],
        isAvailable: true
      }
    ];
    return of(mockRooms).pipe(delay(1500));
  }

  getAdminRooms(): Observable<RoomDetail[]> {
    return of(this.mockRoomsDetail).pipe(delay(500));
  }

  getAllEquipment(): Observable<Equipment[]> {
    return of([
      { id: 'e1', name: 'Wifi Haut Débit', iconName: 'wifi' },
      { id: 'e2', name: 'Projecteur 4K', iconName: 'videocam' },
      { id: 'e3', name: 'Climatisation', iconName: 'ac_unit' },
      { id: 'e4', name: 'Tableau interactif', iconName: 'edit' },
      { id: 'e5', name: 'Écran TV', iconName: 'tv' },
      { id: 'e6', name: 'Sonorisation', iconName: 'speaker' },
      { id: 'e7', name: 'Cabine traduction', iconName: 'translate' },
      { id: 'e8', name: 'Sièges VIP', iconName: 'event_seat' }
    ]).pipe(delay(500));
  }

  createRoom(data: any): Observable<RoomDetail> {
    return of({ id: 'room_new', ...data, images: [], equipment: [], isAvailable: true } as RoomDetail).pipe(delay(500));
  }

  updateRoom(id: string, data: any): Observable<RoomDetail> {
    return of({ id, ...data, images: [], equipment: [], isAvailable: true } as RoomDetail).pipe(delay(500));
  }

  deactivate(id: string): Observable<{success: boolean}> {
    return of({ success: true }).pipe(delay(500));
  }

  activate(id: string): Observable<{success: boolean}> {
    return of({ success: true }).pipe(delay(500));
  }

  addEquipment(data: any): Observable<Equipment> {
    return of({ id: 'e_new', ...data } as Equipment).pipe(delay(500));
  }
}
