CREATE TABLE IF NOT EXISTS mapas (
 sala integer PRIMARY KEY REFERENCES salas ON DELETE CASCADE,
 versao integer NOT NULL DEFAULT 0,
 cena integer NOT NULL DEFAULT 0,
 fundo jsonb NOT NULL,
 dados jsonb NOT NULL
);
