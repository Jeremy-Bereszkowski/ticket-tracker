const request = require('supertest');
const app = require('../../src/app');
const { describeIfDb } = require('../helpers/db');

async function createUser(emailSuffix = '') {
  const response = await request(app)
    .post('/api/users')
    .send({
      first_name: 'Alice',
      last_name: 'Smith',
      email: `alice-${Date.now()}${emailSuffix}@example.com`,
    });

  return response.body;
}

async function createEvent() {
  const response = await request(app)
    .post('/api/events')
    .send({
      name: 'Test Event',
      location: 'Test Venue',
      event_at: '2026-08-20T19:30:00',
    });

  return response.body;
}

describeIfDb('tickets API', (isDbAvailable) => {
  it('creates and lists tickets for an event', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const user = await createUser();
    const event = await createEvent();

    const createResponse = await request(app)
      .post(`/api/events/${event.id}/tickets`)
      .send({
        owner_id: user.id,
        holder_id: user.id,
        cost: 45.5,
        has_paid: true,
      });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body).toMatchObject({
      event_id: event.id,
      owner_id: user.id,
      holder_id: user.id,
      cost: '45.50',
      has_paid: true,
    });

    const listResponse = await request(app).get(`/api/events/${event.id}/tickets`);
    expect(listResponse.status).toBe(200);
    expect(listResponse.body).toHaveLength(1);
  });

  it('updates and deletes a ticket by id', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const owner = await createUser('-owner');
    const holder = await createUser('-holder');
    const event = await createEvent();

    const createResponse = await request(app)
      .post(`/api/events/${event.id}/tickets`)
      .send({ owner_id: owner.id, cost: 30, has_paid: false });

    const ticketId = createResponse.body.id;

    const patchResponse = await request(app)
      .patch(`/api/tickets/${ticketId}`)
      .send({ holder_id: holder.id, has_paid: true, cost: 35 });

    expect(patchResponse.status).toBe(200);
    expect(patchResponse.body).toMatchObject({
      holder_id: holder.id,
      has_paid: true,
      cost: '35.00',
    });

    const deleteResponse = await request(app).delete(`/api/tickets/${ticketId}`);
    expect(deleteResponse.status).toBe(204);

    const missingResponse = await request(app).get(`/api/tickets/${ticketId}`);
    expect(missingResponse.status).toBe(404);
  });

  it('validates ticket input', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const event = await createEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/tickets`)
      .send({ owner_id: -1, cost: -5 });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation failed');
  });

  it('returns 404 when event does not exist', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const user = await createUser('-missing-event');

    const response = await request(app)
      .post('/api/events/99999/tickets')
      .send({ owner_id: user.id, cost: 10 });

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('Event not found');
  });

  it('bulk creates tickets', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const ownerOne = await createUser('-bulk-1');
    const ownerTwo = await createUser('-bulk-2');
    const event = await createEvent();

    const response = await request(app)
      .post('/api/tickets/bulk')
      .send({
        tickets: [
          { event_id: event.id, owner_id: ownerOne.id, cost: 40, has_paid: true },
          { event_id: event.id, owner_id: ownerTwo.id, cost: 40, has_paid: false },
        ],
      });

    expect(response.status).toBe(201);
    expect(response.body.tickets).toHaveLength(2);

    const listResponse = await request(app).get(`/api/events/${event.id}/tickets`);
    expect(listResponse.body).toHaveLength(2);
  });
});
