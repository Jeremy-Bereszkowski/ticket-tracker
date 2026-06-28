const request = require('supertest');
const app = require('../../src/app');
const { describeIfDb } = require('../helpers/db');

describeIfDb('users API', (isDbAvailable) => {
  it('creates, reads, updates, and deletes a user', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const email = `alice-${Date.now()}@example.com`;
    const createResponse = await request(app)
      .post('/api/users')
      .send({
        first_name: 'Alice',
        last_name: 'Smith',
        email,
      });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body).toMatchObject({
      first_name: 'Alice',
      last_name: 'Smith',
      email,
    });

    const userId = createResponse.body.id;

    const listResponse = await request(app).get('/api/users');
    expect(listResponse.status).toBe(200);
    expect(listResponse.body).toHaveLength(1);

    const getResponse = await request(app).get(`/api/users/${userId}`);
    expect(getResponse.status).toBe(200);
    expect(getResponse.body.email).toBe(email);

    const patchResponse = await request(app)
      .patch(`/api/users/${userId}`)
      .send({ first_name: 'Alicia' });

    expect(patchResponse.status).toBe(200);
    expect(patchResponse.body.first_name).toBe('Alicia');

    const deleteResponse = await request(app).delete(`/api/users/${userId}`);
    expect(deleteResponse.status).toBe(204);

    const missingResponse = await request(app).get(`/api/users/${userId}`);
    expect(missingResponse.status).toBe(404);
  });

  it('validates user input', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const response = await request(app)
      .post('/api/users')
      .send({ first_name: '', last_name: 'Smith', email: 'not-an-email' });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation failed');
    expect(response.body.details.length).toBeGreaterThan(0);
  });

  it('rejects duplicate emails', async () => {
    if (!isDbAvailable()) {
      return;
    }

    await request(app)
      .post('/api/users')
      .send({
        first_name: 'Alice',
        last_name: 'Smith',
        email: 'duplicate@example.com',
      });

    const duplicateResponse = await request(app)
      .post('/api/users')
      .send({
        first_name: 'Bob',
        last_name: 'Jones',
        email: 'duplicate@example.com',
      });

    expect(duplicateResponse.status).toBe(400);
    expect(duplicateResponse.body.error).toBe('A user with this email already exists');
  });

  it('bulk creates users in a transaction', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const response = await request(app)
      .post('/api/users/bulk')
      .send({
        users: [
          { first_name: 'Alice', last_name: 'Smith', email: 'alice@example.com' },
          { first_name: 'Bob', last_name: 'Jones', email: 'bob@example.com' },
        ],
      });

    expect(response.status).toBe(201);
    expect(response.body.users).toHaveLength(2);

    const listResponse = await request(app).get('/api/users');
    expect(listResponse.body).toHaveLength(2);
  });

  it('rejects bulk users with duplicate emails in the same request', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const response = await request(app)
      .post('/api/users/bulk')
      .send({
        users: [
          { first_name: 'Alice', last_name: 'Smith', email: 'same@example.com' },
          { first_name: 'Bob', last_name: 'Jones', email: 'same@example.com' },
        ],
      });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation failed');
  });
});
