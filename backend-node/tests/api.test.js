import request from 'supertest';
import app from '../src/app.js';

describe('EliteWear POS Node.js Backend API', () => {
  test('GET /api/health reports UP or 503 DOWN when DB unavailable', async () => {
    const res = await request(app).get('/api/health');
    expect([200, 503]).toContain(res.status);
    expect(res.body.service).toBe('elitewear-pos-backend-node');
  });

  test('POST /api/auth/login validates missing credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
  });

  test('GET /api/products requires authentication', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(401);
  });

  test('GET /api/sales requires authentication', async () => {
    const res = await request(app).get('/api/sales');
    expect(res.status).toBe(401);
  });

  test('GET /api/reports/dashboard requires authentication', async () => {
    const res = await request(app).get('/api/reports/dashboard');
    expect(res.status).toBe(401);
  });

  test('GET /api/unknown-route returns 404', async () => {
    const res = await request(app).get('/api/unknown-route');
    expect(res.status).toBe(404);
  });
});
