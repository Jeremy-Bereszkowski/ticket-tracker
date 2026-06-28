-- Seed data from "Gigs 🤘 - Sheet1-3.csv"
-- Run after schema.sql. Locations and links for events in the CSV events sheet
-- come from the Gigs API / CSV Import Postman collections where the spreadsheet
-- only lists "Link" / "Spotify" placeholders.

BEGIN;

INSERT INTO users (first_name, last_name, email) VALUES
  ('Candice', 'Collins', 'candice@example.com'),
  ('Damien', 'Johnston', 'damien@example.com'),
  ('Eleri', 'Morgan', 'eleri@example.com'),
  ('Jeremy', 'Bereszkowski', 'j.beresh@hotmail.com'),
  ('Michelle', 'Saffin', 'michelle@example.com'),
  ('Tom', 'Lam', 'tom.lam@example.com');

INSERT INTO events (name, location, event_at, website_link, spotify_link) VALUES
  (
    'M87',
    'Second Story Studios',
    '2026-06-19T19:00:00+10:00',
    'https://ra.co/events/2450366?utm_source=m87.au&utm_medium=website&utm_campaign=event_m028&utm_content=ticket_cta',
    NULL
  ),
  (
    '6 Sense',
    'Lakeside Pavilion',
    '2026-07-04T19:00:00+10:00',
    'https://megatix.com.au/events/6sense',
    'https://open.spotify.com/artist/2dPsIUgqi2kTYEJHoDGaJN?si=c9mBmeyPS4K9CFh_410b2g'
  ),
  (
    'Ministry of Sound',
    'The Timber Yard',
    '2026-07-18T19:00:00+10:00',
    'https://www.moshtix.com.au/v2/event/ministry-of-sound-testament-2026-melbourne-00s-session/190869',
    'https://open.spotify.com/playlist/31KuRHgjpEsv59Um3Zrx8z?si=fe6f305c67394e77'
  ),
  (
    'KLANGKUENSTLER',
    'The Timber Yard',
    '2026-08-21T19:30:00+10:00',
    'https://www.moshtix.com.au/v2/event/klangkuenstler-headline-show/194593',
    'https://open.spotify.com/artist/6H77vD9YyhyxHBTkRpbMBk'
  ),
  (
    'Club Angel',
    'The Timber Yard',
    '2026-08-28T19:00:00+10:00',
    'https://www.moshtix.com.au/v2/event/club-angel/194905',
    'https://open.spotify.com/artist/1reJK6xw6Lu0r1PMoTUTDj?si=BUVysz9LRuK6GCKazGID6g'
  ),
  (
    'Polyamor',
    'TBD',
    '2026-09-05T19:00:00+10:00',
    'https://www.eventbrite.com.au/e/polyamor-melbourne-2026-tickets-1986951781265',
    'https://open.spotify.com/playlist/2Fl4lXdAV4mTyRk6KVIOec?si=5d22f4c4bf114733'
  ),
  (
    'Restricted',
    'Graham St Bridge',
    '2026-09-19T19:00:00+10:00',
    'https://megatix.com.au/events/restricted-melbourne-saturday',
    'https://open.spotify.com/artist/7mx6iGwPF157vXwYcl1DQ3?si=xPZaeAuVQ6qyrtxzb4p0og'
  ),
  (
    'F2F',
    'PICA',
    '2026-09-24T19:00:00+10:00',
    'https://www.eventbrite.com.au/e/240kmh-f2f-melbourne-september-2026-tickets-1988138282121',
    'https://open.spotify.com/playlist/5l50M9D9QygJXGeZuWGqMT?si=fcb71b8176c84026'
  ),
  (
    'Cassian',
    'Heide Museum of Modern Art',
    '2026-11-07T19:00:00+10:00',
    'https://www.untitledgroup.com.au/events-tours/cassian',
    'https://open.spotify.com/artist/1ChtRJ3f4rbv4vtz87i6CD'
  ),
  (
    'Kuko',
    'Melbourne Pavilion',
    '2026-11-13T19:00:00+10:00',
    'https://www.livenation.com.au/event/unreal-presents-kuko-melbourne-tickets-edp1682218',
    'https://open.spotify.com/artist/4sCQPElBVBfJNFGydeWwnU'
  ),
  (
    'A3 Festival',
    'Lardner Park',
    '2026-11-27T19:00:00+10:00',
    'https://a3festival.com/',
    'https://open.spotify.com/playlist/1cBwde85Xi3Co4iw5pSnDS?si=aff1c2d0c3c2407c'
  ),
  (
    'Tomorrowland Core',
    'Flemington Racecourse',
    '2026-11-28T19:00:00+10:00',
    'https://www.core.world/events/core-melbourne',
    'https://open.spotify.com/playlist/23uZjbW6kVdBqwMDDpG9ZS?si=676a7dfd13d1485c'
  ),
  (
    'Pegassi',
    'The Woolstore',
    '2026-12-04T19:00:00+10:00',
    'https://www.ticketmaster.com.au/pegassi-tickets/artist/3846324',
    'https://open.spotify.com/artist/2A4uiWrfuBpVFugyvxAt4c'
  );

WITH ticket_rows (
  event_name,
  event_date,
  owner_first,
  owner_last,
  holder_first,
  holder_last,
  has_paid,
  cost
) AS (
  SELECT * FROM (VALUES
    ('M87', DATE '2026-06-19', 'Michelle', 'Saffin', 'Michelle', 'Saffin', TRUE, 45.00),
    ('M87', DATE '2026-06-19', 'Michelle', 'Saffin', 'Jeremy', 'Bereszkowski', TRUE, 45.00),
    ('6 Sense', DATE '2026-07-04', 'Jeremy', 'Bereszkowski', 'Jeremy', 'Bereszkowski', TRUE, 67.45),
    ('6 Sense', DATE '2026-07-04', 'Jeremy', 'Bereszkowski', 'Eleri', 'Morgan', TRUE, 67.45),
    ('6 Sense', DATE '2026-07-04', 'Jeremy', 'Bereszkowski', 'Michelle', 'Saffin', TRUE, 67.45),
    ('6 Sense', DATE '2026-07-04', 'Jeremy', 'Bereszkowski', 'Tom', 'Lam', TRUE, 67.45),
    ('Ministry of Sound', DATE '2026-07-18', 'Eleri', 'Morgan', 'Eleri', 'Morgan', TRUE, 129.95),
    ('Ministry of Sound', DATE '2026-07-18', 'Eleri', 'Morgan', 'Jeremy', 'Bereszkowski', TRUE, 129.95),
    ('KLANGKUENSTLER', DATE '2026-08-21', 'Jeremy', 'Bereszkowski', 'Jeremy', 'Bereszkowski', TRUE, 124.31),
    ('KLANGKUENSTLER', DATE '2026-08-21', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 124.31),
    ('Club Angel', DATE '2026-08-28', 'Jeremy', 'Bereszkowski', 'Jeremy', 'Bereszkowski', TRUE, 70.63),
    ('Club Angel', DATE '2026-08-28', 'Jeremy', 'Bereszkowski', 'Eleri', 'Morgan', TRUE, 70.63),
    ('Club Angel', DATE '2026-08-28', 'Jeremy', 'Bereszkowski', 'Michelle', 'Saffin', TRUE, 70.63),
    ('Club Angel', DATE '2026-08-28', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 70.63),
    ('Polyamor', DATE '2026-09-05', 'Eleri', 'Morgan', 'Eleri', 'Morgan', TRUE, 103.48),
    ('Polyamor', DATE '2026-09-05', 'Eleri', 'Morgan', 'Jeremy', 'Bereszkowski', TRUE, 103.48),
    ('Restricted', DATE '2026-09-19', 'Damien', 'Johnston', 'Damien', 'Johnston', TRUE, 155.00),
    ('Restricted', DATE '2026-09-19', 'Damien', 'Johnston', 'Jeremy', 'Bereszkowski', TRUE, 155.00),
    ('Restricted', DATE '2026-09-19', 'Damien', 'Johnston', 'Candice', 'Collins', TRUE, 155.00),
    ('F2F', DATE '2026-09-24', 'Jeremy', 'Bereszkowski', 'Jeremy', 'Bereszkowski', TRUE, 125.92),
    ('F2F', DATE '2026-09-24', 'Jeremy', 'Bereszkowski', 'Eleri', 'Morgan', TRUE, 125.92),
    ('F2F', DATE '2026-09-24', 'Jeremy', 'Bereszkowski', 'Michelle', 'Saffin', TRUE, 125.92),
    ('F2F', DATE '2026-09-24', 'Jeremy', 'Bereszkowski', 'Damien', 'Johnston', TRUE, 125.92),
    ('F2F', DATE '2026-09-24', 'Jeremy', 'Bereszkowski', 'Candice', 'Collins', TRUE, 125.92),
    ('F2F', DATE '2026-09-24', 'Jeremy', 'Bereszkowski', 'Tom', 'Lam', TRUE, 125.92),
    ('Cassian', DATE '2026-11-07', 'Jeremy', 'Bereszkowski', 'Jeremy', 'Bereszkowski', TRUE, 83.92),
    ('Cassian', DATE '2026-11-07', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 83.92),
    ('Cassian', DATE '2026-11-07', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 83.92),
    ('Cassian', DATE '2026-11-07', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 83.92),
    ('Kuko', DATE '2026-11-13', 'Jeremy', 'Bereszkowski', 'Jeremy', 'Bereszkowski', TRUE, 87.03),
    ('Kuko', DATE '2026-11-13', 'Jeremy', 'Bereszkowski', 'Eleri', 'Morgan', TRUE, 87.03),
    ('A3 Festival', DATE '2026-11-27', 'Jeremy', 'Bereszkowski', 'Jeremy', 'Bereszkowski', TRUE, 360.00),
    ('A3 Festival', DATE '2026-11-27', 'Jeremy', 'Bereszkowski', 'Eleri', 'Morgan', TRUE, 360.00),
    ('A3 Festival', DATE '2026-11-27', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 360.00),
    ('Tomorrowland Core', DATE '2026-11-28', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 231.00),
    ('Tomorrowland Core', DATE '2026-11-28', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 231.00),
    ('Tomorrowland Core', DATE '2026-11-28', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 231.00),
    ('Tomorrowland Core', DATE '2026-11-28', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 231.00),
    ('Tomorrowland Core', DATE '2026-11-28', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 231.00),
    ('Tomorrowland Core', DATE '2026-11-28', 'Jeremy', 'Bereszkowski', NULL::VARCHAR, NULL::VARCHAR, FALSE, 231.00),
    ('Pegassi', DATE '2026-12-04', 'Eleri', 'Morgan', 'Eleri', 'Morgan', TRUE, 127.19),
    ('Pegassi', DATE '2026-12-04', 'Eleri', 'Morgan', 'Jeremy', 'Bereszkowski', TRUE, 127.19)
  ) AS rows (
    event_name,
    event_date,
    owner_first,
    owner_last,
    holder_first,
    holder_last,
    has_paid,
    cost
  )
)
INSERT INTO tickets (event_id, owner_id, holder_id, cost, has_paid)
SELECT
  events.id,
  owners.id,
  holders.id,
  ticket_rows.cost,
  ticket_rows.has_paid
FROM ticket_rows
JOIN events
  ON events.name = ticket_rows.event_name
 AND events.event_at::date = ticket_rows.event_date
JOIN users AS owners
  ON owners.first_name = ticket_rows.owner_first
 AND owners.last_name = ticket_rows.owner_last
LEFT JOIN users AS holders
  ON ticket_rows.holder_first IS NOT NULL
 AND ticket_rows.holder_last IS NOT NULL
 AND holders.first_name = ticket_rows.holder_first
 AND holders.last_name = ticket_rows.holder_last;

COMMIT;
