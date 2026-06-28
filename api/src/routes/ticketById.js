const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

const TICKET_COLUMNS = `
  id, event_id, owner_id, holder_id, cost, has_paid, created_at, updated_at
`;

function validateUserId(value, fieldName, required = false) {
  if (value === undefined || value === null) {
    return required ? `${fieldName} is required and must be a positive integer` : null;
  }

  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    return `${fieldName} must be a positive integer`;
  }

  return null;
}

function validateBulkTicketCreate(body) {
  const errors = [];
  const { event_id, owner_id, holder_id, cost, has_paid } = body;

  const eventError = validateUserId(event_id, 'event_id', true);
  if (eventError) {
    errors.push(eventError);
  }

  const ownerError = validateUserId(owner_id, 'owner_id', true);
  if (ownerError) {
    errors.push(ownerError);
  }

  const holderError = validateUserId(holder_id, 'holder_id', false);
  if (holderError) {
    errors.push(holderError);
  }

  const parsedCost = Number(cost);
  if (Number.isNaN(parsedCost) || parsedCost < 0) {
    errors.push('cost is required and must be a non-negative number');
  }

  if (has_paid !== undefined && typeof has_paid !== 'boolean') {
    errors.push('has_paid must be a boolean');
  }

  return errors;
}

function validateBulkTickets(tickets) {
  if (!Array.isArray(tickets) || tickets.length === 0) {
    return { error: 'tickets must be a non-empty array' };
  }

  const details = [];

  for (let i = 0; i < tickets.length; i++) {
    const errors = validateBulkTicketCreate(tickets[i]);
    if (errors.length > 0) {
      details.push({ index: i, errors });
    }
  }

  if (details.length > 0) {
    return { error: 'Validation failed', details };
  }

  return null;
}

function validateTicketBody(body) {
  const errors = [];
  const { owner_id, holder_id, cost, has_paid } = body;

  const ownerError = validateUserId(owner_id, 'owner_id');
  if (ownerError) {
    errors.push(ownerError);
  }

  const holderError = validateUserId(holder_id, 'holder_id');
  if (holderError) {
    errors.push(holderError);
  }

  if (cost !== undefined) {
    const parsedCost = Number(cost);
    if (Number.isNaN(parsedCost) || parsedCost < 0) {
      errors.push('cost must be a non-negative number');
    }
  }

  if (has_paid !== undefined && typeof has_paid !== 'boolean') {
    errors.push('has_paid must be a boolean');
  }

  return errors;
}

router.post('/bulk', async (req, res, next) => {
  const validationError = validateBulkTickets(req.body.tickets);
  if (validationError) {
    return res.status(400).json(validationError);
  }

  const { tickets } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `INSERT INTO tickets (event_id, owner_id, holder_id, cost, has_paid)
       SELECT * FROM UNNEST($1::int[], $2::int[], $3::int[], $4::numeric[], $5::boolean[])
       RETURNING ${TICKET_COLUMNS}`,
      [
        tickets.map((ticket) => ticket.event_id),
        tickets.map((ticket) => ticket.owner_id),
        tickets.map((ticket) => ticket.holder_id ?? null),
        tickets.map((ticket) => ticket.cost),
        tickets.map((ticket) => ticket.has_paid ?? false),
      ]
    );

    await client.query('COMMIT');
    res.status(201).json({ tickets: rows });
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT ${TICKET_COLUMNS} FROM tickets WHERE id = $1`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  const errors = validateTicketBody(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const fields = ['owner_id', 'holder_id', 'cost', 'has_paid'];
  const updates = [];
  const values = [];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      values.push(req.body[field]);
      updates.push(`${field} = $${values.length}`);
    }
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields provided to update' });
  }

  values.push(req.params.id);

  try {
    const { rows } = await pool.query(
      `UPDATE tickets
       SET ${updates.join(', ')}, updated_at = NOW()
       WHERE id = $${values.length}
       RETURNING ${TICKET_COLUMNS}`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM tickets WHERE id = $1', [req.params.id]);

    if (rowCount === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
