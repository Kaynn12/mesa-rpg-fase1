CREATE TABLE IF NOT EXISTS usuarios(id serial PRIMARY KEY, nome text NOT NULL, email text NOT NULL UNIQUE, senha text NOT NULL);
CREATE TABLE IF NOT EXISTS sistemas(id serial PRIMARY KEY, dono int NOT NULL REFERENCES usuarios ON DELETE CASCADE, nome text NOT NULL, dados jsonb NOT NULL DEFAULT '{}');
CREATE TABLE IF NOT EXISTS salas(id serial PRIMARY KEY, nome text NOT NULL, codigo text NOT NULL UNIQUE, mestre int NOT NULL REFERENCES usuarios, sistema int NOT NULL REFERENCES sistemas);
CREATE TABLE IF NOT EXISTS membros(sala int REFERENCES salas ON DELETE CASCADE, usuario int REFERENCES usuarios ON DELETE CASCADE, PRIMARY KEY(sala,usuario));
