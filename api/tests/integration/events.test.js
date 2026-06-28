const request = require('supertest');
const app = require('../../src/app');
const { describeIfDb } = require('../helpers/db');

async function createUser(overrides = {}) {
  const response = await request(app)
    .post('/api/users')
    .send({
      first_name: 'Alice',
      last_name: 'Smith',
      email: `alice-${Date.now()}@example.com`,
      ...overrides,
    });

  return response.body;
}

describeIfDb('events API', (isDbAvailable) => {
  it('creates, reads, updates, and deletes an event', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const createResponse = await request(app)
      .post('/api/events')
      .send({
        name: 'Summer Jazz Night',
        location: 'Blue Note',
        event_at: '2026-08-20T19:30:00',
        website_link: 'https://example.com/jazz',
      });

    expect(createResponse.status).toBe(201);
    expect(createResponse.body).toMatchObject({
      name: 'Summer Jazz Night',
      location: 'Blue Note',
      event_at: '2026-08-20T19:30:00',
      website_link: 'https://example.com/jazz',
    });

    const eventId = createResponse.body.id;

    const getResponse = await request(app).get(`/api/events/${eventId}`);
    expect(getResponse.status).toBe(200);
    expect(getResponse.body.tickets).toEqual([]);

    const patchResponse = await request(app)
      .patch(`/api/events/${eventId}`)
      .send({ location: 'Updated Venue' });

    expect(patchResponse.status).toBe(200);
    expect(patchResponse.body.location).toBe('Updated Venue');

    const deleteResponse = await request(app).delete(`/api/events/${eventId}`);
    expect(deleteResponse.status).toBe(204);
  });

  it('filters events by event_on_or_after', async () => {
    if (!isDbAvailable()) {
      return;
    }

    await request(app)
      .post('/api/events')
      .send({
        name: 'Early Show',
        location: 'Venue A',
        event_at: '2026-06-01T18:00:00',
      });

    await request(app)
      .post('/api/events')
      .send({
        name: 'Late Show',
        location: 'Venue B',
        event_at: '2026-12-01T18:00:00',
      });

    const filteredResponse = await request(app).get('/api/events?event_on_or_after=2026-07-01');
    expect(filteredResponse.status).toBe(200);
    expect(filteredResponse.body).toHaveLength(1);
    expect(filteredResponse.body[0].name).toBe('Late Show');
  });

  it('validates event input', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const response = await request(app)
      .post('/api/events')
      .send({ name: '', location: 'Venue', event_at: 'invalid' });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Validation failed');
  });

  it('bulk creates events', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const response = await request(app)
      .post('/api/events/bulk')
      .send({
        events: [
          {
            name: 'Show One',
            location: 'Venue A',
            event_at: '2026-08-01T18:00:00',
          },
          {
            name: 'Show Two',
            location: 'Venue B',
            event_at: '2026-09-01T18:00:00',
          },
        ],
      });

    expect(response.status).toBe(201);
    expect(response.body.events).toHaveLength(2);
  });

  it('returns event with nested tickets', async () => {
    if (!isDbAvailable()) {
      return;
    }

    const user = await createUser();
    const eventResponse = await request(app)
      .post('/api/events')
      .send({
        name: 'With Tickets',
        location: 'Arena',
        event_at: '2026-10-01T20:00:00',
      });

    const eventId = eventResponse.body.id;

    await request(app)
      .post(`/api/events/${eventId}/tickets`)
      .send({ owner_id: user.id, cost: 50, has_paid: true });

    const getResponse = await request(app).get(`/api/events/${eventId}`);
    expect(getResponse.body.tickets).toHaveLength(1);
    expect(getResponse.body.tickets[0].owner_id).toBe(user.id);
  });
});
