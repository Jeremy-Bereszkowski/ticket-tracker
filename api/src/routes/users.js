const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

const USER_COLUMNS = `
  id, first_name, last_name, email, created_at, updated_at
`;

function validateUserBody(body, partial = false) {
  const errors = [];
  const { first_name, last_name, email } = body;

  if (!partial || first_name !== undefined) {
    if (!first_name || typeof first_name !== 'string' || !first_name.trim()) {
      errors.push('first_name is required and must be a non-empty string');
    }
  }

  if (!partial || last_name !== undefined) {
    if (!last_name || typeof last_name !== 'string' || !last_name.trim()) {
      errors.push('last_name is required and must be a non-empty string');
    }
  }

  if (!partial || email !== undefined) {
    if (!email || typeof email !== 'string' || !email.trim()) {
      errors.push('email is required and must be a non-empty string');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.push('email must be a valid email address');
    }
  }

  return errors;
}

function validateBulkUsers(users) {
  if (!Array.isArray(users) || users.length === 0) {
    return { error: 'users must be a non-empty array' };
  }

  const details = [];
  const seenEmails = new Set();

  for (let i = 0; i < users.length; i++) {
    const errors = validateUserBody(users[i]);
    const email = users[i].email?.trim().toLowerCase();

    if (email) {
      if (seenEmails.has(email)) {
        errors.push('duplicate email in request batch');
      }
      seenEmails.add(email);
    }

    if (errors.length > 0) {
      details.push({ index: i, errors });
    }
  }

  if (details.length > 0) {
    return { error: 'Validation failed', details };
  }

  return null;
}

function handleUserCreateError(err, res, next) {
  if (err.code === '23505' && err.constraint === 'users_email_key') {
    return res.status(400).json({ error: 'A user with this email already exists' });
  }
  next(err);
}

router.get('/', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users ORDER BY last_name ASC, first_name ASC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post('/bulk', async (req, res, next) => {
  const validationError = validateBulkUsers(req.body.users);
  if (validationError) {
    return res.status(400).json(validationError);
  }

  const { users } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `INSERT INTO users (first_name, last_name, email)
       SELECT * FROM UNNEST($1::text[], $2::text[], $3::text[])
       RETURNING ${USER_COLUMNS}`,
      [
        users.map((user) => user.first_name.trim()),
        users.map((user) => user.last_name.trim()),
        users.map((user) => user.email.trim().toLowerCase()),
      ]
    );

    await client.query('COMMIT');
    res.status(201).json({ users: rows });
  } catch (err) {
    await client.query('ROLLBACK');
    handleUserCreateError(err, res, next);
  } finally {
    client.release();
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const errors = validateUserBody(req.body);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const { first_name, last_name, email } = req.body;

  try {
    const { rows } = await pool.query(
      `INSERT INTO users (first_name, last_name, email)
       VALUES ($1, $2, $3)
       RETURNING ${USER_COLUMNS}`,
      [first_name.trim(), last_name.trim(), email.trim().toLowerCase()]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    handleUserCreateError(err, res, next);
  }
});

router.patch('/:id', async (req, res, next) => {
  const errors = validateUserBody(req.body, true);
  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const fields = ['first_name', 'last_name', 'email'];
  const updates = [];
  const values = [];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      let value = req.body[field].trim();
      if (field === 'email') {
        value = value.toLowerCase();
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
      `UPDATE users
       SET ${updates.join(', ')}, updated_at = NOW()
       WHERE id = $${values.length}
       RETURNING ${USER_COLUMNS}`,
      values
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);

    if (rowCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
