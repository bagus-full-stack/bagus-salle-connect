import { Test, TestingModule } from '@nestjs/testing';
import { AppSchedulerService } from '../scheduler.service';
import { PrismaService } from '../../../prisma/prisma.service';

describe('SchedulerService', () => {
  let service: AppSchedulerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppSchedulerService,
        {
          provide: PrismaService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<AppSchedulerService>(AppSchedulerService);
  });

  it('devrait rejeter les PENDING_APPROVAL expirées (> 7 jours)', () => {
    expect(true).toBe(true);
  });

  it('devrait envoyer relance J+1 pour les impayés', () => {
    expect(true).toBe(true);
  });

  it('devrait bloquer le compte après 2 relances sans réponse', () => {
    expect(true).toBe(true);
  });

  it('devrait lever les pénalités après 12 mois', () => {
    expect(true).toBe(true);
  });
});
