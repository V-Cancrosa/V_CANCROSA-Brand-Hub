PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS budget(month TEXT PRIMARY KEY, cap INTEGER NOT NULL CHECK(cap>=0), open INTEGER NOT NULL DEFAULT 0 CHECK(open IN(0,1)));
CREATE TABLE IF NOT EXISTS rates(currency TEXT PRIMARY KEY, pln_micros INTEGER NOT NULL CHECK(pln_micros>0), updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO rates(currency,pln_micros) VALUES('PLN',1000000);
CREATE TABLE IF NOT EXISTS offers(
 id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, nick TEXT NOT NULL, email TEXT NOT NULL,
 portfolio TEXT NOT NULL, fursona TEXT NOT NULL, idea TEXT NOT NULL, currency TEXT NOT NULL, amount INTEGER NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN('fixed','estimate')), rate INTEGER NOT NULL, max_pln INTEGER NOT NULL,
 month TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','accepted','rejected','cancelled','completed')),
 created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS offers_month_status ON offers(month,status);
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, offer_id TEXT NOT NULL REFERENCES offers(id), actor TEXT NOT NULL, kind TEXT NOT NULL, body TEXT NOT NULL, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS plans(offer_id TEXT PRIMARY KEY REFERENCES offers(id), json TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, approved INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY AUTOINCREMENT,email TEXT NOT NULL,name TEXT NOT NULL,body TEXT NOT NULL,created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TRIGGER IF NOT EXISTS log_offer_insert AFTER INSERT ON offers BEGIN
 INSERT INTO events(offer_id,actor,kind,body) VALUES(new.id,'artist','status','pending');
END;
CREATE TRIGGER IF NOT EXISTS log_offer_status AFTER UPDATE OF status ON offers WHEN old.status<>new.status BEGIN
 INSERT INTO events(offer_id,actor,kind,body) VALUES(new.id,'owner','status',new.status);
END;
