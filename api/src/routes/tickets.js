const express = require('express');
const pool = require('../db/pool');

const router = express.Router({ mergeParams: true });

const TICKET_COLUMNS = `
  id, event_id, owner_id, holder_id, cost, has_paid, created_at, updated_at
`;

function validateUserId(value, fieldName, required = true) {
  if (value === undefined || value === null) {
    return required ? `${fieldName} is required and must be a positive integer` : null;
  }

  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    return `${fieldName} must be a positive integer`;
  }

  return null;
}

function validateTicketBody(body, partial = false) {
  const errors = [];
  const { owner_id, holder_id, cost, has_paid } = body;

  const ownerError = validateUserId(owner_id, 'owner_id', !partial);
  if (ownerError) {
    errors.push(ownerError);
  }

  const holderError = validateUserId(holder_id, 'holder_id', false);
  if (holderError) {
    errors.push(holderError);
  }

  if (!partial || cost !== undefined) {
    const parsedCost = Number(cost);
    if (Number.isNaN(parsedCost) || parsedCost < 0) {
      errors.push('cost is required and must be a non-negative number');
    }
  }

  if (has_paid !== undefined && typeof has_paid !== 'boolean') {
    errors.push('has_paid must be a boolean');
  }

  return errors;
}

async function eventExists(eventId) {
  const { rowCount } = await pool.query('SELECT 1 FROM events WHERE id = $1', [eventId]);
  return rowCount > 0;
}

router.get('/', async (req, res, next) => {
  try {
    if (!(await eventExists(req.params.eventId))) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const { rows } = await pool.query(
      `SELECT ${TICKET_COLUMNS} FROM tickets WHERE event_id = $1 ORDER BY id ASC`,
      [req.params.eventId]
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const errors = validateTicketBody(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const { owner_id, holder_id = null, cost, has_paid = false } = req.body;

  try {
    if (!(await eventExists(req.params.eventId))) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const { rows } = await pool.query(
      `INSERT INTO tickets (event_id, owner_id, holder_id, cost, has_paid)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${TICKET_COLUMNS}`,
      [req.params.eventId, owner_id, holder_id, cost, has_paid]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
