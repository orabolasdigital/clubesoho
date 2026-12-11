export interface ClippingItem {
  id: string;
  order: number;
  portal: string;
  title: string;
  url: string;
  date: string;
  img: string;
  desc: string;
  status: string;
  stars?: number;
}

const FALLBACK_SOHO_IMG =
  'https://static.wixstatic.com/media/02c8e0_920333e9155c46859e2ca2530f4373fb~mv2.png';

export const DEFAULT_CLIPPING_ITEMS: ClippingItem[] = [
  {
    id: 'clip_01_soho_dark_room_cabines_sling',
    order: 1,
    portal: 'Guia Gay Brasília',
    title: 'Clube Soho inaugura dark room, mais cabines, glory holes e sling',
    url: 'https://www.guiagaybrasilia.com.br/noticias/mercado/clube-soho-inaugura-dark-room-mais-cabines-glory-holes-e-sling',
    date: '2024-01-15',
    img: 'https://static.wixstatic.com/media/02c8e0_4bf1e8b5448a4b5e941539840ede0c44~mv2.jpg',
    desc: 'Referência no Setor Comercial Sul em Brasília, o Clube Soho amplia sua estrutura com novo dark room, cabines extras, glory holes e sling.',
    status: 'Ativo',
    stars: 5,
  },
  {
    id: 'clip_02_soho_bingo_premio',
    order: 2,
    portal: 'Guia Gay Brasília',
    title: 'Clube Soho faz bingo com prêmio de R$ 1 mil',
    url: 'https://www.guiagaybrasilia.com.br/noticias/mercado/clube-soho-faz-bingo-com-premio-de-r-1-mil',
    date: '2023-10-10',
    img: 'https://static.wixstatic.com/media/02c8e0_da63c49468df471bab880d6b22889b7a~mv2.png',
    desc: 'Tradicional encontro de sexta-feira no Clube Soho une entretenimento, bingo recreativo com premiação especial e clima descontraído.',
    status: 'Ativo',
    stars: 5,
  },
  {
    id: 'clip_03_soho_premio_melhores_brasilia_2022',
    order: 3,
    portal: 'Guia Gay Brasília',
    title: 'Conheça os vencedores do Prêmio Melhores Brasília 2022',
    url: 'https://www.guiagaybrasilia.com.br/noticias/cultura/conheca-os-vencedores-do-premio-melhores-brasilia-2022',
    date: '2022-12-20',
    img: FALLBACK_SOHO_IMG,
    desc: 'Clube Soho em destaque entre os preferidos do público LGBTQIA+ no Prêmio Melhores Brasília promovido pelo Guia Gay Brasília.',
    status: 'Ativo',
    stars: 5,
  },
  {
    id: 'clip_04_soho_reabre_sauna',
    order: 4,
    portal: 'Guia Gay Brasília',
    title: 'Pós-quarentena: sauna gay Soho reabre nesta quarta (15)',
    url: 'https://www.guiagaybrasilia.com.br/noticias/hot/pos-quarentena-sauna-gay-soho-reabre-nesta-quarta-15',
    date: '2021-09-14',
    img: 'https://static.wixstatic.com/media/02c8e0_d33212751696481c8799745d56313db1~mv2.jpg',
    desc: 'Tradicional sauna gay de Brasília retoma atividades no Setor Comercial Sul com estrutura renovada e programação semanal completa.',
    status: 'Ativo',
    stars: 5,
  },
  {
    id: 'clip_05_soho_karaokes_saunas_5_capitais',
    order: 5,
    portal: 'Guia Gay Brasília',
    title: '15 karaokês em bares LGBT e saunas gays em 5 capitais',
    url: 'https://www.guiagaybrasilia.com.br/noticias/cultura/15-karaokes-em-bares-lgbt-e-saunas-gays-em-5-capitais',
    date: '2022-05-18',
    img: 'https://static.wixstatic.com/media/02c8e0_68da2cf6f8a84fc996443f245acff515~mv2.png',
    desc: 'Clube Soho representa Brasília na seleção nacional dos melhores karaokês em saunas gays e espaços LGBTQIA+ do Brasil.',
    status: 'Ativo',
    stars: 5,
  },
];

export function isLegacyRgClippingList(items: any[]): boolean {
  if (!Array.isArray(items) || items.length === 0) return true;
  return items.some((m) => {
    const url = String(m?.url || m?.link || '').toLowerCase();
    const title = String(m?.title || '').toLowerCase();
    const desc = String(m?.desc || '').toLowerCase();
    return (
      url.includes('rg-bar-club') ||
      url.includes('rgbarclub') ||
      url.includes('guiagaysaopaulo') ||
      url.includes('upgrade-club') ||
      title.includes('stank room') ||
      title.includes('upgrade club') ||
      desc.includes('rg bar') ||
      desc.includes('upgrade club')
    );
  });
}
