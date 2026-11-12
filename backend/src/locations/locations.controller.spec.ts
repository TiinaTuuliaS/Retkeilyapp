import { Test, TestingModule } from '@nestjs/testing';
import { LocationsController } from './locations.controller';
import { LocationsService } from './locations.service';
import { WaterObservationsService } from './water-observations.service';
import { UsageObservationsService } from './usage-observations.service';

describe('LocationsController', () => {
  let controller: LocationsController;
  const locations = { findAll: jest.fn(), osmExport: jest.fn() };
  const water = { find: jest.fn(), create: jest.fn() };
  const usage = { find: jest.fn(), create: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LocationsController],
      providers: [
        { provide: LocationsService, useValue: locations },
        { provide: WaterObservationsService, useValue: water },
        { provide: UsageObservationsService, useValue: usage },
      ],
    }).compile();

    controller = module.get<LocationsController>(LocationsController);
  });

  it('returns the location list from the service', async () => {
    locations.findAll.mockResolvedValue([{ id: 96 }]);
    await expect(controller.getAll()).resolves.toEqual([{ id: 96 }]);
  });
  it('passes the authenticated account to both observation services', () => {
    const body = { comment: 'Test' };
    const req = { account: { id: 7 } };
    controller.addWater(96, body, req);
    controller.addUsage(97, body, req);
    expect(water.create).toHaveBeenCalledWith(96, body, 7);
    expect(usage.create).toHaveBeenCalledWith(97, body, 7);
  });
});
