-- The whole of the games-tally database: a total for each day, game, event,
-- kind of device and country. There is no row for a single visit or person.
CREATE TABLE IF NOT EXISTS tally (
  day     TEXT NOT NULL,    -- the UK date, 2026-12-22
  game    TEXT NOT NULL,    -- the game's folder, five-letters
  event   TEXT NOT NULL,    -- started or completed
  device  TEXT NOT NULL,    -- mobile (phones and tablets) or desktop
  country TEXT NOT NULL,    -- two letters, GB, or XX if not known
  total   INTEGER NOT NULL,
  PRIMARY KEY (day, game, event, device, country)
) WITHOUT ROWID;
