
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { DestinationsService } from './destinations.service';

describe('DestinationsService.searchFlights', () => {
  const DAY = 86_400_000;

  function setup() {
    const prisma = {
      destination: {
        findUnique: jest.fn().mockResolvedValue({ id: 1 }),
        findFirst: jest.fn().mockResolvedValue({ id: 8 }),
      },
      flight: { findMany: jest.fn().mockResolvedValue([]) },
    };
    const service = new DestinationsService(prisma as unknown as PrismaService, {} as ConfigService);
    const range = () => prisma.flight.findMany.mock.calls[0][0].where.departureDate as { gte: Date; lt: Date };
    return { service, range };
  }

  // Fecha lejana para que el filtro no la recorte por el día de hoy.
  const requested = '2099-06-15';
  const requestedMs = Date.parse(`${requested}T00:00:00Z`);

  it('busca exactamente el día solicitado (desde 00:00:00 hasta antes de 00:00:00 del día siguiente)', async () => {
    const { service, range } = setup();
    await service.searchFlights('LIM', 1, requested, 1);
    expect(range().gte.getTime()).toBe(requestedMs);
    expect(range().lt.getTime()).toBe(requestedMs + DAY);
  });
});
