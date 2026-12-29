# Como publicar (sem programar)

Usa três serviços com plano gratuito: GitHub (arquivos), Neon (banco) e Render (site). Confira os limites atuais de cada um; no plano gratuito do Render o site costuma “dormir” sem uso e demora a abrir.

1. **GitHub**: crie uma conta, clique em *New repository*, marque *Private*. Descompacte o zip e, em *uploading an existing file*, arraste todo o conteúdo da pasta `rpg`. Clique em *Commit changes*.
2. **Neon** (neon.tech): crie um projeto e copie a *connection string* (começa com `postgresql://`).
3. **Render** (render.com): *New* > *Web Service* > conecte o repositório.
   - Build Command: `npm install --include=dev && npm run build`
   - Start Command: `npm start`
4. Em *Environment*, adicione:
   - `DATABASE_URL`: o texto copiado do Neon
   - `SEGREDO`: um texto aleatório com 40 ou mais caracteres (não compartilhe)
   - `NODE_ENV`: `production`
5. Clique em *Create Web Service*. Quando aparecer *Live*, abra o endereço. As tabelas do banco são criadas sozinhas.

## Testar com três pessoas
Abra o site em três navegadores (ou janelas anônimas de navegadores diferentes). Na primeira, cadastre-se, crie um sistema e uma sala. Nas outras duas, cadastre-se usando o link de convite. Confira a presença, recarregue a página e remova um jogador.
