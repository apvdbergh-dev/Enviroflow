-- Alles van de app staat in 'records' als JSON; 'changes' is het logboek en meteen de volgorde voor het synchroniseren.
CREATE TABLE IF NOT EXISTS records (id TEXT PRIMARY KEY, type TEXT NOT NULL, data TEXT NOT NULL DEFAULT '{}', rev INTEGER NOT NULL, created_at TEXT NOT NULL, created_by TEXT, updated_at TEXT NOT NULL, updated_by TEXT, deleted INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS records_rev ON records(rev);
CREATE TABLE IF NOT EXISTS changes (seq INTEGER PRIMARY KEY AUTOINCREMENT, op_id TEXT NOT NULL UNIQUE, record_id TEXT NOT NULL, type TEXT NOT NULL, patch TEXT NOT NULL, deleted INTEGER, by_user TEXT, at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS changes_record ON changes(record_id, seq);
-- role: 'eigenaar' ziet alles; 'medewerker' ziet geen taken, afspraken, notities en uren van een ander. pending: uitgenodigd, nog niet ingelogd. epoch: ophogen als iemands rechten veranderen, dan haalt zijn app alles opnieuw op.
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, color TEXT, role TEXT NOT NULL DEFAULT 'eigenaar', salt TEXT NOT NULL, verifier TEXT NOT NULL, created_at TEXT NOT NULL, disabled INTEGER NOT NULL DEFAULT 0, pending INTEGER NOT NULL DEFAULT 0, epoch INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, created_at TEXT NOT NULL, last_seen TEXT NOT NULL, expires_at TEXT NOT NULL, agent TEXT);
CREATE TABLE IF NOT EXISTS passkeys (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, public_key TEXT NOT NULL, alg INTEGER NOT NULL, counter INTEGER NOT NULL DEFAULT 0, name TEXT, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS tokens (hash TEXT PRIMARY KEY, id TEXT NOT NULL, kind TEXT NOT NULL, user_id TEXT, label TEXT, data TEXT, created_at TEXT NOT NULL, expires_at TEXT, last_used TEXT);
CREATE INDEX IF NOT EXISTS tokens_kind ON tokens(kind);
CREATE TABLE IF NOT EXISTS attempts (key TEXT PRIMARY KEY, n INTEGER NOT NULL, until TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS push (endpoint TEXT PRIMARY KEY, user_id TEXT NOT NULL, created_at TEXT NOT NULL, agent TEXT);
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
