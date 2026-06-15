require('dotenv').config();

const express = require('express');
const eventsRouter = require('./routes/events');
const usersRouter = require('./routes/users');
const ticketsRouter = require('./routes/tickets');
const ticketByIdRouter = require('./routes/ticketById');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/events', eventsRouter);
app.use('/api/users', usersRouter);
app.use('/api/events/:eventId/tickets', ticketsRouter);
app.use('/api/tickets', ticketByIdRouter);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Music Events API listening on port ${PORT}`);
});
