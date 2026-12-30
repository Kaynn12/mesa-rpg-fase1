# Mesa RPG · Perfil, oficinas e mapas compartilhados

A pasta `rpg/` é o projeto completo. Use o [guia de publicação](PUBLICAR.md) para atualizar uma instalação existente ou rodar o site localmente. A [lista de requisitos](REQUISITOS.md) registra o que foi testado.

## O que mudou

- **Perfil → Editar perfil** permite mudar nome, foto, título, biografia, capa e papel favorito. Você pode reduzir as animações. O papel é uma preferência pessoal e não afeta permissões. Os atalhos mostram suas fichas, salas, modelos e sistemas.
- **Oficinas → Seções** permite dar nome a uma sessão ou grupo de itens, anotar detalhes e vincular uma sala da sua conta. Uma sala pode aparecer em várias seções. A ligação é organizacional e mantém seus itens e notas pessoais.
- **Oficinas → Itens** permite criar, buscar, editar e excluir até 50 itens por seção. Escolha a seção antes de criar. Em **Jogador**, use **Trazer da oficina** durante a criação ou no inventário de um personagem. Salve a ficha ou o inventário. Cada cópia permanece no personagem mesmo que o item original seja excluído.
- **Oficinas → Tokens** oferece seis figuras de corpo inteiro para personalizar e baixar. Também é possível enviar um PNG com transparência ou aproveitar uma foto da ficha. As imagens enviadas são redimensionadas. O site conserva a transparência existente. Uma imagem que já possui um fundo opaco continuará com ele. Ao criar a peça no mapa, selecione um modelo salvo. A peça continua na cena se você editar ou remover o modelo depois.
- **Sistemas de jogo → Biblioteca de sistemas** permite cadastrar ou selecionar um sistema, editar o nome e preencher Regras, Codex, Arquétipos, Campanha e Arquivo visual. Use até 30 mil caracteres em cada aba e até dez imagens compactadas no arquivo visual. Alterne entre leitura e edição. **Salvar sistema** grava todas as abas. Só o criador do sistema pode editá-lo.
- A opção em **Regras** permite compartilhar apenas o texto dessa aba com os integrantes de todas as salas do sistema. Por padrão, fica desmarcada. Depois de salvar, os participantes podem abrir o pergaminho no topo da sala. Para ler novas alterações, feche e abra o pergaminho novamente.

## Testar sem servidor

Abra a prévia portátil no navegador. Ela usa um perfil de demonstração e dados locais. O navegador pode impedir a persistência em arquivos HTML. A prévia não se conecta à conta real nem disponibiliza convites ou jogo em grupo. Exporte o JSON do mapa para transferi-lo ao site ou fazer uma cópia. Outros dados da demonstração não são enviados ao servidor.

## Preparar um mapa

1. Na página inicial, escolha **Criar mapa**. Também dá para abrir o HTML da oficina em um navegador. A oficina é individual e começa com cinco peças de exemplo. As salas online começam sem peças.
2. Em **Mapa → Novo mapa**, escolha um nome, a quantidade de colunas e linhas (de 6 a 60 em cada direção) e o fundo. Para manter as peças e só mudar o cenário, use **Configurar mapa**.
3. Escolha **Ruínas**, **Pergaminho**, **Noite**, um dos nove terrenos ou uma imagem JPG, PNG ou WebP de até 16 MB. Ao enviar uma imagem na criação, confira a proporção proposta. Uma grade de 24 × 16 funciona para uma imagem 3:2. A imagem ocupa a grade inteira.
4. Use o pincel para pintar casas. Toque de novo no pincel para mudar o terreno ou o tamanho. O lápis desenha caminhos. A borracha remove um traço inteiro quando você toca nele ou revela o fundo das casas que você pintar.
5. Em **Tokens → Novo token**, defina nome, tamanho, figura e cor de destaque. Na sala é possível copiar o nome e a foto de uma das suas fichas. A ficha original permanece privada. Apenas o nome escolhido e a imagem do token vão para o mapa. Há um limite de 50 tokens por cena.
6. Volte à seta para mover uma peça e toque nela para editar ou remover. O ímã alterna entre movimento livre e encaixe. Com o token em foco, as setas do teclado movem uma casa. Os botões + e – ou a roda do mouse controlam o zoom. Arraste o fundo para percorrer o mapa ampliado.
7. **Mapa → Exportar** gera um JSON com cenário, pinturas, desenhos e peças. Use **Mapa → Importar** para reabrir o arquivo na oficina ou na sala. A versão local tenta guardar a última cena no navegador. O site usa uma chave por conta. Para continuar um mapa preparado na versão antiga da oficina, abra a oficina sem entrar na conta, exporte a cena e importe o JSON depois de entrar. Essa cópia pode sumir ao limpar os dados ou mudar de equipamento. Guarde o JSON.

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
| `src/App.jsx`, `src/oficinas/` | Rotas, perfil, biblioteca e oficinas |
| `server/oficinas.js`, `migrations/005_oficinas.sql` | Dados do perfil, seções, modelos e edição de sistemas |
| `src/mesa/figuras/`, `public/cenarios/` | Personagens PNG e fundos da interface |
| `src/mesa/Mesa.jsx`, `Tabuleiro.jsx`, `paineis.jsx` | Sala, ferramentas, coordenadas, importação e controles de personalização |
| `src/mesa/exemplo.js`, `arte.js` e `atlas/` | Exemplo local, ruínas, terrenos e figuras |
| `src/mesa/rede.js`, `server/mapas.js` | Sincronização, recuperação de estado e persistência |
| `shared/mapa.js` | Validação dos campos e regras de atualização usadas em cliente e servidor |
| `migrations/004_mapas.sql` | Tabela da cena por sala |

`npm run mostruario` gera a prévia individual completa. `npm run previa` gera apenas o editor de mapas portátil. As licenças das fontes e dos componentes distribuídos na prévia ficam também em `public/creditos.txt`.
