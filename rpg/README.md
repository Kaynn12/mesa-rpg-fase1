# Mesa RPG · Mapas compartilhados

A pasta `rpg/` é o projeto completo. Use o [guia de publicação](PUBLICAR.md) para atualizar uma instalação existente ou rodar o site localmente. A [lista de requisitos](REQUISITOS.md) registra o que foi testado.

## Preparar um mapa

1. Na página inicial, escolha **Criar mapa**. Também dá para abrir o HTML da oficina em um navegador. A oficina é individual e começa com cinco peças de exemplo. As salas online começam sem peças.
2. Em **Mapa → Novo mapa**, escolha um nome, a quantidade de colunas e linhas (de 6 a 60 em cada direção) e o fundo. Para manter as peças e só mudar o cenário, use **Configurar mapa**.
3. Escolha **Ruínas**, **Pergaminho**, **Noite**, um dos nove terrenos ou uma imagem JPG, PNG ou WebP de até 16 MB. Ao enviar uma imagem na criação, confira a proporção proposta. Uma grade de 24 × 16 funciona para uma imagem 3:2. A imagem ocupa a grade inteira.
4. Use o pincel para pintar casas. Toque de novo no pincel para mudar o terreno ou o tamanho. O lápis desenha caminhos. A borracha remove um traço inteiro quando você toca nele ou revela o fundo das casas que você pintar.
5. Em **Tokens → Novo token**, defina nome, tamanho, retrato e cor do aro. Na sala é possível copiar o nome e a foto de uma das suas fichas. A ficha original permanece privada. Apenas o nome escolhido e o retrato do token vão para o mapa. Há um limite de 50 tokens por cena.
6. Volte à seta para mover uma peça e toque nela para editar ou remover. O ímã alterna entre movimento livre e encaixe. Com o token em foco, as setas do teclado movem uma casa. Os botões + e – ou a roda do mouse controlam o zoom. Arraste o fundo para percorrer o mapa ampliado.
7. **Mapa → Exportar** gera um JSON com cenário, pinturas, desenhos e peças. Use **Mapa → Importar** para reabrir o arquivo na oficina ou na sala. A versão local tenta guardar a última cena no navegador. Essa cópia pode sumir ao limpar os dados ou mudar de equipamento. Guarde o JSON.

## Jogar em grupo

Entre com sua conta e abra **Mestre** ou **Minhas salas**. Se for a primeira vez, dê um nome à sala e ao sistema. Na sala, clique em **Convidar** e compartilhe o link ou o código. Quem quiser entrar com sua ficha pode ir a **Jogador → Selecionar** e informar o código.

Cada sala mantém **uma cena ativa** no banco. Antes de trocar, exporte a atual se quiser usá-la depois. Todos os participantes da sala podem ver, exportar e alterar a cena, inclusive substituir o mapa ou remover uma peça. Use apenas imagens que queira compartilhar com o grupo. O botão do marcador sinaliza um ponto por alguns instantes. A grade é compartilhada. O zoom, o enquadramento, o ímã e a ferramenta selecionada são individuais.

O movimento em andamento aparece como uma prévia. Ao soltar a peça ou terminar um traço, a sala recebe a alteração confirmada pelo servidor. Se a conexão cair antes da confirmação, confira a cena após a reconexão. Ações em elementos diferentes se acumulam. Para a mesma posição ou casa vale a última alteração aceita. Uma troca de cena invalida comandos ainda vinculados à anterior.

## Personalizar com ajuda

Envie o JSON exportado e descreva quais áreas quer mudar ou manter. Para começar do zero, informe o ambiente, as dimensões, os pontos de interesse e a aparência dos tokens. Não envie dados de conexão, cookies ou códigos de convite.

## Onde mexer no código

| Arquivo | Função |
| --- | --- |
| `src/tema.css`, `src/inicio.css`, `src/estilos.css` | Tipografia, cores, animações, navegação, fichas e inventário |
| `src/mesa/Mesa.jsx`, `Tabuleiro.jsx`, `paineis.jsx` | Sala, ferramentas, coordenadas, importação e controles de personalização |
| `src/mesa/exemplo.js`, `arte.js` e `atlas/` | Exemplo local, ruínas, terrenos e retratos |
| `src/mesa/rede.js`, `server/mapas.js` | Sincronização, recuperação de estado e persistência |
| `shared/mapa.js` | Validação dos campos e regras de atualização usadas em cliente e servidor |
| `migrations/004_mapas.sql` | Tabela da cena por sala |

`npm run previa` gera o HTML portátil a partir do editor atual. As licenças das fontes e dos componentes distribuídos na prévia ficam também em `public/creditos.txt`.
