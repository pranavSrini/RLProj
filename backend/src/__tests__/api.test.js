const request = require('supertest');

jest.mock('../config/db', () => ({
  query: jest.fn(),
}));

const db = require('../config/db');
const app = require('../app');

describe('Customers API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/customers validation', () => {
    it('returns 400 for invalid email', async () => {
      const res = await request(app)
        .post('/api/customers')
        .send({
          first_name: 'John',
          last_name: 'Doe',
          email: 'not-an-email',
          phone: '1234567890',
        });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('email');
    });

    it('returns 400 for invalid phone', async () => {
      const res = await request(app)
        .post('/api/customers')
        .send({
          first_name: 'John',
          last_name: 'Doe',
          email: 'john@example.com',
          phone: '123',
        });
      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Phone');
    });

    it('returns 201 for valid input when no duplicates', async () => {
      db.query
        .mockResolvedValueOnce([[]]) // existingEmail
        .mockResolvedValueOnce([[]]) // existingPhone
        .mockResolvedValueOnce([{ insertId: 1 }]) // INSERT
        .mockResolvedValueOnce([[{ id: 1, first_name: 'John', last_name: 'Doe', email: 'john@example.com', phone: '1234567890' }]]); // SELECT new
      const res = await request(app)
        .post('/api/customers')
        .send({
          first_name: 'John',
          last_name: 'Doe',
          email: 'john@example.com',
          phone: '1234567890',
        });
      expect(res.status).toBe(201);
      expect(res.body.email).toBe('john@example.com');
    });
  });

  describe('GET /api/stats', () => {
    it('returns stats when db succeeds', async () => {
      db.query
        .mockResolvedValueOnce([[{ total: 5 }]])
        .mockResolvedValueOnce([[{ total: 10 }]])
        .mockResolvedValueOnce([[{ total: 2 }]])
        .mockResolvedValueOnce([[]]);
      const res = await request(app).get('/api/stats');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('totalCustomers');
      expect(res.body).toHaveProperty('topCities');
    });
  });
});
