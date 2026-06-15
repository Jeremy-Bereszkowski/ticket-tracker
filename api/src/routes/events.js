const express = require('express');
const pool = require('../db/pool');
const {
  formatEventRow,
  localDateStartToUtc,
  localToUtc,
} = require('../lib/timezone');

const router = express.Router();

const EVENT_COLUMNS = `
  id, name, location, event_at,
  website_link, spotify_link, created_at, updated_at
`;

function validateEventBody(body, partial = false) {
  const errors = [];
  const { name, location, event_at } = body;

  if (!partial || name !== undefined) {
    if (!name || typeof name !== 'string' || !name.trim()) {
      errors.push('name is required and must be a non-empty string');
    }
  }

  if (!partial || location !== undefined) {
    if (!location || typeof location !== 'string' || !location.trim()) {
      errors.push('location is required and must be a non-empty string');
    }
  }

  if (!partial || event_at !== undefined) {
    if (!event_at || localToUtc(event_at) === null) {
      errors.push('event_at is required and must be a valid datetime (YYYY-MM-DDTHH:MM or YYYY-MM-DDTHH:MM:SS)');
    }
  }

  if (body.website_link !== undefined && body.website_link !== null && typeof body.website_link !== 'string') {
    errors.push('website_link must be a string or null');
  }

  if (body.spotify_link !== undefined && body.spotify_link !== null && typeof body.spotify_link !== 'string') {
    errors.push('spotify_link must be a string or null');
  }

  return errors;
}

function validateBulkEvents(events) {
  if (!Array.isArray(events) || events.length === 0) {
    return { error: 'events must be a non-empty array' };
  }

  const details = [];

  for (let i = 0; i < events.length; i++) {
    const errors = validateEventBody(events[i]);
    if (errors.length > 0) {
      details.push({ index: i, errors });
    }
  }

  if (details.length > 0) {
    return { error: 'Validation failed', details };
  }

  return null;
}

function validateEventDateFilter(eventDate) {
  if (eventDate === undefined) {
    return null;
  }

  if (!eventDate || isNaN(Date.parse(eventDate))) {
    return 'event_on_or_after must be a valid date';
  }

  return null;
}

router.get('/', async (req, res, next) => {
  try {
    const dateError = validateEventDateFilter(req.query.event_on_or_after);
    if (dateError) {
      return res.status(400).json({ error: 'Validation failed', details: [dateError] });
    }

    const values = [];
    let query = `SELECT ${EVENT_COLUMNS} FROM events`;

    if (req.query.event_on_or_after !== undefined) {
      values.push(localDateStartToUtc(req.query.event_on_or_after));
      query += ` WHERE event_at >= $1`;
    }

    query += ' ORDER BY event_at ASC';

    const { rows } = await pool.query(query, values);
    res.json(rows.map(formatEventRow));
  } catch (err) {
    next(err);
  }
});

router.post('/bulk', async (req, res, next) => {
  const validationError = validateBulkEvents(req.body.events);
  if (validationError) {
    return res.status(400).json(validationError);
  }

  const { events } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const utcEvents = events.map((event) => localToUtc(event.event_at));

    const { rows } = await client.query(
      `INSERT INTO events (name, location, event_at, website_link, spotify_link)
       SELECT * FROM UNNEST($1::text[], $2::text[], $3::timestamptz[], $4::text[], $5::text[])
       RETURNING ${EVENT_COLUMNS}`,
      [
        events.map((event) => event.name.trim()),
        events.map((event) => event.location.trim()),
        utcEvents,
        events.map((event) => event.website_link ?? null),
        events.map((event) => event.spotify_link ?? null),
      ]
    );

    await client.query('COMMIT');
    res.status(201).json({ events: rows.map(formatEventRow) });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const eventResult = await pool.query(
      `SELECT ${EVENT_COLUMNS} FROM events WHERE id = $1`,
      [req.params.id]
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const ticketsResult = await pool.query(
      `SELECT id, event_id, owner_id, holder_id, cost, has_paid, created_at, updated_at
       FROM tickets WHERE event_id = $1 ORDER BY id ASC`,
      [req.params.id]
    );

    res.json({
      ...formatEventRow(eventResult.rows[0]),
      tickets: ticketsResult.rows,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const errors = validateEventBody(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const { name, location, event_at, website_link, spotify_link } = req.body;

  try {
    const { rows } = await pool.query(
      `INSERT INTO events (name, location, event_at, website_link, spotify_link)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${EVENT_COLUMNS}`,
      [
        name.trim(),
        location.trim(),
        localToUtc(event_at),
        website_link ?? null,
        spotify_link ?? null,
      ]
    );
    res.status(201).json(formatEventRow(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  const errors = validateEventBody(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const fields = ['name', 'location', 'event_at', 'website_link', 'spotify_link'];
  const updates = [];
  const values = [];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      let value = req.body[field];

      if (field === 'name' || field === 'location') {
        value = value.trim();
      } else if (field === 'event_at') {
        value = localToUtc(value);
      }

      values.push(value);
      updates.push(`${field} = $${values.length}`);
    }
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields provided to update' });
  }

  values.push(req.params.id);

  try {
    const { rows } = await pool.query(
      `UPDATE events
       SET ${updates.join(', ')}, updated_at = NOW()
       WHERE id = $${values.length}
       RETURNING ${EVENT_COLUMNS}`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(formatEventRow(rows[0]));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM events WHERE id = $1', [req.params.id]);

    if (rowCount === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
