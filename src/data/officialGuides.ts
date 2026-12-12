import { DJ_MEDIA_ASSETS } from './assets';

export interface OfficialGuide {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  createdAt: number;
  dataPublicacaoOriginal: number;
  dataUltimaAtualizacao?: number;
  author: string;
  authors: string[];
  authorId: string;
  slug: string;
  slugHistory?: string[];
  category: string;
  status: 'published' | 'draft' | 'subscriber';
  visible: boolean;
  type: 'guide';
  tags: string[];
  hashtags: string[];
  keywords: string;
  seoTitle: string;
  seoDescription: string;
  seoNoindex?: boolean;
  relatedPosts: string[];
  geoRegion: string;
  geoPlacename: string;
  geoPosition: string;
  geoAddress: string;
  likes: number;
  views: number;
  isOfficialDefault?: boolean;
  forceOfficialOverride?: boolean;
}

const REMOVED_LEGACY_IDS = [
  '_schema_init',
  '_init',
  'EvYkmZM2gsLSPEIAwRtG',
  'jrZZ2F3SBwG1pB4q4HJi',
  'Pn4LRVQlrHObQQVBnXsN',
  'upgrade-guia-primeira-vez',
  'upgrade-guia-boys-interativos',
  'upgrade-guia-estrutura-400m2',
];

const REMOVED_LEGACY_TITLE_TERMS = [
  'TOYS E ACESSÓRIOS',
  'BENEFÍCIOS MEMBROS',
  'O BDSM E A CLASSIFICAÇÃO',
  'CLUBE SOHO',
  'UPGRADE BOYS',
  '400M²',
];

const CLUB_PHOTOS = {
  bar: 'https://static.wixstatic.com/media/02c8e0_f3e6990e6f6a467492de2636e942a4df~mv2.jpg',
  lounge: 'https://static.wixstatic.com/media/02c8e0_1d05953a9013479f9955feb60a3e0ff0~mv2.jpg',
  social: 'https://static.wixstatic.com/media/02c8e0_0e33b56e4a34448aa14c443394f9918b~mv2.jpg',
  saunaSeca: 'https://static.wixstatic.com/media/02c8e0_d33212751696481c8799745d56313db1~mv2.jpg',
  saunaVapor: 'https://static.wixstatic.com/media/02c8e0_8e6915207e8b4599b10e868970ca2812~mv2.jpg',
  darkRoom: 'https://static.wixstatic.com/media/02c8e0_055b43fa8ea24c1a91a252c3e2341fcf~mv2.jpg',
  sling: 'https://static.wixstatic.com/media/02c8e0_4bf1e8b5448a4b5e941539840ede0c44~mv2.jpg',
  corredorNeon: 'https://static.wixstatic.com/media/02c8e0_7a97b0cadd6c490199da86f839632b9e~mv2.jpg',
  entrada: 'https://static.wixstatic.com/media/02c8e0_101d7656d17447b48fa86f448c86c89e~mv2.jpg',
  massagem: 'https://static.wixstatic.com/media/02c8e0_818ef746528c480face6535e160f9c9f~mv2.jpg',
};

const DEFAULT_GEO = {
  geoRegion: 'BR-DF',
  geoPlacename: 'Brasília, Setor Comercial Sul',
  geoPosition: '-15.7975;-47.8898',
  geoAddress: 'SCS QD 5 BLOCO A, Loja 18, Ed. Nicolas Caminha, Brasília - DF, CEP 70305-919',
};

export const OFFICIAL_UPGRADE_GUIDES: OfficialGuide[] = [
  // 1. PROGRAMAÇÃO 2026/27
  {
    id: 'soho-nova-programacao',
    slug: 'programacao-2026-27-clube-soho-brasilia',
    slugHistory: ['mudanca-a-vista-clube-soho-anuncia-nova-programacao', 'programacao-2026-27'],
    title: 'Programação 2026/27: A Nova Era de Eventos do Clube Soho em Brasília',
    excerpt:
      'Sete dias por semana, sete identidades únicas: conheça a Programação 2026/27 do Clube Soho com Segundona, RELAXXX, Karalhoke, Quintas Intenções e o fim de semana oficial do Clube dos Cuecas.',
    imageUrl: CLUB_PHOTOS.bar,
    createdAt: new Date('2026-12-11T10:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2024-10-01T14:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho',
    authors: ['Portal Clube Soho'],
    authorId: 'admin',
    category: 'PROGRAMAÇÃO 2026/27',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: [
      'Programação 2026/27',
      'Clube dos Cuecas',
      'Agenda Semanal',
      'Sauna Masculina Brasília',
      'Eventos DF',
    ],
    hashtags: ['#Programacao2026', '#ClubeSoho', '#ClubeDosCuecas', '#AgendaSoho', '#Brasilia'],
    keywords:
      'programação 2026 27 clube soho, agenda semanal clube soho brasília, clube dos cuecas, segundona, relaxxx, karalhoke, quintas intenções, sexta hot, domingayra, sauna gay brasília',
    seoTitle: 'Programação 2026/27 do Clube Soho | Eventos em Brasília',
    seoDescription:
      'Confira a Programação 2026/27 do Clube Soho em Brasília: eventos diários a partir das 15h, Clube dos Cuecas, DJs, Interativos, Karaokê, Bingo e Massagens.',
    seoNoindex: false,
    relatedPosts: [
      'soho-novo-posicionamento',
      'soho-trends-dj-nicolas-magalhaes',
      'soho-trends-dj-junior-k',
    ],
    ...DEFAULT_GEO,
    likes: 118,
    views: 980,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">O <strong>Clube Soho</strong> inaugura sua temporada mais quente e completa em Brasília! A <strong>Programação 2026/27</strong> foi desenhada para transformar cada dia da semana em uma experiência sob medida — combinando bem-estar, descontração, música, paquera e muita intensidade no coração do <strong>Setor Comercial Sul</strong>.</p>

      <p>Abrindo todos os dias a partir das <strong>15h</strong> (com entrada permitida até 1 hora antes do fechamento), você escolhe o ritmo perfeito para o seu momento: do relaxamento nas saunas e happy hour de segunda a quinta às noites pulsantes com <strong>DJs residentes e Boys Interativos</strong> no selo oficial <strong>Clube dos Cuecas</strong> de sexta a domingo.</p>

      <div class="soho-photo-grid-2">
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.bar}" alt="Bar Principal do Clube Soho em Brasília" />
          <div class="soho-photo-caption">Bar Principal &bull; Drinks, Combos e Happy Hour</div>
        </div>
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.lounge}" alt="Lounge Social do Clube Soho" />
          <div class="soho-photo-caption">Lounge Social &bull; Conforto, Música e Conexões</div>
        </div>
      </div>

      <span class="soho-kicker">Segunda a Quinta &bull; A Partir das 15h</span>
      <h2>Grade Semanal Oficial 2026/27</h2>
      <p>Durante a semana, cada dia ganhou cor temática, atmosfera própria e <strong>R$ 10 de desconto garantido</strong> para quem compra o ingresso antecipado pelo site:</p>

      <div class="soho-schedule-grid">
        <div class="soho-day-card no-neon">
          <div>
            <div class="soho-day-top">
              <span class="soho-day-badge">
                <span class="soho-color-dot" style="background-color:#3B82F6; box-shadow:0 0 10px #3B82F6;"></span>
                Segunda-feira
              </span>
              <span class="soho-day-hours">15h às 22h</span>
            </div>
            <div class="soho-day-title">Segundona</div>
            <div class="soho-day-theme">Tema Retrô &bull; Karaokê + Open de 1h</div>
            <p class="soho-day-desc">Comece a semana sem estresse! Curta clima retrô, saunas, massagens, <strong>Karaokê</strong> e <strong>rodadas de cerveja e refrigerante liberadas das 19h às 20h</strong>.</p>
          </div>
          <div class="soho-price-row">
            <span class="soho-price-antecipado">Antecipado: R$ 40</span>
            <span class="soho-price-balcao">Balcão: R$ 50</span>
          </div>
        </div>

        <div class="soho-day-card no-neon">
          <div>
            <div class="soho-day-top">
              <span class="soho-day-badge">
                <span class="soho-color-dot" style="background-color:#22C55E; box-shadow:0 0 10px #22C55E;"></span>
                Terça-feira
              </span>
              <span class="soho-day-hours">15h às 22h</span>
            </div>
            <div class="soho-day-title">RELAXXX</div>
            <div class="soho-day-theme">Tema Colegial / Universitários &bull; Happy Hour</div>
            <p class="soho-day-desc">Atmosfera leve, público misto com forte presença universitária e o tradicional <strong>Happy Hour das 18h às 20h</strong> para relaxar no vapor e fazer novas conexões.</p>
          </div>
          <div class="soho-price-row">
            <span class="soho-price-antecipado">Antecipado: R$ 40</span>
            <span class="soho-price-balcao">Balcão: R$ 50</span>
          </div>
        </div>

        <div class="soho-day-card no-neon">
          <div>
            <div class="soho-day-top">
              <span class="soho-day-badge">
                <span class="soho-color-dot" style="background-color:#A855F7; box-shadow:0 0 10px #A855F7;"></span>
                Quarta-feira
              </span>
              <span class="soho-day-hours">15h às 23h</span>
            </div>
            <div class="soho-day-title">Karalhoke</div>
            <div class="soho-day-theme">Tema Musical &bull; Karaokê + Happy Hour</div>
            <p class="soho-day-desc">A quarta-feira mais animada do DF! Solte a voz no karaokê, aproveite o <strong>Happy Hour das 18h às 20h</strong> no bar e curta toda a casa aberta até as 23h.</p>
          </div>
          <div class="soho-price-row">
            <span class="soho-price-antecipado">Antecipado: R$ 40</span>
            <span class="soho-price-balcao">Balcão: R$ 50</span>
          </div>
        </div>

        <div class="soho-day-card no-neon">
          <div>
            <div class="soho-day-top">
              <span class="soho-day-badge">
                <span class="soho-color-dot" style="background-color:#EAB308; box-shadow:0 0 10px #EAB308;"></span>
                Quinta-feira
              </span>
              <span class="soho-day-hours">15h às 23h</span>
            </div>
            <div class="soho-day-title">Quintas Intenções</div>
            <div class="soho-day-theme">Tema Ursos &bull; Happy Hour até 20h</div>
            <p class="soho-day-desc">O ponto de encontro oficial da comunidade ursina, peludos, barbudos e admiradores em Brasília, com <strong>Happy Hour das 18h às 20h</strong> e clima quente até as 23h.</p>
          </div>
          <div class="soho-price-row">
            <span class="soho-price-antecipado">Antecipado: R$ 40</span>
            <span class="soho-price-balcao">Balcão: R$ 50</span>
          </div>
        </div>
      </div>

      <div class="soho-cuecas-showcase no-neon">
        <div class="soho-cuecas-header">
          <span class="soho-cuecas-pill">Selo Oficial de Fim de Semana</span>
          <h3>CLUBE DOS CUECAS &bull; SEXTA, SÁBADO E DOMINGO</h3>
          <p>Quando chega sexta-feira, a temperatura sobe no Clube Soho! Três noites consecutivas com casa cheia, pista pulsante, DJs residentes, performances e interação sem limites.</p>
        </div>

        <div class="soho-cuecas-grid">
          <div class="soho-day-card no-neon">
            <div>
              <div class="soho-day-top">
                <span class="soho-day-badge">
                  <span class="soho-color-dot" style="background-color:#F97316; box-shadow:0 0 10px #F97316;"></span>
                  Sexta-feira
                </span>
                <span class="soho-day-hours">15h às 00h</span>
              </div>
              <div class="soho-day-title">Sexta Hot</div>
              <div class="soho-day-theme">Bingo Recreativo + Interativo</div>
              <p class="soho-day-desc">Abre o fim de semana do Clube dos Cuecas com nosso consagrado bingo premiado, brincadeiras quentes e muita sedução.</p>
            </div>
            <div class="soho-price-row">
              <span class="soho-price-antecipado">Antecipado: R$ 50</span>
              <span class="soho-price-balcao">Balcão: R$ 60</span>
            </div>
          </div>

          <div class="soho-day-card no-neon">
            <div>
              <div class="soho-day-top">
                <span class="soho-day-badge">
                  <span class="soho-color-dot" style="background-color:#EF4444; box-shadow:0 0 10px #EF4444;"></span>
                  Sábado
                </span>
                <span class="soho-day-hours">15h às 23h59</span>
              </div>
              <div class="soho-day-title">Clube dos Cuecas</div>
              <div class="soho-day-theme">Balada Oficial &bull; DJs + Interativos</div>
              <p class="soho-day-desc">Nossa noite mais disputada! Pista fervendo até a meia-noite com DJs residentes, Boys Interativos, drinks especiais e energia máxima.</p>
            </div>
            <div class="soho-price-row">
              <span class="soho-price-antecipado">Antecipado: R$ 50</span>
              <span class="soho-price-balcao">Balcão: R$ 60</span>
            </div>
          </div>

          <div class="soho-day-card no-neon">
            <div>
              <div class="soho-day-top">
                <span class="soho-day-badge">
                  <span class="soho-color-dot" style="background-color:#EC4899; box-shadow:0 0 10px #EC4899;"></span>
                  Domingo
                </span>
                <span class="soho-day-hours">15h às 22h</span>
              </div>
              <div class="soho-day-title">Domingayra</div>
              <div class="soho-day-theme">Brasilidades, Pop, Funk &amp; House</div>
              <p class="soho-day-desc">Encerramento perfeito em altíssimo astral com DJ + Interativo, passinhos, paquera e descontração da tarde até a noite.</p>
            </div>
            <div class="soho-price-row">
              <span class="soho-price-antecipado">Antecipado: R$ 50</span>
              <span class="soho-price-balcao">Balcão: R$ 60</span>
            </div>
          </div>
        </div>
      </div>

      <div class="soho-photo-grid-3">
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.saunaSeca}" alt="Sauna Seca do Clube Soho Brasília" />
          <div class="soho-photo-caption">Sauna Seca &amp; Vapor</div>
        </div>
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.darkRoom}" alt="Labirinto Dark Room do Clube Soho" />
          <div class="soho-photo-caption">Labirinto &amp; Dark Room</div>
        </div>
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.sling}" alt="Área de Sling do Clube Soho" />
          <div class="soho-photo-caption">Área de Slings &amp; Cabines</div>
        </div>
      </div>

      <span class="soho-kicker">Experiência Completa</span>
      <h2>Estrutura, Massoterapia e Conforto Todos os Dias</h2>
      <p>Independentemente do dia escolhido, sua entrada libera acesso total aos ambientes do Clube Soho — sempre com higiene rigorosa, armários individuais com chave e preservativos à disposição:</p>

      <div class="soho-highlights-grid">
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Saunas &amp; Bem-Estar</div>
          <p class="soho-feature-desc">Sauna seca, sauna a vapor, duchas higiênicas e salas reservadas para <a href="/massagem">Massagens &amp; Ventosaterapia</a> a partir de R$ 120.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Cruising, Cabines &amp; Slings</div>
          <p class="soho-feature-desc">Labirinto dark room, cabines privativas, área de slings e iluminação cênica para explorar com total liberdade e discrição.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Bar Completo &amp; Happy Hour</div>
          <p class="soho-feature-desc">Drinks gelados, combos, cervejas e cardápio selecionado para brindar, conversar e esquentar o clima no lounge.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">DJs &amp; Elenco de Interativos</div>
          <p class="soho-feature-desc">Curadoria musical afiada e boys interativos no fim de semana do Clube dos Cuecas para manter a pista acesa.</p>
        </div>
      </div>

      <div class="soho-callout no-neon">
        <div class="soho-callout-title">Dica de Ouro para Economizar</div>
        <p>Comprando seu ingresso <strong>antecipado pelo site</strong>, você garante <strong>R$ 10 de desconto</strong> na entrada em qualquer dia da semana e agiliza seu acesso na recepção!</p>
      </div>

      <div class="soho-cta-box no-neon">
        <h3>Escolha Sua Próxima Noite no Clube Soho</h3>
        <p>Confira as datas atualizadas na Agenda Oficial ou reserve sua sessão de massagem para aproveitar a temporada 2026/27 ao máximo.</p>
        <div class="soho-cta-actions">
          <a href="/agenda" class="soho-btn">Ver Agenda Oficial</a>
          <a href="/massagem" class="soho-btn-outline">Agendar Massagem</a>
          <a href="/interativos" class="soho-btn-outline">Conhecer Interativos</a>
        </div>
      </div>
    `,
  },

  // 2. O NOVO POSICIONAMENTO DO CLUBE SOHO
  {
    id: 'soho-novo-posicionamento',
    slug: 'o-novo-posicionamento-do-clube-soho',
    title: 'O Novo Posicionamento do Clube Soho: Uma Revolução em Brasília',
    excerpt:
      'Mais do que uma sauna, um clube masculino completo no coração de Brasília: descubra como o Clube Soho une estrutura moderna, programação 2026/27, Clube dos Cuecas, bar, DJs e bem-estar.',
    imageUrl: CLUB_PHOTOS.lounge,
    createdAt: new Date('2026-12-10T18:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2024-10-01T18:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho',
    authors: ['Portal Clube Soho'],
    authorId: 'admin',
    category: 'DESTAQUE',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: [
      'Novo Posicionamento',
      'Clube Soho Brasília',
      'Sauna e Cruising Bar',
      'Inovação',
      'Entretenimento Masculino',
    ],
    hashtags: ['#ClubeSoho', '#NovoPosicionamento', '#EntretenimentoAdulto', '#BrasiliaDF'],
    keywords:
      'novo posicionamento clube soho, clube soho brasília, evaldo amorim, sérgio nascimento, melhor sauna gay brasília, cruising bar df, clube dos cuecas',
    seoTitle: 'O Novo Posicionamento do Clube Soho | Sauna e Clube no DF',
    seoDescription:
      'Conheça o novo posicionamento do Clube Soho em Brasília: estrutura moderna, eventos diários 2026/27, Clube dos Cuecas, DJs, bar, sauna e massagens.',
    seoNoindex: false,
    relatedPosts: [
      'soho-nova-programacao',
      'soho-sauna-masculina-beneficios',
      'soho-trends-dj-gutto-dancer',
    ],
    ...DEFAULT_GEO,
    likes: 104,
    views: 870,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">O <strong>Clube Soho</strong> redefiniu o padrão de entretenimento adulto masculino no Distrito Federal. Sob a gestão visionária dos sócios <strong>Evaldo Amorim</strong> e <strong>Sérgio Nascimento</strong>, a casa deixou definitivamente para trás a imagem antiga de sauna convencional para se consolidar como o <strong>clube masculino mais moderno, acolhedor e vibrante de Brasília</strong>.</p>

      <p>Localizado em ponto estratégico e discreto no <strong>Setor Comercial Sul (SCS Qd. 5, Bloco A, Loja 18)</strong>, o Clube Soho hoje combina o melhor de três mundos: <strong>bem-estar, vida noturna e liberdade com respeito</strong>.</p>

      <div class="soho-photo-grid-2">
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.entrada}" alt="Recepção e entrada do Clube Soho Brasília" />
          <div class="soho-photo-caption">Entrada Discreta &bull; Setor Comercial Sul</div>
        </div>
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.social}" alt="Área Social e de Convivência do Clube Soho" />
          <div class="soho-photo-caption">Área Social &bull; Clima Descontraído e Moderno</div>
        </div>
      </div>

      <span class="soho-kicker">Estrutura de Alto Padrão</span>
      <h2>Ambientes Pensados nos Mínimos Detalhes</h2>
      <p>Quem cruza as portas do Clube Soho percebe imediatamente o cuidado com cada detalhe. Iluminação cênica, climatização, limpeza constante e espaços planejados para entregar conforto e intensidade:</p>

      <div class="soho-highlights-grid">
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Bar Completo &amp; Lounge Social</div>
          <p class="soho-feature-desc">Drinks gelados, combos, cervejas, happy hour diário e um espaço convidativo para conversar, brindar e paquerar sem pressa.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Saunas &amp; Massoterapia</div>
          <p class="soho-feature-desc">Sauna seca, sauna a vapor e atendimento profissional em massagem relaxante, desportiva, esfoliante e ventosaterapia.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Dark Room, Cabines &amp; Slings</div>
          <p class="soho-feature-desc">Labirinto, cabines privativas e área de slings estruturados para quem busca aventura, privacidade e liberdade com segurança.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Privacidade &amp; Respeito Absolutos</div>
          <p class="soho-feature-desc">Proibição de celulares nas áreas internas, armários individuais com chave e regras claras para uma convivência leve e consensual.</p>
        </div>
      </div>

      <blockquote>
        <p>&ldquo;Mais do que um endereço tradicional em Brasília, o Clube Soho nasceu para ser um ponto de encontro livre, moderno e respeitoso — onde cada homem encontra o seu ritmo, seja para relaxar ou ferver na pista.&rdquo;</p>
        <cite>Gestão Clube Soho &bull; Brasília/DF</cite>
      </blockquote>

      <span class="soho-kicker">Identidade &amp; Programação</span>
      <h2>Comunicação Moderna e Um Espaço Feito Para Todos</h2>
      <p>O novo posicionamento também nasce da escuta ativa da comunidade. Com uma identidade visual marcante em tons escuros e neon, plataforma digital completa com compra antecipada e atendimento ágil no WhatsApp, o Soho aproxima o público com transparência e profissionalismo.</p>
      <p>Aqui, <strong>cada perfil tem seu dia e seu espaço</strong>: de segunda a quinta, o clima privilegia o relaxamento, o karaokê, o encontro dos ursos, o público universitário e o happy hour descontraído; de sexta a domingo, o selo <a href="/guias/programacao-2026-27-clube-soho-brasilia">Clube dos Cuecas</a> transforma o clube em uma verdadeira balada com bingo recreativo, DJs residentes de destaque e boys interativos.</p>

      <div class="soho-photo-grid-3">
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.corredorNeon}" alt="Corredores Neon do Clube Soho" />
          <div class="soho-photo-caption">Estética Neon Exclusiva</div>
        </div>
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.bar}" alt="Bar do Clube Soho em Brasília" />
          <div class="soho-photo-caption">Bar Revitalizado</div>
        </div>
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.massagem}" alt="Sala de Massagem do Clube Soho" />
          <div class="soho-photo-caption">Salas de Massagem</div>
        </div>
      </div>

      <div class="soho-cta-box no-neon">
        <h3>Venha Viver o Novo Clube Soho</h3>
        <p>Aberto todos os dias a partir das 15h no Setor Comercial Sul. Explore nossos espaços, conheça nossa história e garanta seu ingresso antecipado.</p>
        <div class="soho-cta-actions">
          <a href="/agenda" class="soho-btn">Ver Agenda Oficial</a>
          <a href="/galeria" class="soho-btn-outline">Explorar Galeria</a>
          <a href="/sobre" class="soho-btn-outline">Sobre o Clube</a>
        </div>
      </div>
    `,
  },

  // 3. SOHO TRENDS: DJ NICOLAS MAGALHÃES
  {
    id: 'soho-trends-dj-nicolas-magalhaes',
    slug: 'soho-trends-dj-nicolas-magalhaes',
    title: 'Soho Trends: DJ Nicolas Magalhães e a energia open format do Clube dos Cuecas',
    excerpt:
      'De ex-percussionista à cabine do Clube Soho: conheça a história inspiradora de DJ Nicolas Magalhães, sua estreia no Dia da Visibilidade Trans e os sets que marcam o Clube dos Cuecas.',
    imageUrl: DJ_MEDIA_ASSETS.nicolas.primary,
    createdAt: new Date('2026-12-08T19:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2025-03-10T18:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho • Soho Trends',
    authors: ['Portal Clube Soho • Soho Trends'],
    authorId: 'admin',
    category: 'SOHO TRENDS',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: [
      'Soho Trends',
      'DJ Nicolas Magalhães',
      'Clube dos Cuecas',
      'Open Format',
      'DJs Brasília',
    ],
    hashtags: ['#SohoTrends', '#DJNicolasMagalhaes', '#ClubeSoho', '#ClubeDosCuecas', '#Brasilia'],
    keywords:
      'dj nicolas magalhães, soho trends clube soho, dj residente clube soho brasília, clube dos cuecas dj, dj open format brasília',
    seoTitle: 'Soho Trends: DJ Nicolas Magalhães no Clube Soho Brasília',
    seoDescription:
      'Conheça DJ Nicolas Magalhães no Soho Trends: a trajetória do residente do Clube Soho que mistura pop, brasilidades, funk e house nas noites do Clube dos Cuecas.',
    seoNoindex: false,
    relatedPosts: [
      'soho-trends-dj-robi-santos',
      'soho-trends-dj-petter-rogs',
      'soho-nova-programacao',
    ],
    ...DEFAULT_GEO,
    likes: 82,
    views: 640,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">A coluna <strong>Soho Trends</strong> abre espaço para celebrar quem dá ritmo, alma e personalidade às noites do <strong>Clube Soho</strong>. Hoje o destaque é um dos nomes mais queridos e potentes das pick-ups de Brasília: <strong>DJ Nicolas Magalhães</strong>, residente que transforma cada edição do <strong>Clube dos Cuecas</strong> em uma jornada musical inesquecível.</p>

      <div class="soho-dj-profile-bar no-neon">
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Assinatura Sonora</span>
          <span class="soho-dj-stat-value">Open Format &bull; Pop, Funk, House e Brasilidades</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Estreia Marcante</span>
          <span class="soho-dj-stat-value">Dia da Visibilidade Trans (2019)</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Trajetória</span>
          <span class="soho-dj-stat-value">9 Estados Brasileiros + Argentina</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Instagram</span>
          <span class="soho-dj-stat-value">@djnicolasmagalhaes</span>
        </div>
      </div>

      <span class="soho-kicker">História &amp; Superação</span>
      <h2>A Volta à Música e Uma Estreia Histórica</h2>
      <p>Antes de comandar as pistas, a música já corria nas veias de Nicolas como percussionista em diversas bandas. Durante seu processo de transição como homem trans, ele viveu uma pausa necessária, mas nunca perdeu o elo com a arte.</p>

      <blockquote>
        <p>&ldquo;Passei três anos afastado da arte, mas minha conexão com a música nunca desapareceu.&rdquo;</p>
        <cite>DJ Nicolas Magalhães &bull; Residente Clube Soho</cite>
      </blockquote>

      <p>O reencontro com a noite veio atuando como bartender na tradicional Victoria House, em Brasília. Foi ali que um convite inesperado abriu as portas da cabine — e sua estreia oficial não poderia ser mais simbólica: no <strong>Dia da Visibilidade Trans, em 2019</strong>. O talento falou alto, seu trabalho viralizou nas redes sociais e, em mais de seis anos de estrada, Nicolas já levou seu som para <strong>nove estados brasileiros e até para a Argentina</strong>.</p>

      <figure class="no-neon">
        <img src="${DJ_MEDIA_ASSETS.nicolas.secondary}" alt="DJ Nicolas Magalhães no Clube Soho Brasília" />
        <figcaption>DJ Nicolas Magalhães &bull; Presença marcante nas noites do Clube dos Cuecas</figcaption>
      </figure>

      <span class="soho-kicker">Identidade na Cabine</span>
      <h2>Uma Linha do Tempo Musical nas Noites do Soho</h2>
      <p>Definido como um DJ <strong>open format</strong> de leitura afiadíssima, Nicolas costura <strong>pop, brasilidades, funk e house</strong> com naturalidade rara. Seus sets funcionam como uma verdadeira linha do tempo afetiva — passeando de ícones internacionais como <strong>Madonna e Britney Spears</strong> a tesouros da música brasileira como <strong>Gonzaguinha e Marisa Monte</strong>, sempre temperados por remixes exclusivos (incluindo um funk autoral inspirado em Cyndi Lauper que faz a pista explodir).</p>
      <p>Fora da cabine, suas referências passam por jazz, MPB e rock nacional — bagagem que se reflete na sensibilidade com que prepara cada apresentação pensando no público plural e vibrante do Clube Soho.</p>

      <div class="soho-cta-box no-neon">
        <h3>Acompanhe DJ Nicolas Magalhães</h3>
        <p>Siga o trabalho do artista no Instagram e confira as próximas noites do Clube dos Cuecas na Agenda Oficial do Soho.</p>
        <div class="soho-cta-actions">
          <a href="https://www.instagram.com/djnicolasmagalhaes/" target="_blank" rel="noopener noreferrer" class="soho-btn">Seguir @djnicolasmagalhaes</a>
          <a href="/agenda" class="soho-btn-outline">Ver Agenda do Soho</a>
        </div>
      </div>
    `,
  },

  // 4. SOHO TRENDS: DJ ROBI SANTOS
  {
    id: 'soho-trends-dj-robi-santos',
    slug: 'soho-trends-dj-robi-santos',
    title: 'Soho Trends: DJ Robi Santos — do balé clássico às batidas do Tribal House no Clube Soho',
    excerpt:
      'Formado no balé clássico e discípulo da escola do Tribal House brasileiro, DJ Robi Santos imprime precisão, brasilidade e percussão envolvente nas pistas do Clube Soho.',
    imageUrl: DJ_MEDIA_ASSETS.robi.primary,
    createdAt: new Date('2026-12-07T19:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2025-03-09T18:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho • Soho Trends',
    authors: ['Portal Clube Soho • Soho Trends'],
    authorId: 'admin',
    category: 'SOHO TRENDS',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['Soho Trends', 'DJ Robi Santos', 'Tribal House', 'Clube dos Cuecas', 'DJs Brasília'],
    hashtags: ['#SohoTrends', '#DJRobiSantos', '#TribalHouse', '#ClubeSoho', '#Brasilia'],
    keywords:
      'dj robi santos, soho trends clube soho, tribal house brasília, dj clube dos cuecas, djs residentes clube soho',
    seoTitle: 'Soho Trends: DJ Robi Santos | Tribal House no Clube Soho',
    seoDescription:
      'No Soho Trends, conheça DJ Robi Santos: a trajetória do balé clássico ao Tribal House com brasilidades que agita as pistas do Clube Soho em Brasília.',
    seoNoindex: false,
    relatedPosts: [
      'soho-trends-dj-nicolas-magalhaes',
      'soho-trends-dj-felipe-bach',
      'soho-nova-programacao',
    ],
    ...DEFAULT_GEO,
    likes: 76,
    views: 590,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">Na edição de hoje do <strong>Soho Trends</strong>, mergulhamos na trajetória singular de <strong>DJ Robi Santos</strong> — um artista que une disciplina clássica, sensibilidade musical apurada e a força hipnótica do <strong>Tribal House</strong> para incendiar as pistas do <strong>Clube Soho</strong> em Brasília.</p>

      <div class="soho-dj-profile-bar no-neon">
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Assinatura Sonora</span>
          <span class="soho-dj-stat-value">Tribal House + Brasilidades</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Formação Artística</span>
          <span class="soho-dj-stat-value">Balé Clássico &amp; Mentoria Anne Louise</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Referências</span>
          <span class="soho-dj-stat-value">Anne Louise, Kennedy Lisboa &amp; Nina Sabbah</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Instagram</span>
          <span class="soho-dj-stat-value">@djrobisantos</span>
        </div>
      </div>

      <span class="soho-kicker">Origens &amp; Disciplina</span>
      <h2>Do Balé Clássico às Pick-ups</h2>
      <p>Criado em uma família evangélica, Robi teve seu primeiro contato com a música cantando em grupos de louvor. Mais tarde, aprofundou sua percepção rítmica e corporal nos palcos do <strong>balé clássico</strong> — experiência que se tornou um diferencial único na sua forma de construir cada virada na cabine.</p>

      <blockquote>
        <p>&ldquo;O balé me ensinou a sentir a música de forma única, algo que levo até hoje para os meus sets.&rdquo;</p>
        <cite>DJ Robi Santos &bull; Soho Trends</cite>
      </blockquote>

      <p>Em 2021, incentivado por amigos, descobriu a música eletrônica e mergulhou de cabeça nos estudos, aperfeiçoando sua técnica ao lado de <strong>Anne Louise</strong>, um dos maiores nomes do Tribal House no Brasil.</p>

      <figure class="no-neon">
        <img src="${DJ_MEDIA_ASSETS.robi.secondary}" alt="DJ Robi Santos nas pick-ups do Clube Soho" />
        <figcaption>DJ Robi Santos &bull; Precisão técnica e percussões envolventes no Soho</figcaption>
      </figure>

      <span class="soho-kicker">Na Pista do Soho</span>
      <h2>Tribal House Com Alma Brasileira</h2>
      <p>Estudioso e detalhista, DJ Robi Santos assina sets que mesclam a potência percussiva do <strong>Tribal House</strong> com <strong>brasilidades irresistíveis</strong> — ressignificando hits do sertanejo, do funk e clássicos da cultura LGBTQIA+ em versões envolventes que mantêm a pista em êxtase do começo ao fim.</p>
      <p>Inspirado por nomes como <strong>Anne Louise, Kennedy Lisboa, Nina Sabbah e Má Rodrigues</strong>, Robi cita Goiânia como um divisor de águas em sua projeção e segue expandindo sua agenda pelo Brasil e pelo exterior — sempre guardando no <strong>Clube Soho</strong> um lugar especial de conexão com o público de casa.</p>

      <div class="soho-cta-box no-neon">
        <h3>Acompanhe DJ Robi Santos</h3>
        <p>Siga o artista no Instagram e fique por dentro das próximas datas do Clube dos Cuecas em Brasília.</p>
        <div class="soho-cta-actions">
          <a href="https://www.instagram.com/djrobisantos/" target="_blank" rel="noopener noreferrer" class="soho-btn">Seguir @djrobisantos</a>
          <a href="/agenda" class="soho-btn-outline">Ver Agenda Oficial</a>
        </div>
      </div>
    `,
  },

  // 5. SOHO TRENDS: DJ PETTER ROGS
  {
    id: 'soho-trends-dj-petter-rogs',
    slug: 'soho-trends-dj-petter-rogs',
    title: 'Soho Trends: DJ Petter Rogs leva pop, funk e House Tribal com emoção para o Soho',
    excerpt:
      'De uma estreia inesperada tocando pelo celular na pandemia às grandes pistas do Brasil: descubra a história vibrante de DJ Petter Rogs nas noites do Clube Soho.',
    imageUrl: DJ_MEDIA_ASSETS.petson.primary,
    createdAt: new Date('2026-12-06T19:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2025-03-08T18:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho • Soho Trends',
    authors: ['Portal Clube Soho • Soho Trends'],
    authorId: 'admin',
    category: 'SOHO TRENDS',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['Soho Trends', 'DJ Petter Rogs', 'House Tribal', 'Pop e Funk', 'Clube dos Cuecas'],
    hashtags: ['#SohoTrends', '#DJPetterRogs', '#HouseTribal', '#ClubeSoho', '#Brasilia'],
    keywords:
      'dj petter rogs, soho trends clube soho, house tribal brasília, dj clube dos cuecas, djs brasília lgbt',
    seoTitle: 'Soho Trends: DJ Petter Rogs no Clube Soho em Brasília',
    seoDescription:
      'Conheça DJ Petter Rogs no Soho Trends: pop, funk e House Tribal com carisma e emoção nas pistas do Clube dos Cuecas no Clube Soho Brasília.',
    seoNoindex: false,
    relatedPosts: [
      'soho-trends-dj-nicolas-magalhaes',
      'soho-trends-dj-gutto-dancer',
      'soho-nova-programacao',
    ],
    ...DEFAULT_GEO,
    likes: 74,
    views: 560,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">Carisma contagiante, leitura de pista impecável e uma entrega emocional que atravessa as caixas de som: o <strong>Soho Trends</strong> apresenta hoje a trajetória de <strong>DJ Petter Rogs</strong>, um dos nomes mais vibrantes das noites do <strong>Clube Soho</strong>.</p>

      <div class="soho-dj-profile-bar no-neon">
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Assinatura Sonora</span>
          <span class="soho-dj-stat-value">House Tribal, Pop &amp; Funk</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Estreia Improvável</span>
          <span class="soho-dj-stat-value">Tocando pelo celular na pandemia</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Inspirações</span>
          <span class="soho-dj-stat-value">Beyoncé, Nina Sabbah, Pedro Sampaio &amp; Alok</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Instagram</span>
          <span class="soho-dj-stat-value">@djpetterrogs</span>
        </div>
      </div>

      <span class="soho-kicker">Vocação &amp; Virada de Chave</span>
      <h2>Do Sonho de Cantar ao Nascimento Inesperado de um DJ</h2>
      <p>A paixão pela música começou cedo: <em>&ldquo;Meu sonho era ser cantor, mas a vida me levou a outro caminho&rdquo;</em>, conta Petter. Esse caminho se revelou de forma surpreendente durante a pandemia, quando um DJ faltou no bar de seu então companheiro. Sem hesitar, Petter assumiu a trilha da noite tocando direto pelo celular — e o público simplesmente vibrou.</p>
      <p>Ali nasceu uma vocação definitiva. Petter estudou, investiu em equipamentos profissionais e logo conquistou boates, festas e eventos pelo Brasil, levando sua energia inconfundível por onde passa.</p>

      <figure class="no-neon">
        <img src="${DJ_MEDIA_ASSETS.petson.secondary}" alt="DJ Petter Rogs no Clube Soho Brasília" />
        <figcaption>DJ Petter Rogs &bull; Carisma e intensidade na pista do Clube Soho</figcaption>
      </figure>

      <span class="soho-kicker">Identidade Musical</span>
      <h2>Pop, Funk e a Assinatura Intensa do House Tribal</h2>
      <p>Eclético e conectado com o público, DJ Petter Rogs dança, sorri e interage com a pista a cada virada. Sua identidade sonora equilibra nostalgia e hits atuais em uma narrativa envolvente:</p>

      <blockquote>
        <p>&ldquo;O funk é pura energia; o pop conecta gerações, e o House Tribal é a minha assinatura — intenso e emocional.&rdquo;</p>
        <cite>DJ Petter Rogs &bull; Soho Trends</cite>
      </blockquote>

      <p>Entre suas maiores inspirações estão <strong>Beyoncé, Nina Sabbah, Pedro Sampaio, Alok e Tommy Love</strong> — mistura de referências que garante sets explosivos nas edições do <strong>Clube dos Cuecas</strong> no Clube Soho.</p>

      <div class="soho-cta-box no-neon">
        <h3>Siga DJ Petter Rogs</h3>
        <p>Acompanhe as novidades do artista no Instagram e programe sua próxima noite na Agenda Oficial do Clube Soho.</p>
        <div class="soho-cta-actions">
          <a href="https://www.instagram.com/djpetterrogs/" target="_blank" rel="noopener noreferrer" class="soho-btn">Seguir @djpetterrogs</a>
          <a href="/agenda" class="soho-btn-outline">Ver Agenda Oficial</a>
        </div>
      </div>
    `,
  },

  // 6. SOHO TRENDS: DJ JUNIOR K
  {
    id: 'soho-trends-dj-junior-k',
    slug: 'soho-trends-dj-junior-k',
    title: 'Soho Trends: DJ Junior K transforma a Domingayra do Clube Soho em pura brasilidade',
    excerpt:
      'Showman nato, dançarino e coração das Domingueiras do Clube Soho: conheça DJ Junior K, apadrinhado por Paty Peronti e incentivado pela Pikineia, que coloca todo mundo para dançar.',
    imageUrl: DJ_MEDIA_ASSETS.juniork.primary,
    createdAt: new Date('2026-12-05T19:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2025-03-07T18:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho • Soho Trends',
    authors: ['Portal Clube Soho • Soho Trends'],
    authorId: 'admin',
    category: 'SOHO TRENDS',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['Soho Trends', 'DJ Junior K', 'Domingayra', 'Brasilidades', 'Clube dos Cuecas'],
    hashtags: ['#SohoTrends', '#DJJuniorK', '#Domingayra', '#ClubeSoho', '#Brasilia'],
    keywords:
      'dj junior k, dj jrk clube soho, domingayra clube soho, soho trends, djs brasília axé forró piseiro',
    seoTitle: 'Soho Trends: DJ Junior K | A Energia da Domingayra no Soho',
    seoDescription:
      'Conheça DJ Junior K no Soho Trends: a história, a dança e a brasilidade que fazem da Domingayra do Clube Soho um sucesso absoluto em Brasília.',
    seoNoindex: false,
    relatedPosts: [
      'soho-trends-dj-gutto-dancer',
      'soho-pop-que-pariu-pikineia',
      'soho-nova-programacao',
    ],
    ...DEFAULT_GEO,
    likes: 89,
    views: 710,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">Quem já viveu um domingo na <strong>Domingayra</strong> do <strong>Clube Soho</strong> sabe exatamente o que significa entrega total na pista. Hoje o <strong>Soho Trends</strong> celebra <strong>DJ Junior K</strong> — o showman que transforma o encerramento do fim de semana em uma festa de pura alegria, suor e brasilidade.</p>

      <div class="soho-dj-profile-bar no-neon">
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Assinatura Sonora</span>
          <span class="soho-dj-stat-value">Axé, Forró, Piseiro &amp; Brasilidades</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Noite Clássica</span>
          <span class="soho-dj-stat-value">Domingayra &bull; Clube dos Cuecas</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Marca Registrada</span>
          <span class="soho-dj-stat-value">Coreografias, Passinhos e Improviso</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Instagram</span>
          <span class="soho-dj-stat-value">@dj_juniork</span>
        </div>
      </div>

      <span class="soho-kicker">Começo de Uma Paixão</span>
      <h2>Pikineia, Paty Peronti e o Soho Como Casa</h2>
      <p>A história de Junior K nas pick-ups começou em 2020 com uma pergunta que mudou tudo, feita por <strong>Pikineia</strong>: <em>&ldquo;Por que você não vira DJ?&rdquo;</em>. A ideia acendeu uma faísca imediata. Sob a mentoria generosa de sua madrinha <strong>Paty Peronti</strong> — a inesquecível Rainha do Leque —, ele lapidou sua técnica e recebeu justamente no <strong>Clube Soho</strong> sua primeira grande oportunidade profissional.</p>

      <blockquote>
        <p>&ldquo;O Soho é minha casa.&rdquo;</p>
        <cite>DJ Junior K &bull; Coração da Domingayra</cite>
      </blockquote>

      <figure class="no-neon">
        <img src="${DJ_MEDIA_ASSETS.juniork.secondary}" alt="DJ Junior K comandando a Domingayra no Clube Soho" />
        <figcaption>DJ Junior K &bull; Alegria contagiante nas tardes e noites de domingo no Soho</figcaption>
      </figure>

      <span class="soho-kicker">Show Completo</span>
      <h2>Passinhos, Improviso ao Vivo e Raízes Nordestinas</h2>
      <p>Mais do que tocar música, DJ Junior K faz da pista um espaço de liberdade absoluta e zero julgamentos. Sua marca registrada é a <strong>dança</strong>: ele sai da cabine, puxa coreografias, ensina passinhos e envolve desde quem acaba de sair da sauna até quem já está fervendo no bar.</p>
      <p>Sem set engessado, ele sente o pulso do público em tempo real, misturando <strong>axé, forró, piseiro e raízes nordestinas</strong> aos grandes hits do momento. É essa espontaneidade que faz da <strong>Domingayra</strong> uma das noites mais amadas do selo <strong>Clube dos Cuecas</strong>.</p>

      <div class="soho-cta-box no-neon">
        <h3>Acompanhe DJ Junior K</h3>
        <p>Siga o DJ no Instagram e garanta seu ingresso antecipado para a próxima Domingayra no Clube Soho!</p>
        <div class="soho-cta-actions">
          <a href="https://www.instagram.com/dj_juniork/" target="_blank" rel="noopener noreferrer" class="soho-btn">Seguir @dj_juniork</a>
          <a href="/agenda" class="soho-btn-outline">Ver Agenda Oficial</a>
        </div>
      </div>
    `,
  },

  // 7. SOHO TRENDS: DJ FELIPE BACH
  {
    id: 'soho-trends-dj-felipe-bach',
    slug: 'soho-trends-dj-felipe-bach',
    title: 'Soho Trends: DJ Felipe Bach une experiência de pista, funk e Tribal House no Clube Soho',
    excerpt:
      'Formado na PRODEEJAY desde 2008, DJ Felipe Bach encontrou no Clube Soho seu lar artístico em Brasília, misturando funk, pop/funk, Tribal House, flashbacks e brasilidades.',
    imageUrl: DJ_MEDIA_ASSETS.bach.primary,
    createdAt: new Date('2026-12-04T19:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2025-03-06T18:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho • Soho Trends',
    authors: ['Portal Clube Soho • Soho Trends'],
    authorId: 'admin',
    category: 'SOHO TRENDS',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['Soho Trends', 'DJ Felipe Bach', 'Funk e Tribal House', 'Clube dos Cuecas', 'DJs Brasília'],
    hashtags: ['#SohoTrends', '#DJFelipeBach', '#ClubeSoho', '#ClubeDosCuecas', '#Brasilia'],
    keywords:
      'dj felipe bach, dj bach clube soho, soho trends, dj tribal house funk brasília, clube dos cuecas',
    seoTitle: 'Soho Trends: DJ Felipe Bach | Funk e Tribal no Clube Soho',
    seoDescription:
      'No Soho Trends, conheça DJ Felipe Bach: técnica desde 2008 na PRODEEJAY, playlists atualizadas de funk, pop e Tribal House nas noites do Clube Soho Brasília.',
    seoNoindex: false,
    relatedPosts: [
      'soho-trends-dj-robi-santos',
      'soho-trends-dj-nicolas-magalhaes',
      'soho-nova-programacao',
    ],
    ...DEFAULT_GEO,
    likes: 71,
    views: 540,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">Experiência sólida de cabine, repertório afiado e paixão pela cultura pop e eletrônica: hoje o <strong>Soho Trends</strong> destaca <strong>DJ Felipe Bach</strong>, artista que encontrou nas pistas do <strong>Clube Soho</strong> o seu verdadeiro lar em Brasília.</p>

      <div class="soho-dj-profile-bar no-neon">
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Assinatura Sonora</span>
          <span class="soho-dj-stat-value">Funk, Pop/Funk, Tribal House &amp; Flashbacks</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Formação</span>
          <span class="soho-dj-stat-value">PRODEEJAY (desde 2008)</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Referências</span>
          <span class="soho-dj-stat-value">Pedro Sampaio, Anitta, Vintage Culture &amp; Alok</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Instagram</span>
          <span class="soho-dj-stat-value">@djfelipebach</span>
        </div>
      </div>

      <span class="soho-kicker">Bagagem &amp; Técnica</span>
      <h2>Das Coletâneas dos Anos 2000 à Formação na PRODEEJAY</h2>
      <p>O instinto de curador musical despertou em Felipe ainda nos anos 2000, quando gravava coletâneas de CDs sob medida para animar festas escolares e encontros de família. Em <strong>2008</strong>, transformou a paixão em profissão ao se formar na <strong>PRODEEJAY</strong>, uma das escolas de DJs mais respeitadas do país.</p>
      <p>Ao desembarcar em Brasília, encontrou no <strong>Clube Soho</strong> o ambiente perfeito para expressar toda a sua versatilidade e criar uma conexão genuína com o público do <strong>Clube dos Cuecas</strong>.</p>

      <figure class="no-neon">
        <img src="${DJ_MEDIA_ASSETS.bach.secondary}" alt="DJ Felipe Bach no Clube Soho em Brasília" />
        <figcaption>DJ Felipe Bach &bull; Versatilidade e técnica apurada nas noites do Soho</figcaption>
      </figure>

      <span class="soho-kicker">Repertório &amp; Futuro</span>
      <h2>Playlist Sempre Afiada e o Sonho das Produções Autorais</h2>
      <p>Com radar ligado nas tendências mais quentes do momento, DJ Felipe Bach transita com maestria entre <strong>Funk, Pop/Funk</strong> — celebrando a identidade e a força da cultura LGBTQIA+ —, <strong>Tribal House, Flashbacks e brasilidades</strong>. Suas referências combinam potência popular e técnica refinada: <strong>Pedro Sampaio, Anitta, Vintage Culture, Alok, DJ Feeling e VMC</strong>.</p>

      <blockquote>
        <p>&ldquo;Produzir meu próprio som é um sonho que quero concretizar.&rdquo;</p>
        <cite>DJ Felipe Bach &bull; Soho Trends</cite>
      </blockquote>

      <p>Enquanto suas primeiras faixas autorais ganham forma, você pode curtir toda essa energia ao vivo nas noites do Clube Soho.</p>

      <div class="soho-cta-box no-neon">
        <h3>Siga DJ Felipe Bach</h3>
        <p>Acompanhe a agenda e novidades do artista no Instagram e veja quando ele assume a cabine na Agenda Oficial.</p>
        <div class="soho-cta-actions">
          <a href="https://www.instagram.com/djfelipebach/" target="_blank" rel="noopener noreferrer" class="soho-btn">Seguir @djfelipebach</a>
          <a href="/agenda" class="soho-btn-outline">Ver Agenda Oficial</a>
        </div>
      </div>
    `,
  },

  // 8. SOHO TRENDS: DJ GUTTO DANCER
  {
    id: 'soho-trends-dj-gutto-dancer',
    slug: 'soho-trends-dj-gutto-dancer',
    title: 'Soho Trends: DJ Gutto Dancer mistura dança, microfone e Tribal Funk nas noites do Soho',
    excerpt:
      'Professor de dança, dançarino profissional e mestre da interatividade: conheça DJ Gutto Dancer e descubra por que seus sets com 80% de Tribal House e Tribal Funk levantam o Clube Soho.',
    imageUrl: DJ_MEDIA_ASSETS.guto.primary,
    createdAt: new Date('2026-12-03T19:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2025-03-05T18:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho • Soho Trends',
    authors: ['Portal Clube Soho • Soho Trends'],
    authorId: 'admin',
    category: 'SOHO TRENDS',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['Soho Trends', 'DJ Gutto Dancer', 'Tribal Funk', 'Interatividade', 'Clube dos Cuecas'],
    hashtags: ['#SohoTrends', '#DJGuttoDancer', '#TribalFunk', '#ClubeSoho', '#Brasilia'],
    keywords:
      'dj gutto dancer, dj guto clube soho, soho trends, tribal funk brasília, dj clube dos cuecas',
    seoTitle: 'Soho Trends: DJ Gutto Dancer | Tribal Funk no Clube Soho',
    seoDescription:
      'No Soho Trends, conheça DJ Gutto Dancer: dança, interatividade com microfone e sets de Tribal House e Tribal Funk que agitam o Clube dos Cuecas em Brasília.',
    seoNoindex: false,
    relatedPosts: [
      'soho-trends-dj-junior-k',
      'soho-trends-dj-petter-rogs',
      'soho-nova-programacao',
    ],
    ...DEFAULT_GEO,
    likes: 85,
    views: 675,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">Quando <strong>DJ Gutto Dancer</strong> assume a cabine do <strong>Clube Soho</strong>, a noite vira espetáculo completo. Fechando nossa série especial do <strong>Soho Trends</strong>, contamos a história do artista que levou toda a sua vivência nos palcos de dança direto para o comando das pistas de Brasília.</p>

      <div class="soho-dj-profile-bar no-neon">
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Fórmula na Pista</span>
          <span class="soho-dj-stat-value">80% Tribal House &amp; Tribal Funk</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Base Artística</span>
          <span class="soho-dj-stat-value">Professor &amp; Dançarino Profissional</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Diferencial</span>
          <span class="soho-dj-stat-value">Microfone + Churrote de Tequila</span>
        </div>
        <div class="soho-dj-stat">
          <span class="soho-dj-stat-label">Instagram</span>
          <span class="soho-dj-stat-value">@djguttodancer</span>
        </div>
      </div>

      <span class="soho-kicker">Palco &amp; Ritmo</span>
      <h2>Dos Palcos de Dança Para a Cabine do Clube Soho</h2>
      <p><strong>Professor de dança e dançarino profissional</strong>, Gutto já dominava a arte de ler a energia do público muito antes de tocar sua primeira faixa. Há mais de quatro anos, decidiu traduzir esse domínio rítmico para as pick-ups — e teve justamente no <strong>Clube Soho</strong> uma das primeiras casas a acreditar e abrir portas para o seu talento.</p>

      <figure class="no-neon">
        <img src="${DJ_MEDIA_ASSETS.guto.secondary}" alt="DJ Gutto Dancer no Clube Soho Brasília" />
        <figcaption>DJ Gutto Dancer &bull; Interação ao vivo, dança e pista fervendo no Clube dos Cuecas</figcaption>
      </figure>

      <span class="soho-kicker">Clima lá no Alto</span>
      <h2>80% Tribal House &amp; Tribal Funk + Interatividade Sem Igual</h2>
      <p>Versátil, Gutto passeia por pop, funk, eletrônica, techno e psytechno — mas nas pistas quentes do Clube Soho entrega uma fórmula irresistível: <strong>80% de Tribal House e Tribal Funk</strong> pensados para não deixar ninguém parado.</p>

      <div class="soho-callout no-neon">
        <div class="soho-callout-title">Assinatura na Cabine</div>
        <p>De microfone na mão, <strong>DJ Gutto Dancer</strong> chama a galera para dançar, quebra o gelo instantaneamente e comanda dinâmicas divertidas como o famoso <strong>&ldquo;churrote&rdquo; de tequila</strong> — elevando o clima das noites do <strong>Clube dos Cuecas</strong> lá em cima!</p>
      </div>

      <div class="soho-cta-box no-neon">
        <h3>Acompanhe DJ Gutto Dancer</h3>
        <p>Siga o artista no Instagram e confira os próximos eventos do fim de semana na Agenda Oficial do Clube Soho.</p>
        <div class="soho-cta-actions">
          <a href="https://www.instagram.com/djguttodancer/" target="_blank" rel="noopener noreferrer" class="soho-btn">Seguir @djguttodancer</a>
          <a href="/agenda" class="soho-btn-outline">Ver Agenda Oficial</a>
        </div>
      </div>
    `,
  },

  // 9. POP! QUE PARIU BY PIKINEIA
  {
    id: 'soho-pop-que-pariu-pikineia',
    slug: 'a-pop-porn-party-da-pikineia-para-o-clube-soho',
    title: 'Tá chegando a Pop! Que Pariu by Pikineia no Clube Soho',
    excerpt:
      'Estreia no Clube Soho a Pop! Que Pariu by Pikineia: uma noite quente com DJ Pikineia, dançarinos de cueca, DJ misterioso e muita música pop em Brasília.',
    imageUrl: 'https://static.wixstatic.com/media/02c8e0_84078eaee43e4bb4ba0f04f562ef8ddb~mv2.jpg',
    createdAt: new Date('2025-02-10T18:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2025-02-10T18:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho • Soho Trends',
    authors: ['Portal Clube Soho • Soho Trends'],
    authorId: 'admin',
    category: 'SOHO TRENDS',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['Pop! Que Pariu', 'DJ Pikineia', 'Festa Pop', 'Brasília'],
    hashtags: ['#ClubeSoho', '#PopQuePariu', '#Pikineia', '#Brasilia'],
    keywords: 'pop que pariu clube soho, dj pikineia brasília, festa pop clube soho, eventos clube soho',
    seoTitle: 'Pop! Que Pariu by Pikineia no Clube Soho Brasília',
    seoDescription:
      'A Pop! Que Pariu by Pikineia chega ao Clube Soho em Brasília com DJ Pikineia, dançarinos de cueca, DJ misterioso e estrutura completa.',
    seoNoindex: false,
    relatedPosts: ['soho-carnaval-2025', 'soho-nova-programacao', 'soho-trends-dj-junior-k'],
    ...DEFAULT_GEO,
    likes: 48,
    views: 312,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">Prepare-se para uma das noites mais quentes e aguardadas do calendário de Brasília! A festa <strong>Pop! Que Pariu by Pikineia</strong> chega ao <strong>Clube Soho</strong> trazendo uma mistura irresistível de música pop, liberdade, erotismo e muita curtição.</p>

      <span class="soho-kicker">Noite Especial no Soho</span>
      <h2>Estreia Marcada Para 16 de Março</h2>
      <p>Com estreia no dia <strong>16 de março</strong>, o evento promete transformar a pista e os ambientes do clube em uma experiência inesquecível. Comandada pela energia única da <strong>DJ Pikineia</strong>, a noite combina os maiores hinos do pop com a atmosfera envolvente que só o Clube Soho sabe entregar.</p>

      <span class="soho-kicker">Atrações da Noite</span>
      <h2>O Que Esperar da Pop! Que Pariu</h2>

      <div class="soho-highlights-grid">
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">DJ Pikineia no Comando</div>
          <p class="soho-feature-desc">Set especial recheado de hinos pop pensado para manter a pista acesa do início ao fim da noite.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Dançarinos de Cueca</div>
          <p class="soho-feature-desc">Performances envolventes para esquentar o clima, animar a pista e interagir com o público.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">DJ Misterioso</div>
          <p class="soho-feature-desc">Atração surpresa revelada na hora para elevar ainda mais a energia da pista do Clube Soho.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Estrutura Completa Soho</div>
          <p class="soho-feature-desc">Bar com drinks e combos, lounge social, saunas, cabines privadas, darkroom e slings liberados.</p>
        </div>
      </div>

      <div class="soho-cta-box no-neon">
        <h3>Não Fique de Fora das Edições Especiais</h3>
        <p>Fique de olho na nossa Agenda Oficial para acompanhar os horários, valores e novidades das próximas festas do Clube Soho.</p>
        <div class="soho-cta-actions">
          <a href="/agenda" class="soho-btn">Ver Agenda Oficial</a>
          <a href="/guias/programacao-2026-27-clube-soho-brasilia" class="soho-btn-outline">Programação 2026/27</a>
        </div>
      </div>
    `,
  },

  // 10. CARNASOHO 2025
  {
    id: 'soho-carnaval-2025',
    slug: 'programacao-do-carnaval-do-clube-soho-2025',
    title: 'Programação do Carnaval do Clube Soho 2025',
    excerpt:
      'Confira a programação oficial do CARNASOHO 2025: Bloco Clube dos Cuecas de 01/03 a 04/03 com DJs Nicolas, Guto, Junior K, Bach e Robi, ecocopo exclusivo e sorteios.',
    imageUrl: 'https://static.wixstatic.com/media/02c8e0_f593e5f6cd064344a74c835b3113acfe~mv2.png',
    createdAt: new Date('2025-02-07T16:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2025-02-07T16:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho',
    authors: ['Portal Clube Soho'],
    authorId: 'admin',
    category: 'CARNAVAL',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['CARNASOHO 2025', 'Bloco Clube dos Cuecas', 'DJs', 'Carnaval Brasília'],
    hashtags: ['#CARNASOHO', '#ClubeDosCuecas', '#ClubeSoho', '#CarnavalBrasilia'],
    keywords: 'carnasoho 2025, carnaval clube soho brasília, bloco clube dos cuecas, djs clube soho',
    seoTitle: 'Programação do Carnaval do Clube Soho | CARNASOHO DF',
    seoDescription:
      'CARNASOHO no Clube Soho em Brasília: Bloco Clube dos Cuecas com DJs Nicolas, Gutto Dancer, Junior K, Felipe Bach e Robi Santos, ecocopo exclusivo e sorteios.',
    seoNoindex: false,
    relatedPosts: [
      'soho-nova-programacao',
      'soho-trends-dj-nicolas-magalhaes',
      'soho-trends-dj-gutto-dancer',
    ],
    ...DEFAULT_GEO,
    likes: 64,
    views: 490,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">O <strong>CARNASOHO 2025</strong> chegou para agitar o Carnaval de Brasília com quatro dias de música, liberdade, pista cheia e a energia inconfundível do <strong>Bloco Clube dos Cuecas</strong>.</p>

      <span class="soho-kicker">Maratona de Folia</span>
      <h2>Bloco Clube dos Cuecas: de 01/03 a 04/03</h2>
      <p>De sábado a terça-feira de Carnaval (<strong>01 a 04 de março</strong>), o Clube Soho preparou uma sequência eletrizante de festas temáticas com um time de DJs de peso para não deixar ninguém parado.</p>

      <h2>Line-up de DJs Confirmados</h2>
      <ul>
        <li><strong>DJ Nicolas Magalhães</strong> — Open format vibrante (<a href="/guias/soho-trends-dj-nicolas-magalhaes">ler perfil no Soho Trends</a>)</li>
        <li><strong>DJ Gutto Dancer</strong> — Tribal House, Tribal Funk e microfone ao vivo (<a href="/guias/soho-trends-dj-gutto-dancer">ler perfil no Soho Trends</a>)</li>
        <li><strong>DJ Junior K</strong> — Brasilidades, passinhos e energia da Domingayra (<a href="/guias/soho-trends-dj-junior-k">ler perfil no Soho Trends</a>)</li>
        <li><strong>DJ Felipe Bach</strong> — Funk, Pop/Funk, Tribal e Flashbacks (<a href="/guias/soho-trends-dj-felipe-bach">ler perfil no Soho Trends</a>)</li>
        <li><strong>DJ Robi Santos</strong> — Percussões do Tribal House com brasilidades (<a href="/guias/soho-trends-dj-robi-santos">ler perfil no Soho Trends</a>)</li>
      </ul>

      <div class="soho-callout no-neon">
        <div class="soho-callout-title">Ingressos, Ecocopo Exclusivo &amp; Sorteios</div>
        <p>Para quem garantiu a folia com antecedência, o <strong>1º lote promocional saiu por R$ 60 com direito a um ecocopo exclusivo</strong> do CARNASOHO 2025, além de <strong>sorteios de acessórios eróticos</strong> e ações especiais na pista durante todos os dias do bloco.</p>
      </div>

      <figure class="no-neon">
        <img src="https://static.wixstatic.com/media/02c8e0_9d3b34c597f7437182deb0291136b789~mv2.png" alt="Brinde Exclusivo CARNASOHO 2025" />
        <figcaption>Ecocopo &amp; Brinde Oficial do CARNASOHO 2025 &bull; Clube Soho Brasília</figcaption>
      </figure>

      <div class="soho-cta-box no-neon">
        <h3>Acompanhe as Próximas Edições Especiais</h3>
        <p>Confira a programação atualizada da semana e conheça os DJs e Interativos que comandam o Clube dos Cuecas.</p>
        <div class="soho-cta-actions">
          <a href="/agenda" class="soho-btn">Ver Agenda Oficial</a>
          <a href="/interativos" class="soho-btn-outline">Line-up &amp; Interativos</a>
        </div>
      </div>
    `,
  },

  // 11. EXPANSÃO E NOVIDADES
  {
    id: 'soho-expansao-novidades-2025',
    slug: 'clube-soho-anuncia-expansao-e-novidades-em-2025',
    title: 'Clube Soho anuncia expansão e novidades em Brasília',
    excerpt:
      'Novo site oficial, entrada antecipada com desconto, programa de pontos Clube dos Cuecas, grupo exclusivo no WhatsApp, agendamento de massagens e revitalização do bar.',
    imageUrl: CLUB_PHOTOS.social,
    createdAt: new Date('2024-11-13T15:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2024-11-13T15:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho',
    authors: ['Portal Clube Soho'],
    authorId: 'admin',
    category: 'NOTÍCIAS',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['Expansão', 'Novo Site', 'Clube dos Cuecas', 'Bar Revitalizado'],
    hashtags: ['#ClubeSoho', '#NovidadesSoho', '#Brasilia', '#ClubeDosCuecas'],
    keywords: 'clube soho novidades, novo site clube soho, entrada antecipada clube soho, massagens brasília',
    seoTitle: 'Clube Soho anuncia expansão e novidades em Brasília',
    seoDescription:
      'Descubra as novidades do Clube Soho em Brasília: novo site, entrada antecipada com desconto, Clube dos Cuecas, massagens e bar revitalizado.',
    seoNoindex: false,
    relatedPosts: ['soho-novo-posicionamento', 'soho-nova-programacao', 'soho-sauna-masculina-beneficios'],
    ...DEFAULT_GEO,
    likes: 53,
    views: 410,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">O <strong>Clube Soho</strong> segue em constante evolução em Brasília, trazendo investimentos pensados para elevar o conforto, a praticidade e a experiência dos nossos frequentadores em todos os detalhes.</p>

      <span class="soho-kicker">Novos Recursos &amp; Estrutura</span>
      <h2>Principais Novidades do Clube Soho</h2>

      <div class="soho-highlights-grid">
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Novo Site Oficial</div>
          <p class="soho-feature-desc">Plataforma moderna, rápida e completa para consultar a programação diária, regras, cardápio, massagens e matérias do clube.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Entrada Antecipada com Desconto</div>
          <p class="soho-feature-desc">Mais praticidade e R$ 10 de economia comprando seu ingresso antecipado online antes de curtir a noite.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Selo Clube dos Cuecas</div>
          <p class="soho-feature-desc">Eventos especiais de sexta a domingo com vantagens, DJs, boys interativos e experiências exclusivas para quem vive o clube.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Atendimento Ágil no WhatsApp</div>
          <p class="soho-feature-desc">Canal direto para dúvidas, agendamentos e informações em primeira mão sobre festas e promoções vigentes.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Massagens &amp; Locação Facilitados</div>
          <p class="soho-feature-desc">Reserva rápida para sessões terapêuticas de massoterapia ou locação do espaço para eventos fechados e gravações.</p>
        </div>
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-title">Bar &amp; Lounge Renovados</div>
          <p class="soho-feature-desc">Carta de drinks e combos repaginada, ambiente acolhedor e atendimento ainda mais ágil durante toda a noite.</p>
        </div>
      </div>

      <h2>Evolução Contínua Para o Público de Brasília</h2>
      <p>Cada novidade reforça o compromisso do Clube Soho em unir estrutura moderna, higiene impecável, respeito e entretenimento masculino de referência no Distrito Federal.</p>

      <div class="soho-cta-box no-neon">
        <h3>Conheça Toda a Programação 2026/27</h3>
        <p>Descubra o evento ideal para cada dia da semana e aproveite os benefícios exclusivos do Clube dos Cuecas.</p>
        <div class="soho-cta-actions">
          <a href="/guias/programacao-2026-27-clube-soho-brasilia" class="soho-btn">Ver Programação 2026/27</a>
          <a href="/promocoes" class="soho-btn-outline">Ver Vantagens</a>
        </div>
      </div>
    `,
  },

  // 12. SAUNA MASCULINA: BENEFÍCIOS E DIVERSÃO
  {
    id: 'soho-sauna-masculina-beneficios',
    slug: 'sauna-masculina-beneficios-e-diversao',
    title: 'Sauna Masculina: Benefícios, História e Massagens no Clube Soho',
    excerpt:
      'Entenda a história das saunas masculinas, sua importância cultural para a comunidade gay e conheça os benefícios das saunas e massagens do Clube Soho em Brasília.',
    imageUrl: CLUB_PHOTOS.saunaSeca,
    createdAt: new Date('2024-10-01T10:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2024-10-01T10:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-11T10:00:00-03:00').getTime(),
    author: 'Portal Clube Soho',
    authors: ['Portal Clube Soho'],
    authorId: 'admin',
    category: 'INFORMAÇÃO',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['Sauna Masculina', 'Massagens', 'Bem-estar', 'História LGBT+'],
    hashtags: ['#SaunaMasculina', '#ClubeSoho', '#MassagensBrasilia', '#BemEstar'],
    keywords: 'sauna masculina benefícios, história sauna gay, massagens clube soho brasília, ventosaterapia df',
    seoTitle: 'Sauna Masculina: Benefícios e Massagens no Clube Soho DF',
    seoDescription:
      'Descubra a história e os benefícios da sauna masculina para saúde, socialização e bem-estar, além da tabela oficial de massagens do Clube Soho em Brasília.',
    seoNoindex: false,
    relatedPosts: ['soho-novo-posicionamento', 'soho-nova-programacao', 'soho-expansao-novidades-2025'],
    ...DEFAULT_GEO,
    likes: 59,
    views: 465,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <p class="soho-lead">As saunas masculinas carregam uma história rica de bem-estar físico, socialização e resistência cultural. Ao longo das décadas, esses espaços se tornaram pontos essenciais de acolhimento, liberdade e conexão para a comunidade gay — lugares onde homens podem relaxar, cuidar do corpo e viver suas experiências sem julgamentos.</p>

      <span class="soho-kicker">Cultura &amp; Saúde</span>
      <h2>A História das Saunas e Sua Importância Para a Comunidade</h2>
      <p>Desde a Antiguidade, os banhos públicos e saunas sempre foram ambientes ligados à saúde, à circulação sanguínea, ao alívio do estresse e à convivência social. Na era contemporânea, as saunas masculinas evoluíram para verdadeiros clubes urbanos de convivência e entretenimento adulto, garantindo discrição, respeito e liberdade.</p>

      <span class="soho-kicker">Tabela Oficial no Clube</span>
      <h2>Saunas Seca, a Vapor e Massoterapia no Clube Soho</h2>
      <p>No <strong>Clube Soho</strong>, unimos a tradição das saunas seca e a vapor a um serviço dedicado de massoterapia pensado para o relaxamento profundo e a recuperação muscular:</p>

      <div class="soho-massage-grid">
        <div class="soho-feature-card no-neon">
          <div class="soho-feature-card-head">
            <span class="soho-feature-title">Massagem Relaxante (30 min)</span>
            <span class="soho-feature-badge">R$ 100</span>
          </div>
          <p class="soho-feature-desc">Ideal para aliviar o estresse do dia a dia e soltar as tensões musculares acumuladas.</p>
        </div>

        <div class="soho-feature-card no-neon">
          <div class="soho-feature-card-head">
            <span class="soho-feature-title">Massagem Desportiva (30 min)</span>
            <span class="soho-feature-badge">R$ 100</span>
          </div>
          <p class="soho-feature-desc">Focada na recuperação muscular, liberação miofascial e redução de dores pós-treino.</p>
        </div>

        <div class="soho-feature-card no-neon">
          <div class="soho-feature-card-head">
            <span class="soho-feature-title">Massagem Esfoliante (40 min)</span>
            <span class="soho-feature-badge">R$ 100</span>
          </div>
          <p class="soho-feature-desc">Renovação completa da pele associada a manobras relaxantes para sensação revigorante.</p>
        </div>

        <div class="soho-feature-card no-neon">
          <div class="soho-feature-card-head">
            <span class="soho-feature-title">Relaxante + Ventosas (40 min)</span>
            <span class="soho-feature-badge">R$ 150</span>
          </div>
          <p class="soho-feature-desc">Combinação terapêutica que potencializa a circulação e entrega alívio profundo.</p>
        </div>

        <div class="soho-feature-card no-neon">
          <div class="soho-feature-card-head">
            <span class="soho-feature-title">Ventosas &bull; 2 Grupos Musculares</span>
            <span class="soho-feature-badge">R$ 150</span>
          </div>
          <p class="soho-feature-desc">Atendimento direcionado com ventosaterapia em duas regiões musculares escolhidas.</p>
        </div>

        <div class="soho-feature-card no-neon">
          <div class="soho-feature-card-head">
            <span class="soho-feature-title">Ventosas &bull; 1 Grupo Muscular</span>
            <span class="soho-feature-badge">R$ 80</span>
          </div>
          <p class="soho-feature-desc">Alívio localizado para tensão específica nas costas, ombros ou pernas.</p>
        </div>
      </div>

      <div class="soho-photo-grid-3">
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.saunaSeca}" alt="Sauna Seca Clube Soho" />
          <div class="soho-photo-caption">Sauna Seca</div>
        </div>
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.saunaVapor}" alt="Sauna a Vapor Clube Soho" />
          <div class="soho-photo-caption">Sauna a Vapor</div>
        </div>
        <div class="soho-photo-card no-neon">
          <img src="${CLUB_PHOTOS.massagem}" alt="Sala de Massagem Clube Soho" />
          <div class="soho-photo-caption">Sala de Massagem</div>
        </div>
      </div>

      <h2>O Toque é Político, Terapêutico e Essencial</h2>
      <p>Mais do que lazer, cuidar do corpo e permitir-se sentir bem-estar é um ato transformador. O toque humano reduz a ansiedade, libera endorfinas e fortalece a autoestima. No Clube Soho, celebramos esse cuidado todos os dias em um espaço seguro, higiênico e acolhedor no coração de Brasília.</p>

      <div class="soho-cta-box no-neon">
        <h3>Agende Seu Momento de Relaxamento</h3>
        <p>Reserve sua sessão de massoterapia ou ventosaterapia dentro do Clube Soho e conheça também nosso cardápio oficial.</p>
        <div class="soho-cta-actions">
          <a href="/massagem" class="soho-btn">Agendar Massagem</a>
          <a href="/cardapio" class="soho-btn-outline">Ver Cardápio Oficial</a>
        </div>
      </div>
    `,
  },
];

export function isLegacyRemovedGuide(guide: any): boolean {
  if (!guide) return true;
  if (REMOVED_LEGACY_IDS.includes(String(guide.id))) return true;
  const titleUpper = String(guide.title || '').toUpperCase();
  const contentUpper = String(guide.content || '').toUpperCase();
  return (
    REMOVED_LEGACY_TITLE_TERMS.some((term) => titleUpper.includes(term)) ||
    contentUpper.includes('VILA BUARQUE') ||
    contentUpper.includes('UPGRADE CLUB')
  );
}

export function findOfficialGuideBySlugOrId(slugOrId?: string): OfficialGuide | undefined {
  if (!slugOrId) return undefined;
  const raw = slugOrId.trim().toLowerCase();
  const clean = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

  return OFFICIAL_UPGRADE_GUIDES.find((g) => {
    if (g.id.toLowerCase() === raw) return true;
    if (g.slug.toLowerCase() === raw) return true;
    if (g.slugHistory?.some((h) => h.toLowerCase() === raw)) return true;
    const gSlugClean = g.slug
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '')
      .toLowerCase();
    const gTitleClean = g.title
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '')
      .toLowerCase();
    return gSlugClean === clean || gTitleClean === clean;
  });
}

export function mergeWithOfficialGuides<
  T extends {
    id: string;
    slug?: string;
    title?: string;
    status?: string;
    visible?: boolean;
    createdAt?: number;
    dataPublicacaoOriginal?: number;
    dataUltimaAtualizacao?: number;
  }
>(firestoreDocs: T[], options?: { includeDrafts?: boolean }): any[] {
  const includeDrafts = Boolean(options?.includeDrafts);

  const cleanFirestore = (Array.isArray(firestoreDocs) ? firestoreDocs : []).filter((docItem) => {
    if (!docItem || !docItem.id) return false;
    if (docItem.id === '_schema_init' || docItem.id === '_init') return false;
    if (isLegacyRemovedGuide(docItem)) return false;
    return true;
  });

  const matchedOfficialIds = new Set<string>();

  const findOfficialMatch = (item: T): OfficialGuide | undefined => {
    return OFFICIAL_UPGRADE_GUIDES.find((o) => {
      if (o.id === item.id) return true;
      if (item.slug && (o.slug === item.slug || o.slugHistory?.includes(item.slug))) return true;
      return false;
    });
  };

  const merged: any[] = [];

  for (const item of cleanFirestore) {
    if (!includeDrafts && (item.visible === false || item.status === 'draft')) {
      continue;
    }
    const official = findOfficialMatch(item);
    if (official) {
      matchedOfficialIds.add(official.id);
      const officialUpdated = official.dataUltimaAtualizacao || official.createdAt || 0;
      const itemUpdated = item.dataUltimaAtualizacao || item.createdAt || 0;
      const shouldUseOfficialCopy = Boolean(official.forceOfficialOverride) || officialUpdated > itemUpdated;

      if (shouldUseOfficialCopy) {
        merged.push({
          ...item,
          ...official,
          likes: Math.max(Number((item as any).likes || 0), official.likes),
          views: Math.max(Number((item as any).views || 0), official.views),
        });
      } else {
        const hasCover = Boolean((item as any).imageUrl && String((item as any).imageUrl).trim());
        const rawContent = String((item as any).content || '');
        const needsInlineMedia = official.content.includes('<img') && !rawContent.includes('<img');
        merged.push({
          ...official,
          ...item,
          slugHistory: Array.from(
            new Set([...(official.slugHistory || []), ...((item as any).slugHistory || [])])
          ),
          imageUrl: hasCover ? (item as any).imageUrl : official.imageUrl,
          content: needsInlineMedia ? official.content : rawContent,
        });
      }
    } else {
      merged.push(item);
    }
  }

  for (const official of OFFICIAL_UPGRADE_GUIDES) {
    if (!matchedOfficialIds.has(official.id)) {
      merged.push(official);
    }
  }

  return merged.sort((a, b) => {
    const timeA = new Date(a.createdAt || a.dataPublicacaoOriginal || 0).getTime();
    const timeB = new Date(b.createdAt || b.dataPublicacaoOriginal || 0).getTime();
    return timeB - timeA;
  });
}
