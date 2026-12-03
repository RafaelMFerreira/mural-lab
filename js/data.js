/* Notas de exemplo reproduzidas dos prints. Conteúdo em blocos estruturados.
   Tipos de bloco: h1 | h2 | label | p | table | checklist | ol | ul | code | dialogue | verbs | quote | callout | cards | symbols | divider
   Texto inline aceita HTML simples: <b> <i> <mark> <s> <code> <a> <small> <br> */
(function (M) {
  const COLORS = {
    green:  { tape: '#9fd69a', ink: '#173a17', accent: '#4f8a4a', soft: 'rgba(120,190,110,.22)' },
    sand:   { tape: '#dcc7ae', ink: '#4a3424', accent: '#8a6a4c', soft: 'rgba(190,160,125,.22)' },
    pink:   { tape: '#f4c3cf', ink: '#6b2338', accent: '#c0566f', soft: 'rgba(235,140,165,.2)' },
    yellow: { tape: '#f6d54a', ink: '#3a2f04', accent: '#b49412', soft: 'rgba(240,205,60,.22)' },
    blue:   { tape: '#cbd9e7', ink: '#1d2c3d', accent: '#4f78a8', soft: 'rgba(110,150,205,.2)' },
  };

  const verb = (jp, tags, use, examples = [], open = false) => ({ jp, tags, use, examples, open });
  const ex = (jp, pt) => ({ jp, pt });

  M.NOTES = [
    {
      id: 'custom',
      title: 'Notas customizáveis!',
      color: 'green', theme: 'dark',
      category: 'Trabalho', folder: 'Desenvolvimento', board: 'Mural',
      tags: ['Referência', 'Formatação'],
      created: '11 nov 2026', updated: 'há 3 dias', due: null,
      blocks: [
        { t: 'h1', text: 'O que temos?' },
        { t: 'label', text: '1. Tabelas' },
        { t: 'table', cols: ['Nome', 'Sobrenome', 'Idade'], rows: [['Saboru', 'Gojo', 'Infinito'], ['Igor', 'Soler', '24']] },
        { t: 'label', text: '2. Checklists' },
        { t: 'checklist', items: [{ text: 'Trabalhar', done: false }, { text: '2 tarefas feitas', done: true }] },
        { t: 'label', text: '3. Links' },
        { t: 'p', html: 'Esse é um <a href="#" class="ln-note">Exemplo de nota</a> de nota linkado.<br>Esse <a href="#" class="ln-ext">site</a> é bom, hein!' },
        { t: 'label', text: '4. Listas numeradas' },
        { t: 'ol', items: [{ html: 'Maçã' }, { html: 'Banana' }, { html: 'Goiaba' }] },
        { t: 'label', text: '5. Bulletpoints' },
        { t: 'ul', items: ['Igor', 'Soler', 'Cavalcanti'] },
        { t: 'label', text: '6. Estilos de texto' },
        { t: 'p', html: 'Tem texto em <b>negrito</b>, <i>itálico</i>, em <mark>destaque</mark>, <s>riscado</s> e até <code>código</code>' },
        { t: 'label', text: '7. Símbolos' },
        { t: 'symbols', items: ['→', '←', '⇒', '✓', '✗', '★', '♥', '⚠', '①', '②', '③', '∞'] },
        { t: 'label', text: '8. Outros!' },
        { t: 'quote', html: 'Anotar é pensar duas vezes: uma quando escreve, outra quando relê.' },
        { t: 'callout', tone: 'tip', html: '<b>Dica:</b> segure <code>Shift</code> ao arrastar uma nota para duplicá-la no mural.' },
        { t: 'divider' },
        { t: 'label', text: '9. Cards' },
        { t: 'cards', items: [
          { title: 'Ideias', text: 'Modo leitura com fonte maior para estudos.', color: 'yellow' },
          { title: 'Pendências', text: 'Revisar notas antigas de Japonês.', color: 'pink' },
          { title: 'Feito', text: 'Mural com abas por categoria.', color: 'green' },
        ] },
      ],
    },
    {
      id: 'passos',
      title: 'Passos para criar tarefas com o claude',
      color: 'sand', theme: 'light',
      category: 'Trabalho', folder: 'Processos', board: 'Mural',
      tags: ['Processo', 'IA'],
      created: '11 nov 2026', updated: 'ontem', due: null,
      blocks: [
        { t: 'label', text: 'Criar tarefas em 5 etapas', toc: false },
        { t: 'ol', items: [
          { html: 'Usuário deverá detalhar muito bem a meta final do projeto <i>(o "sonho")</i> para o claude. Nesta etapa o usuário deverá falar todas as regras de negócio, comportamentos, sentimentos e features que deseja que o sistema final tenha.' },
          { html: 'Pedir para o claude passar pelo código de forma cuidadosa para identificar os problemas, soluções e etapas para implementar a visão final do projeto. Esta etapa deverá ter cuidado para sempre levar em consideração os subsistemas do projeto e não planejar nenhuma alteração sem considerar o comportamento do resto do sistema.<br>Use o <code>/code-review mid</code> para identificar problemas com o plano.' },
          { html: 'Separar o plano em tarefas, priorizando entregáveis revisáveis, evitando criar uma cadeia de tarefas que dependem uma da outra.<br>Priorizar a separação de uma tarefa entre back, front (mock) e união entre front e back ao invés de tarefas intermediárias que só fariam sentido depois de se juntar.<br><b>Exemplo do que NÃO quero:</b><br>1. "Criar e implementar filtros na tela"; 2. "Criar e implementar relatório na tela com filtros"; 3. "Funcionalidade de enviar a tabela filtrada por email"<br><b>Exemplo do que QUERO:</b><br>1. "Planejar e implementar back para uma tela com filtros, relatório e envio"; 2. "Planejar e implementar front para uma tela com filtros, relatório e envio"; 3. "Unir back e front da tela".',
            blocks: [{ t: 'p', html: '<mark>Não é necessário separar TODA tarefa entre FRONT e BACK, apenas as tão grandes que já teriam que ser divididas de qualquer forma.</mark>' }] },
          { html: 'Rodar um <code>/code-review high</code> no planejamento para identificar falhas, inconsistências e más práticas no planejamento e corrigi-las nas tarefas' },
          { html: 'Publicar as tarefas no runrun.it' },
        ] },
      ],
    },
    {
      id: 'conversa',
      title: 'Conversa 41',
      subtitle: 'Então, Forma passada de adjetivos, Um pouco, Leite',
      color: 'pink', theme: 'light',
      category: 'Japonês', folder: 'Conversas', board: 'Estudos',
      tags: ['N5', 'Diálogo'],
      created: '06 dez 2026', updated: 'hoje', due: null,
      blocks: [
        { t: 'h2', text: 'O Diálogo' },
        { t: 'dialogue', people: { a: 'ミカちゃん', b: 'ソウタくん' }, lines: [
          { s: 'a', jp: 'ソウタくん、おはよう！昨日のパーティー、どうだった？', pt: 'Souta, bom dia! Como foi a festa de ontem?' },
          { s: 'b', jp: 'おはよう。よかったよ！ピザもケーキもおいしかった。でも、ケーキはちょっと小さかったよ。', pt: 'Bom dia. Foi boa! A pizza e o bolo estavam gostosos. Mas o bolo era um pouco pequeno.' },
          { s: 'a', jp: '本当？私も行きたかった！昨日は、朝からアパートで休んでいたよ。', pt: 'Sério? Eu também queria ter ido! Ontem fiquei descansando no apartamento desde cedo.' },
          { s: 'b', jp: '大丈夫？じゃあ、今日はここで何か食べよう！ミカちゃんは何が飲みたい？', pt: 'Você está bem? Então hoje vamos comer algo aqui! O que você quer beber, Mika?' },
          { s: 'a', jp: 'ありがとう！じゃあ、ミルクがちょっと入ったコーヒーがいい。', pt: 'Obrigada! Então, quero um café com um pouco de leite.' },
          { s: 'b', jp: '私は水にするよ。昨日のパーティーで、ビールをたくさん飲んだから。', pt: 'Eu vou de água. Bebi muita cerveja na festa de ontem.' },
          { s: 'a', jp: 'このコーヒー、本当においしい！ソウタくんも、ちょっと飲む？', pt: 'Esse café está muito bom! Souta, quer um pouco?' },
          { s: 'b', jp: 'ううん、大丈夫。でも、あのチョコレートのケーキが、ちょっとほしくなった。', pt: 'Não, tudo bem. Mas fiquei com vontade daquele bolo de chocolate.' },
          { s: 'a', jp: 'ケーキ、昨日も食べたよね？…じゃあ、二人で一つ食べよう！', pt: 'Você comeu bolo ontem também, né? …Então vamos dividir um!' },
        ] },
        { t: 'h2', text: 'Vocabulário' },
        { t: 'table', cols: ['Palavra', 'Leitura', 'Significado'], rows: [
          ['小さい', 'ちいさい', 'pequeno'], ['休む', 'やすむ', 'descansar'], ['飲む', 'のむ', 'beber'], ['ミルク', 'みるく', 'leite'], ['ちょっと', 'ちょっと', 'um pouco'],
        ] },
        { t: 'h2', text: 'Gramática' },
        { t: 'p', html: '<b>Adjetivos -い no passado:</b> troque o い final por <mark>かった</mark>. Ex.: 小さい → 小さ<mark>かった</mark>; おいしい → おいし<mark>かった</mark>.' },
        { t: 'p', html: '<b>じゃあ</b> = "então", usado para puxar uma decisão a partir do que o outro disse.' },
      ],
    },
    {
      id: 'deploy',
      title: 'Procedimentos de Deploy ViaPonto',
      color: 'yellow', theme: 'dark',
      category: 'Trabalho', folder: 'Deploy', board: 'Mural',
      tags: ['Deploy', 'Checklist'],
      created: '30 out 2026', updated: 'há 5 dias', due: '31 out 2026',
      blocks: [
        { t: 'h2', text: 'FRONT ou BACK' },
        { t: 'ol', items: [
          { html: 'Mergear branch <b>HML</b> na <b>MAIN</b>', children: [
            { html: 'Abrir o Gitlab' },
            { html: 'Criar um merge request do branch <b>HML</b> para <b>MAIN</b>' },
            { html: 'Nomear o MR <i>"Produção - Release: 31/10/2026"</i> <small>(mudar data)</small>' },
          ] },
          { html: 'Dar PULL na MAIN' },
          { html: 'Rodar <code>auto_deploy.py</code> <small>(consultar versão no portainer)</small>' },
          { html: 'Rodar migrations <small>(se houver)</small>', blocks: [
            { t: 'code', lang: 'PS', code: 'Update-Database -Context PontoDigitalContext -Project PontoDigital.Persistence -StartupProject PontoDigital.Api' },
          ] },
          { html: 'Rodar queries <small>(se houver)</small>' },
          { html: 'Atualizar versões no portainer' },
          { html: 'Clicar em UPDATE no portainer' },
        ] },
        { t: 'h2', text: 'Apple' },
        { t: 'ol', items: [
          { html: 'Inserir nova versão do app no banco de dados de <b>PROD</b>', children: [
            { html: 'Verificar qual é a versão mais atual do app na tabela <b>VersoesApp</b> (checar pela coluna <b>DISPOSITIVO</b> → <mark>1 = App; 3 = Totem</mark>)' },
            { html: 'Inserir nova linha com a versão atualizada <small>(mude o 0.0.0 para o valor da versão)</small>', blocks: [
              { t: 'code', lang: 'SQL', code: "INSERT INTO VersoesApp VALUES ('0.0.0', getdate(), 0, 0, 1)" },
            ] },
          ] },
          { html: 'Gerar build e enviar para apple', start0: true, children: [
            { html: 'Conectar na VM MacInCloud' },
            { html: 'Abrir VS Code do ViaPonto' },
            { html: 'Dar PULL na MAIN' },
            { html: 'Aumentar número de versão e build no <code>pubspec.yaml</code>' },
            { html: 'Rodar <code>flutter build ipa --release</code>' },
            { html: 'Enviar o <code>.ipa</code> pelo Transporter' },
          ] },
        ] },
        { t: 'h2', text: 'Android' },
        { t: 'ol', items: [
          { html: 'Aumentar versão e build no <code>pubspec.yaml</code>' },
          { html: 'Gerar o bundle', blocks: [{ t: 'code', lang: 'BASH', code: 'flutter build appbundle --release' }] },
          { html: 'Subir o <code>.aab</code> no Google Play Console' },
          { html: 'Enviar para revisão na trilha de <b>Produção</b>' },
        ] },
      ],
    },
    {
      id: 'iku',
      title: '行く → Ir',
      color: 'blue', theme: 'light',
      category: 'Japonês', folder: 'Estudo de verbos', board: 'Estudos',
      tags: ['Verbos', 'N5'],
      created: '22 nov 2026', updated: 'há 1 semana', due: null,
      blocks: [
        { t: 'h2', text: 'Tempos básicos' },
        { t: 'verbs', items: [
          verb('行く', 'Presente/Futuro · Informal · Afirmativo', 'Forma de dicionário. Usada entre amigos e família, ou dentro de frases.', [ex('明日、学校に<mark>行く</mark>。', 'Amanhã <mark>vou</mark> à escola.')]),
          verb('行きます', 'Presente/Futuro · Polido · Afirmativo', 'Versão polida de 行く. Padrão para falar com desconhecidos, no trabalho ou em lojas.', [ex('毎朝、駅に<mark>行きます</mark>。', 'Todas as manhãs <mark>vou</mark> à estação.')]),
          verb('行かない', 'Presente/Futuro · Informal · Negativo', 'Negação informal. Também vira convite quando perguntado: 行かない？ = "Vamos?"', [ex('今日は<mark>行かない</mark>。', 'Hoje <mark>não vou</mark>.')]),
          verb('行きません', 'Presente/Futuro · Polido · Negativo', 'Versão polida de 行かない. Serve para recusar um convite ou informar que não vai, mantendo a educação.', [
            ex('日曜日は会社に<mark>行きません</mark>。', 'Aos domingos <mark>não vou</mark> à empresa.'),
            ex('すみません、今回のパーティーには<mark>行きません</mark>。', 'Desculpe, desta vez <mark>não vou</mark> à festa.'),
          ], true),
          verb('行った', 'Passado · Informal · Afirmativo', 'Passado informal. Exceção: não segue a regra 行いた, vira 行った.', [ex('昨日、映画に<mark>行った</mark>。', 'Ontem <mark>fui</mark> ao cinema.')]),
          verb('行きました', 'Passado · Polido · Afirmativo', 'Passado polido.', [ex('先週、京都に<mark>行きました</mark>。', 'Semana passada <mark>fui</mark> a Quioto.')]),
          verb('行かなかった', 'Passado · Informal · Negativo', 'Passado negativo informal.', [ex('雨だったから、<mark>行かなかった</mark>。', 'Como choveu, <mark>não fui</mark>.')]),
          verb('行きませんでした', 'Passado · Polido · Negativo', 'Passado negativo polido.', [ex('昨日は会議に<mark>行きませんでした</mark>。', 'Ontem <mark>não fui</mark> à reunião.')]),
        ] },
        { t: 'h2', text: 'Forma -te' },
        { t: 'verbs', items: [
          verb('行って', 'Forma -te · Conectiva · Pedido informal', 'Liga ações em sequência ou faz um pedido direto.', [ex('コンビニに<mark>行って</mark>、パンを買った。', '<mark>Fui</mark> à loja de conveniência e comprei pão.')]),
          verb('行っている', 'Forma -te + いる · Estado', 'Indica que a pessoa foi e ainda está lá.', [ex('兄は東京に<mark>行っている</mark>。', 'Meu irmão <mark>está</mark> em Tóquio.')]),
          verb('行ってください', 'Forma -te + ください · Pedido polido', 'Pedido educado: "por favor, vá".', [ex('先に<mark>行ってください</mark>。', 'Por favor, <mark>vá</mark> na frente.')]),
        ] },
        { t: 'h2', text: 'Desejativa' },
        { t: 'verbs', items: [
          verb('行きたい', 'Desejo · Informal · Afirmativo', 'Expressa vontade própria de ir.', [ex('日本に<mark>行きたい</mark>！', '<mark>Quero ir</mark> ao Japão!')]),
          verb('行きたくない', 'Desejo · Informal · Negativo', 'Não ter vontade de ir.', [ex('今日は学校に<mark>行きたくない</mark>。', 'Hoje <mark>não quero ir</mark> à escola.')]),
        ] },
        { t: 'h2', text: 'Formas modais e vozes verbais' },
        { t: 'verbs', items: [
          verb('行ける', 'Potencial', 'Conseguir ir / poder ir.', [ex('明日なら<mark>行ける</mark>よ。', 'Se for amanhã, <mark>consigo ir</mark>.')]),
          verb('行かせる', 'Causativa', 'Fazer ou deixar alguém ir.', [ex('子どもを塾に<mark>行かせる</mark>。', '<mark>Mandar</mark> a criança para o cursinho.')]),
          verb('行かれる', 'Passiva · Honorífica', 'Forma respeitosa ao falar de superiores.', [ex('社長はもう<mark>行かれました</mark>。', 'O presidente já <mark>foi</mark>.')]),
        ] },
        { t: 'h2', text: 'Condicionais' },
        { t: 'verbs', items: [
          verb('行けば', 'Condicional -ba', 'Hipótese geral: "se for…".', [ex('早く<mark>行けば</mark>、間に合う。', '<mark>Se for</mark> cedo, dá tempo.')]),
          verb('行ったら', 'Condicional -tara', 'Quando/se acontecer: "quando for…".', [ex('駅に<mark>行ったら</mark>、電話して。', '<mark>Quando chegar</mark> à estação, me ligue.')]),
          verb('行くなら', 'Condicional -nara', 'Baseado no que o outro disse: "se você vai…".', [ex('京都に<mark>行くなら</mark>、お寺を見て。', '<mark>Se você vai</mark> a Quioto, veja os templos.')]),
        ] },
      ],
    },
  ];

  M.COMMENTS = [
    { who: 'Você', when: 'há 2 dias', text: 'Revisar esta nota antes da próxima sexta.' },
    { who: 'Bia', when: 'ontem', text: 'Adicionei um exemplo novo, dá uma olhada depois!' },
  ];

  M.COLORS = COLORS;
})(window.M = window.M || {});
