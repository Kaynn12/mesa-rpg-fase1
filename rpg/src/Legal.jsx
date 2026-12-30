const CONTATO = 'suportt12@myyahoo.com'
const PAGINAS = {
  privacidade: [
    'Política de Privacidade',
    [
      [
        'Dados que coletamos',
        'E-mail, senha (guardada apenas em formato protegido) e um nome de exibição, que você pode editar no perfil. Ao conectar pelo Google ou Discord, recebemos seu nome e e-mail. Também guardamos as salas, participações, sistemas e personagens (com imagem, atributos, inventário e história) que você cria. Guardamos sua foto, capa, título, biografia, preferências, seções, itens, modelos de token e textos e imagens da biblioteca quando você os salva. O mapa ativo, imagens enviadas, desenhos e tokens de cada sala ficam no servidor. A oficina salva uma cópia local no navegador quando o armazenamento está disponível. O endereço IP é usado para limitar tentativas de acesso e pode constar em registros técnicos da hospedagem.',
      ],
      [
        'Para que usamos',
        'Para criar e proteger sua conta e fazer o site funcionar. Não vendemos dados nem exibimos anúncios.',
      ],
      [
        'Cookies',
        'Usamos cookies necessários para manter você conectado e proteger a conexão com Google e Discord.',
      ],
      [
        'Serviços de terceiros',
        'Render (hospedagem), Neon (banco de dados, nos Estados Unidos), e, se você escolher, Google e Discord (acesso).',
      ],
      [
        'O que os outros veem',
        'Os participantes de uma sala veem seu nome e se você está presente. Se o dono do sistema permitir, os participantes podem ler as regras. Todos os membros da sala podem ver, editar e exportar o mapa e os tokens, incluindo as imagens compartilhadas.',
      ],
      [
        'Seus direitos',
        'Conforme a LGPD, você pode pedir acesso, correção ou exclusão dos seus dados. Os dados são mantidos enquanto a conta existir. Contato: ' +
          CONTATO,
      ],
    ],
  ],
  termos: [
    'Termos de Serviço',
    [
      [
        'O serviço',
        'Plataforma para jogar RPG online, em que Mestre e jogadores dividem uma sala. Ao criar uma conta, você aceita estes termos.',
      ],
      [
        'Sua conta',
        'Informe dados verdadeiros e proteja sua senha. Menores de 18 anos devem ter autorização de um responsável.',
      ],
      [
        'Conduta',
        'Não publique conteúdo ilegal, ofensivo ou que viole direitos de terceiros. Não tente invadir, sobrecarregar ou burlar o site.',
      ],
      [
        'Seu conteúdo',
        'O que você cria continua sendo seu. Você autoriza o site a armazenar e exibir esse conteúdo aos participantes.',
      ],
      [
        'Salas e contas',
        'O Mestre pode remover participantes. Contas que descumpram estes termos podem ser suspensas.',
      ],
      [
        'Disponibilidade',
        'O site está em desenvolvimento e pode mudar, ficar fora do ar ou perder dados. Guarde cópias do que for importante.',
      ],
      ['Mudanças e contato', 'Estes termos podem ser atualizados nesta página. Contato: ' + CONTATO],
    ],
  ],
}
export default function Legal({ tipo }) {
  const [titulo, partes] = PAGINAS[tipo]
  return (
    <article>
      <h1>{titulo}</h1>
      <p className="fraco">Última atualização: dezembro de 2026.</p>
      {partes.map(([h, t]) => (
        <section key={h}>
          <h2>{h}</h2>
          <p>{t}</p>
        </section>
      ))}
    </article>
  )
}
