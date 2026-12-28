import {
  Controller,
  Get,
  INestApplication,
  NotFoundException,
  Post,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

@Controller('logging-test')
class LoggingTestController {
  @Post()
  create() {
    return { ok: true };
  }

  @Get('missing')
  missing() {
    throw new NotFoundException();
  }
}

describe('LoggingInterceptor (e2e)', () => {
  let app: INestApplication<App>;
  const lines: string[] = [];

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [LoggingTestController],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useLogger({
      log: (message: string) => lines.push(message),
      warn: () => undefined,
      error: () => undefined,
    });
    await app.init();
  });

  beforeEach(() => {
    lines.length = 0;
  });

  afterAll(async () => {
    await app.close();
  });

  it('logs a successful request without its query string', async () => {
    await request(app.getHttpServer())
      .post('/logging-test?token=secret')
      .expect(201);

    expect(lines).toEqual([
      expect.stringMatching(
        /^POST \/logging-test 201 \d+ms \(LoggingTestController\.create\)$/,
      ),
    ]);
  });

  it('logs the real status of a failed request', async () => {
    await request(app.getHttpServer()).get('/logging-test/missing').expect(404);

    expect(lines).toEqual([
      expect.stringMatching(/^GET \/logging-test\/missing 404 \d+ms/),
    ]);
  });
});
