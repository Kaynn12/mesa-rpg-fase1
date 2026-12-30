CREATE TABLE IF NOT EXISTS personagens(id serial PRIMARY KEY, dono int NOT NULL REFERENCES usuarios ON DELETE CASCADE, nome text NOT NULL, dados jsonb NOT NULL DEFAULT '{}');
