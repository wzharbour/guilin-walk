-- A rolling, short-lived mailbox. Each row is addressed to the visits
-- that were present at send time. Session keys never appear here.
CREATE TABLE IF NOT EXISTS campus_say (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  uid TEXT NOT NULL,
  seat INTEGER NOT NULL,
  sent INTEGER NOT NULL,
  nonce TEXT NOT NULL,
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 80),
  audience TEXT NOT NULL,
  UNIQUE (uid, nonce)
);
