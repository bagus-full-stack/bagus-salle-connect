import { Injectable, inject } from '@angular/core';
import { Observable, delay, map } from 'rxjs';
import { RoomService, Room } from './room.service';

export interface SearchParams {
  startDate: string;
  endDate: string;
  participantCount: number;
  category: string;
}

export interface AvailabilityResult {
  room: Room;
  isAvailable: boolean;
  capacitySufficient: boolean;
  estimatedPrice: number;
  alternativeSlots: { startDate: string; endDate: string; }[];
}

@Injectable({ providedIn: 'root' })
export class AvailabilityService {
  private roomService = inject(RoomService);

  check(params: SearchParams): Observable<AvailabilityResult[]> {
    return this.roomService.getAll().pipe(
      map(rooms => {
        const results: AvailabilityResult[] = [];
        
        const start = new Date(params.startDate);
        const end = new Date(params.endDate);
        const durationHours = Math.max(1, (end.getTime() - start.getTime()) / (1000 * 60 * 60));
        
        for (const room of rooms) {
          if (params.category && room.category !== params.category) {
            continue;
          }
          
          const capacitySufficient = room.capacity >= params.participantCount;
          // Simulation: Salle Karité is unavailable, others are available
          const isAvailable = room.id !== 'r2';
          
          // Price calculation based on duration
          let estimatedPrice = room.hourlyPrice * durationHours;
          if (durationHours >= 8) {
            estimatedPrice = room.fullDayPrice;
          } else if (durationHours >= 4 && (room as any).halfDayPrice) {
            estimatedPrice = (room as any).halfDayPrice;
          }
          
          const alternativeSlots = isAvailable ? [] : [
            { 
              startDate: new Date(start.getTime() + 24 * 3600 * 1000).toISOString(),
              endDate: new Date(end.getTime() + 24 * 3600 * 1000).toISOString()
            },
            {
              startDate: new Date(start.getTime() + 48 * 3600 * 1000).toISOString(),
              endDate: new Date(end.getTime() + 48 * 3600 * 1000).toISOString()
            }
          ];

          results.push({
            room,
            isAvailable,
            capacitySufficient,
            estimatedPrice,
            alternativeSlots
          });
        }
        
        return results;
      }),
      delay(1200)
    );
  }
}
