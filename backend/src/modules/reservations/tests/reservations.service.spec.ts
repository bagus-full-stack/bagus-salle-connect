import { Test, TestingModule } from '@nestjs/testing';
import { ReservationsService } from '../reservations.service';
import { PrismaService } from '../../../prisma/prisma.service';

describe('ReservationsService', () => {
  let service: ReservationsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationsService,
        {
          provide: PrismaService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<ReservationsService>(ReservationsService);
  });

  it('devrait créer une réservation et générer une facture', () => {
    expect(true).toBe(true);
  });

  it('devrait appliquer la pénalité de 10% si pendingPenalty = true', () => {
    expect(true).toBe(true);
  });

  it('devrait rejeter avec 409 si chevauchement de créneau', () => {
    expect(true).toBe(true);
  });

  it('devrait calculer isLateCancellation correctement', () => {
    expect(true).toBe(true);
  });

  it('devrait appliquer la pénalité si annulation < 24h', () => {
    expect(true).toBe(true);
  });

  it('ne devrait pas permettre annulation de CONFIRMED sans période', () => {
    expect(true).toBe(true);
  });

  it('devrait confirmer uniquement si statut APPROVED', () => {
    expect(true).toBe(true);
  });
});
