const request = require('supertest');
const createApp = require('../src/app');

const app = createApp();

describe('GET /health', () => {
  it('returns 200 and status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('GET /', () => {
  it('returns the API welcome message', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe('CI/CD Pipeline Demo API');
  });
});

describe('POST /api/add', () => {
  it('adds two numbers correctly', async () => {
    const res = await request(app).post('/api/add').send({ a: 2, b: 3 });
    expect(res.statusCode).toBe(200);
    expect(res.body.result).toBe(5);
  });

  it('rejects non-number input', async () => {
    const res = await request(app).post('/api/add').send({ a: '2', b: 3 });
    expect(res.statusCode).toBe(400);
  });
});

describe('Unknown route', () => {
  it('returns 404', async () => {
    const res = await request(app).get('/does-not-exist');
    expect(res.statusCode).toBe(404);
  });
});
