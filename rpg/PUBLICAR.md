# Atualizar o Mesa RPG

Esta versão dá continuidade ao pacote com mapas ao vivo. O HTML de demonstração é independente. Para atualizar a instalação, use o ZIP completo e mantenha o servidor e o banco já configurados.

## Repositório com a pasta rpg

1. Guarde uma cópia do banco e confira se houve alterações no repositório depois do ZIP usado como base (commit `7be97e27f0e18b3fcbdb6709736710d44c943c7a`).
2. Extraia o ZIP e mescle **o conteúdo de rpg/** com a pasta **rpg/** que já existe no repositório. Mantenha um único nível, com `rpg/package.json`, `rpg/server/`, `rpg/shared/`, `rpg/src/`, `rpg/public/` e `rpg/migrations/`. Inclua os demais arquivos da versão nova. Preserve seu `.env` local. Não envie o .env, segredos, node_modules ou dist para o GitHub.
3. O servidor e o cliente precisam ser atualizados juntos. No serviço Node que já executa o projeto, mantenha a raiz de trabalho em `rpg` quando o repositório tiver esse subdiretório. Use Node 22.16+ ou 24. O comando de compilação é `npm ci && npm run build` e o de inicialização é `npm start`.
4. Mantenha `DATABASE_URL` do PostgreSQL e o mesmo `SEGREDO` da instalação. Em produção, use `NODE_ENV=production` e HTTPS. O servidor aceita a porta definida por `PORT`. As configurações opcionais de acesso pelo Google e Discord continuam em `server/oauth.js`.
5. Na inicialização, o servidor lê as migrações em ordem. A migração 004 cria a tabela `mapas` se ela ainda não existir. A 005 acrescenta o perfil ao usuário, a versão dos sistemas e as tabelas de seções e modelos de token. O usuário do banco precisa ter permissão para isso. As tabelas anteriores continuam no lugar.
6. A sala online precisa de um serviço Node com Socket.IO e acesso ao PostgreSQL. Use uma instância de servidor. A distribuição dos eventos e da presença entre várias instâncias não está configurada. Em um proxy próprio, encaminhe `/socket.io/` com suporte a WebSocket e às requisições de polling.

## Teste local

Em uma instalação nova, abra um terminal na pasta `rpg/`. Faça uma cópia de `.env.example` chamada `.env`. Use a URL de um PostgreSQL de teste e um segredo aleatório exclusivo com pelo menos 40 caracteres. Para compilar e executar a versão de produção localmente com cookies de desenvolvimento, use os comandos abaixo.

```sh
npm ci
npm run build
node --env-file=.env server/index.js
```

Abra http://localhost:3000. Se quiser recarregamento durante a edição do código, use `npm run dev` no lugar do último comando e abra a URL mostrada pelo Vite.

## Conferência em grupo

Use dois perfis de navegador separados. Crie uma sala no primeiro e use o convite no segundo. Teste criar e mover um token, desenhar, recarregar e importar uma cena. Confira se o indicador mostra “Ao vivo”.

Os comandos abaixo usam o servidor de teste em execução e criam contas e salas. Execute-os somente em um banco descartável, nunca na instalação dos seus amigos. Para outra porta, configure a variável `URL`.

```sh
npm test
npm run test:mapas
npm run test:oficinas
```
