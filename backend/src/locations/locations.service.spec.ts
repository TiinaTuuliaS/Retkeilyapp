import { Test, TestingModule } from '@nestjs/testing';
import { LocationsService } from './locations.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Location } from './location.entity';

describe('LocationsService', () => {
  let service: LocationsService;
  const repository = { find: jest.fn(), query: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LocationsService, { provide: getRepositoryToken(Location), useValue: repository }],
    }).compile();

    service = module.get<LocationsService>(LocationsService);
  });

  it('returns existing location IDs and coordinates when no source table exists', async () => {
    repository.find.mockResolvedValue([{ id: 96, name: 'Suolioja', longitude: 23.85, latitude: 61.43 }]);
    repository.query.mockResolvedValue([{ name: null }]);
    const locations = await service.findAll();
    expect(locations).toEqual([expect.objectContaining({ id: 96, longitude: 23.85, latitude: 61.43, source: null })]);
    expect(repository.find).toHaveBeenCalledTimes(1);
  });
});
