const APP_TIMEZONE =
  process.env.APP_TIMEZONE || Intl.DateTimeFormat().resolvedOptions().timeZone;

function getOffsetMinutesAt(utcDate, timeZone) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = Object.fromEntries(
    dtf
      .formatToParts(utcDate)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value])
  );

  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second)
  );

  return (asUtc - utcDate.getTime()) / 60000;
}

function parseLocalDateTime(eventAt) {
  const normalized = String(eventAt).trim().replace(' ', 'T');
  const match = normalized.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/
  );

  if (!match) {
    return null;
  }

  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hours: Number(match[4]),
    minutes: Number(match[5]),
    seconds: Number(match[6] || 0),
  };
}

function localToUtc(eventAt) {
  const parts = parseLocalDateTime(eventAt);
  if (!parts) {
    return null;
  }

  const localAsUtcMs = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hours,
    parts.minutes,
    parts.seconds
  );

  let utcMs = localAsUtcMs;
  for (let i = 0; i < 2; i += 1) {
    const offsetMinutes = getOffsetMinutesAt(new Date(utcMs), APP_TIMEZONE);
    utcMs = localAsUtcMs - offsetMinutes * 60000;
  }

  return new Date(utcMs);
}

function localDateStartToUtc(eventDate) {
  return localToUtc(`${String(eventDate).slice(0, 10)}T00:00:00`);
}

function utcToLocal(eventAt) {
  const utcDate = eventAt instanceof Date ? eventAt : new Date(eventAt);

  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = Object.fromEntries(
    dtf
      .formatToParts(utcDate)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value])
  );

  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`;
}

function formatEventRow(row) {
  return {
    ...row,
    event_at: utcToLocal(row.event_at),
  };
}

module.exports = {
  APP_TIMEZONE,
  localToUtc,
  localDateStartToUtc,
  utcToLocal,
  formatEventRow,
};
