import {
  ConflictException,
  Controller,
  Get,
  INestApplication,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

@Controller('exceptions-test')
class ExceptionsTestController {
  @Get('expected')
  expected() {
    throw new ConflictException('Tickets sold out', {
      errorCode: 'TICKETS_SOLD_OUT',
    });
  }

  @Get('unexpected')
  unexpected() {
    throw new Error('connection failed: password=secret');
  }
}

describe('AllExceptionsFilter (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [ExceptionsTestController],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useLogger(false);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('keeps the status, message and errorCode of an expected error', async () => {
    const response = await request(app.getHttpServer())
      .get('/exceptions-test/expected')
      .expect(409);

    expect(response.body).toMatchObject({
      statusCode: 409,
      errorCode: 'TICKETS_SOLD_OUT',
      message: 'Tickets sold out',
      path: '/exceptions-test/expected',
    });
  });

  it('hides the details of an unexpected error', async () => {
    const response = await request(app.getHttpServer())
      .get('/exceptions-test/unexpected')
      .expect(500);

    expect(response.body).toMatchObject({
      errorCode: 'INTERNAL_SERVER_ERROR',
      message: 'Internal Server Error',
    });
    expect(response.text).not.toContain('secret');
  });

  it('formats unknown routes the same way', async () => {
    const response = await request(app.getHttpServer())
      .get('/no-such-route')
      .expect(404);

    expect(response.body).toMatchObject({ errorCode: 'NOT_FOUND' });
  });
});
