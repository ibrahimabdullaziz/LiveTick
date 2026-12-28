import { Body, Controller, INestApplication, Post } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Type } from 'class-transformer';
import { IsDate, IsInt, IsString, Min } from 'class-validator';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

class SampleDto {
  @IsString()
  name: string;

  @IsInt()
  @Min(1)
  quantity: number;

  @Type(() => Date)
  @IsDate()
  startsAt: Date;
}

@Controller('validation-test')
class ValidationTestController {
  @Post()
  create(@Body() dto: SampleDto) {
    return {
      isDto: dto instanceof SampleDto,
      isDate: dto.startsAt instanceof Date,
    };
  }
}

describe('Global ValidationPipe (e2e)', () => {
  let app: INestApplication<App>;
  const valid = {
    name: 'VIP',
    quantity: 2,
    startsAt: '2027-01-01T20:00:00Z',
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [ValidationTestController],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('transforms a valid body into a DTO instance', () => {
    return request(app.getHttpServer())
      .post('/validation-test')
      .send(valid)
      .expect(201)
      .expect({ isDto: true, isDate: true });
  });

  it('rejects an invalid value', () => {
    return request(app.getHttpServer())
      .post('/validation-test')
      .send({ ...valid, quantity: 0 })
      .expect(400);
  });

  it('rejects an unknown property', () => {
    return request(app.getHttpServer())
      .post('/validation-test')
      .send({ ...valid, role: 'ADMIN' })
      .expect(400);
  });
});
