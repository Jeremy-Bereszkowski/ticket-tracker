const {
  localToUtc,
  localDateStartToUtc,
  utcToLocal,
  formatEventRow,
} = require('../../src/lib/timezone');

describe('timezone', () => {
  beforeAll(() => {
    process.env.APP_TIMEZONE = 'Australia/Sydney';
  });

  describe('localToUtc', () => {
    it('converts a local datetime string to UTC', () => {
      const utc = localToUtc('2026-07-15T20:00:00');
      expect(utc).toBeInstanceOf(Date);
      expect(utcToLocal(utc)).toBe('2026-07-15T20:00:00');
    });

    it('accepts datetimes without seconds', () => {
      const utc = localToUtc('2026-07-15T20:00');
      expect(utc).toBeInstanceOf(Date);
      expect(utcToLocal(utc)).toBe('2026-07-15T20:00:00');
    });

    it('returns null for invalid input', () => {
      expect(localToUtc('not-a-date')).toBeNull();
      expect(localToUtc('2026/08/20 19:30')).toBeNull();
    });
  });

  describe('localDateStartToUtc', () => {
    it('returns midnight local time as UTC', () => {
      const utc = localDateStartToUtc('2026-07-15');
      expect(utcToLocal(utc)).toBe('2026-07-15T00:00:00');
    });
  });

  describe('formatEventRow', () => {
    it('converts event_at to local timezone in the response', () => {
      const utc = localToUtc('2026-08-20T19:30:00');
      const row = {
        id: 1,
        name: 'Test',
        location: 'Venue',
        event_at: utc,
        website_link: null,
        spotify_link: null,
        created_at: utc,
        updated_at: utc,
      };

      const formatted = formatEventRow(row);
      expect(formatted.event_at).toBe('2026-08-20T19:30:00');
      expect(formatted.name).toBe('Test');
    });
  });
});
