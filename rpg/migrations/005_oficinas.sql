ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS perfil jsonb NOT NULL DEFAULT '{}';
ALTER TABLE sistemas ADD COLUMN IF NOT EXISTS versao integer NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS secoes (
 id serial PRIMARY KEY,
 dono integer NOT NULL REFERENCES usuarios ON DELETE CASCADE,
 sala integer REFERENCES salas ON DELETE SET NULL,
 nome text NOT NULL,
 notas text NOT NULL DEFAULT '',
 itens jsonb NOT NULL DEFAULT '[]',
 versao integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS secoes_usuario ON secoes(dono);
CREATE TABLE IF NOT EXISTS modelos_token (
 id serial PRIMARY KEY,
 dono integer NOT NULL REFERENCES usuarios ON DELETE CASCADE,
 dados jsonb NOT NULL,
 versao integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS modelos_usuario ON modelos_token(dono);
