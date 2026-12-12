/**
 * Programação Oficial do Clube Soho — Brasília - DF (Dezembro, Janeiro, Fevereiro e Março)
 * Funcionamento diário (Segunda a Domingo), valores por faixa horária, cores temáticas,
 * gráfico interativo proporcional à lotação e atrações oficiais.
 */

export interface OfficialRadarSlot {
  time: string;
  start_time: string;
  end_time: string;
  val: number;
  lotacao: number; // Público estimado em pessoas naquele horário
  pct: number; // Percentual visual relativo ao pico do dia (0-100)
  vibe: string;
  isInterativos?: boolean;
}

export interface OfficialOperationDay {
  day: string;
  dayInt: number;
  eventTitle: string;
  color: string;
  themeLabel: string;
  profileLabel: string;
  estimatedAudience: number;
  openText: string;
  entryLimitText: string;
  priceAdv: string;
  priceDoor: string;
  promo: string;
  interativosHours: string;
  interativosCount: number;
  clubeDosCuecas?: boolean;
}

export interface OfficialMassageItem {
  id: string;
  name: string;
  durationOrDetail: string;
  price: number;
  description: string;
  image: string;
}

export interface OfficialEventTemplate {
  id: string;
  title: string;
  emoji: string;
  category: string;
  frequencyType: 'semanal' | 'mensal';
  dayOfWeek: string; // '0' = Dom, '1' = Seg, ..., '6' = Sáb
  weekOfMonth: string[]; // ['1']..['5']
  infoFrequencia: string;
  specificDate: string;
  date: string; // Primeira ocorrência em Dezembro (para compatibilidade com campos legados)
  selectedDates: string[];
  startTime: string;
  endTime: string;
  entryLimit: string;
  time: string;
  priceAdvance: number; // Valor pelo site (antecipado)
  priceDoor: number; // Valor no balcão
  promo: string;
  desafio: string;
  interativosCount: number;
  interativosSchedule: string;
  estimatedAudience: number;
  color: string;
  colorName: string;
  theme: string;
  profileGroup: string;
  clubeDosCuecas?: boolean;
  imageUrl: string;
  socialShareImage: string;
  description: string;
  highlight: string;
  audience: string;
  publico: string;
  hashtags: string;
  tags: string;
  dateTags: Record<string, string>;
}

/**
 * Retorna true para eventos vinculados ao selo oficial Clube dos Cuecas
 * (todos os eventos de Sexta [5], Sábado [6] e Domingo [0]).
 */
export function isClubeDosCuecasEvent(
  evOrDay?: any,
  fallbackDate?: Date | string | null
): boolean {
  if (typeof evOrDay === 'number') {
    return evOrDay === 5 || evOrDay === 6 || evOrDay === 0;
  }
  if (evOrDay && typeof evOrDay === 'object') {
    if (evOrDay.clubeDosCuecas === true) return true;
    const titleLow = String(evOrDay.title || evOrDay.eventTitle || '').toLowerCase();
    if (titleLow.includes('clube dos cuecas') || titleLow.includes('sexta hot') || titleLow.includes('domingayra')) {
      return true;
    }
    const rawDow = evOrDay.dayOfWeek ?? evOrDay.dayInt;
    if (rawDow !== undefined && rawDow !== null && String(rawDow).trim() !== '') {
      const parsed = Number(rawDow);
      if (parsed === 5 || parsed === 6 || parsed === 0) return true;
    }
  }
  if (fallbackDate) {
    const dt =
      fallbackDate instanceof Date
        ? fallbackDate
        : new Date(
            String(fallbackDate).includes('T')
              ? String(fallbackDate)
              : `${String(fallbackDate)}T12:00:00`
          );
    if (!Number.isNaN(dt.getTime())) {
      const d = dt.getDay();
      return d === 5 || d === 6 || d === 0;
    }
  }
  return false;
}

/**
 * Gera todas as datas YYYY-MM-DD dentro de Dezembro, Janeiro, Fevereiro e Março
 * (cobrindo os ciclos Dez 2025–Mar 2026 e Dez 2026–Mar 2027)
 * correspondentes ao dia da semana e semana(s) do mês.
 */
function buildDecToMarDates(dayOfWeek: number, weekOfMonth?: number[]): string[] {
  const targetMonths: Array<{ year: number; month: number }> = [
    // Ciclo 2025/2026
    { year: 2025, month: 11 }, // Dez 2025
    { year: 2026, month: 0 },  // Jan 2026
    { year: 2026, month: 1 },  // Fev 2026
    { year: 2026, month: 2 },  // Mar 2026
    // Ciclo 2026/2027
    { year: 2026, month: 11 }, // Dez 2026
    { year: 2027, month: 0 },  // Jan 2027
    { year: 2027, month: 1 },  // Fev 2027
    { year: 2027, month: 2 },  // Mar 2027
  ];

  const dates: string[] = [];
  for (const { year, month } of targetMonths) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const dt = new Date(year, month, day, 12, 0, 0);
      if (dt.getDay() !== dayOfWeek) continue;
      const occ = Math.ceil(day / 7);
      if (!weekOfMonth || weekOfMonth.includes(occ)) {
        const ymd = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        dates.push(ymd);
      }
    }
  }
  return dates;
}

export const OFFICIAL_EVENT_GRADIENT =
  'linear-gradient(135deg, #EC222C 0%, #C81143 52%, #9E1644 78%, #49286E 100%)';

export const OFFICIAL_EVENT_TINT_GRADIENT =
  'linear-gradient(135deg, rgba(236, 34, 44, 0.42) 0%, rgba(200, 17, 67, 0.44) 55%, rgba(73, 40, 110, 0.48) 100%)';

export const OFFICIAL_EVENT_COLOR = '#EC222C';

/**
 * Cores oficiais dos eventos do Clube Soho por dia da semana (0=Dom..6=Sáb):
 * SEGUNDA: AZUL (Relaxante) | Maduros | Tema Retrô
 * TERÇA: VERDE (Universitários) | Misto | Tema Colegial
 * QUARTA: ROXO (Karaokê) | Maduros | Tema Musical
 * QUINTA: AMARELO (Ursos) | Misto | Tema Ursos
 * SEXTA: LARANJA (Bingo) | Maduros | Tema Bingo
 * SÁBADO: VERMELHO (Clube dos Cuecas) | Jovens | Tema Balada
 * DOMINGO: ROSA (Domingueira) | Jovens | Tema Balada
 */
export const OFFICIAL_DAY_EVENT_COLORS: Record<
  number,
  { hex: string; label: string; categoryLabel: string; profile: string; theme: string }
> = {
  1: { hex: '#2563eb', label: 'Azul', categoryLabel: 'Relaxante', profile: 'Maduros', theme: 'Tema Retrô' },
  2: { hex: '#16a34a', label: 'Verde', categoryLabel: 'Universitários', profile: 'Misto', theme: 'Tema Colegial' },
  3: { hex: '#9333ea', label: 'Roxo', categoryLabel: 'Karaokê', profile: 'Maduros', theme: 'Tema Musical' },
  4: { hex: '#eab308', label: 'Amarelo', categoryLabel: 'Ursos', profile: 'Misto', theme: 'Tema Ursos' },
  5: { hex: '#f97316', label: 'Laranja', categoryLabel: 'Bingo', profile: 'Maduros', theme: 'Tema Bingo' },
  6: { hex: '#dc2626', label: 'Vermelho', categoryLabel: 'Clube dos Cuecas', profile: 'Jovens', theme: 'Tema Balada' },
  0: { hex: '#ec4899', label: 'Rosa', categoryLabel: 'Domingueira', profile: 'Jovens', theme: 'Tema Balada' },
};

/**
 * Público estimado oficial por dia da semana (0=Dom..6=Sáb)
 */
export const OFFICIAL_DAY_ESTIMATED_AUDIENCE: Record<number, number> = {
  1: 50,  // Segunda - 50 pessoas
  2: 60,  // Terça - 60 pessoas
  3: 80,  // Quarta - 80 pessoas
  4: 80,  // Quinta - 80 pessoas
  5: 100, // Sexta - 100 pessoas
  6: 150, // Sábado - 150 pessoas
  0: 130, // Domingo - 130 pessoas
};

export function getOfficialEventColor(
  dayOfWeek?: string | number | null,
  fallbackDate?: Date | string | null,
  customColor?: string
): string {
  if (customColor && /^#[0-9a-f]{3,8}$/i.test(customColor.trim())) {
    const trimmed = customColor.trim().toLowerCase();
    // Ignora apenas o azul legado padrão quando o dia da semana tiver cor oficial própria
    if (trimmed !== '#3b4cff') {
      return customColor.trim();
    }
  }

  let dow: number | null = null;
  if (dayOfWeek !== undefined && dayOfWeek !== null && String(dayOfWeek).trim() !== '') {
    const parsed = Number(dayOfWeek);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 6) {
      dow = parsed;
    }
  }

  if (dow === null && fallbackDate) {
    const dt =
      fallbackDate instanceof Date
        ? fallbackDate
        : new Date(
            String(fallbackDate).includes('T')
              ? String(fallbackDate)
              : `${String(fallbackDate)}T12:00:00`
          );
    if (!Number.isNaN(dt.getTime())) {
      dow = dt.getDay();
    }
  }

  if (dow !== null && OFFICIAL_DAY_EVENT_COLORS[dow]) {
    return OFFICIAL_DAY_EVENT_COLORS[dow].hex;
  }

  return OFFICIAL_EVENT_COLOR;
}

/**
 * Retorna janela oficial de Interativos & DJs por dia da semana (0=Dom..6=Sáb)
 */
export function getInterativosWindowForDay(dayOfWeek: number): {
  isOpen: boolean;
  label: string;
  startHour: string;
  endHour: string;
  count: number;
  summary: string;
} {
  if (dayOfWeek === 5) {
    return {
      isOpen: true,
      label: 'DJ + Interativo (21h às 23h)',
      startHour: '21:00',
      endHour: '23:00',
      count: 2,
      summary: 'Bingo Recreativo + DJ + Interativo',
    };
  }
  if (dayOfWeek === 6) {
    return {
      isOpen: true,
      label: 'DJ + Interativo (21h às 23h)',
      startHour: '21:00',
      endHour: '23:00',
      count: 3,
      summary: 'Com DJ + Interativo',
    };
  }
  if (dayOfWeek === 0) {
    return {
      isOpen: true,
      label: 'DJ + Interativo (19h às 21h)',
      startHour: '19:00',
      endHour: '21:00',
      count: 2,
      summary: 'Com DJ + Interativo',
    };
  }
  if (dayOfWeek === 1 || dayOfWeek === 2) {
    return {
      isOpen: false,
      label: '19h às 21h',
      startHour: '19:00',
      endHour: '21:00',
      count: 0,
      summary: '',
    };
  }
  if (dayOfWeek === 3 || dayOfWeek === 4) {
    return {
      isOpen: false,
      label: '20h às 22h',
      startHour: '20:00',
      endHour: '22:00',
      count: 0,
      summary: '',
    };
  }
  return {
    isOpen: false,
    label: '',
    startHour: '',
    endHour: '',
    count: 0,
    summary: '',
  };
}

/**
 * Tabela oficial de Massagens do Clube Soho
 */
export const OFFICIAL_MASSAGES: OfficialMassageItem[] = [
  {
    id: 'massagem-relaxante-30',
    name: 'Massagem Relaxante (30min)',
    durationOrDetail: '30 minutos',
    price: 120,
    description: 'Sessão de 30 minutos com técnicas relaxantes para aliviar tensões musculares e renovar as energias.',
    image: 'https://static.wixstatic.com/media/02c8e0_2f210e1d84dd49f6af63081f28221ed4~mv2.jpeg',
  },
  {
    id: 'massagem-desportiva-30',
    name: 'Massagem Desportiva (30min)',
    durationOrDetail: '30 minutos',
    price: 120,
    description: 'Sessão de 30 minutos focada em recuperação muscular profunda, alívio de dores e soltura miofascial.',
    image: 'https://static.wixstatic.com/media/02c8e0_c292b0f6c9bc496291b1a777edecc07f~mv2.webp',
  },
  {
    id: 'massagem-esfoliante-40',
    name: 'Massagem Esfoliante (40min)',
    durationOrDetail: '40 minutos',
    price: 120,
    description: 'Sessão de 40 minutos combinando esfoliação corporal revitalizante e massagem relaxante.',
    image: 'https://static.wixstatic.com/media/02c8e0_c5ed694d9f4a402a862b3a5ce8457302~mv2.jpg',
  },
  {
    id: 'massagem-relaxante-ventosas-40',
    name: 'Massagem Relaxante + Ventosas (40min)',
    durationOrDetail: '40 minutos',
    price: 150,
    description: 'Sessão completa de 40 minutos unindo massagem relaxante com terapia de ventosas.',
    image: 'https://static.wixstatic.com/media/02c8e0_d67fb40be74f45a6a67ee8c9e39dbf3b~mv2.jpg',
  },
  {
    id: 'massagem-ventosas-2-grupos',
    name: 'Massagem com Ventosas (2 Grupos Musculares)',
    durationOrDetail: '2 Grupos Musculares',
    price: 150,
    description: 'Aplicação terapêutica de ventosas em dois grupos musculares para alívio intenso de tensão.',
    image: 'https://static.wixstatic.com/media/02c8e0_d1b3856fe8df4675abbe617865a8391f~mv2.jpg',
  },
  {
    id: 'massagem-ventosas-1-grupo',
    name: 'Massagem com Ventosas (1 Grupo Muscular)',
    durationOrDetail: '1 Grupo Muscular',
    price: 120,
    description: 'Aplicação direcionada de ventosas em um grupo muscular específico.',
    image: 'https://static.wixstatic.com/media/02c8e0_d1b3856fe8df4675abbe617865a8391f~mv2.jpg',
  },
];

/**
 * Dias de funcionamento oficiais do Clube Soho — Aberto todos os dias (Segunda a Domingo)
 */
export const OFFICIAL_OPERATION_DAYS: OfficialOperationDay[] = [
  {
    day: 'SEGUNDA',
    dayInt: 1,
    eventTitle: 'SEGUNDONA',
    color: OFFICIAL_DAY_EVENT_COLORS[1].hex,
    themeLabel: 'Tema Retrô • Relaxante',
    profileLabel: 'Maduros',
    estimatedAudience: 50,
    openText: '15H - 22H',
    entryLimitText: 'ENTRADA PERMITIDA ATÉ AS 21H',
    priceAdv: 'R$ 40,00',
    priceDoor: 'R$ 50,00',
    promo: 'Karaokê + Rodadas de cerveja e refri liberada das 19h às 20h!',
    interativosHours: '',
    interativosCount: 0,
  },
  {
    day: 'TERÇA',
    dayInt: 2,
    eventTitle: 'RELAXXX',
    color: OFFICIAL_DAY_EVENT_COLORS[2].hex,
    themeLabel: 'Tema Colegial • Universitários',
    profileLabel: 'Misto',
    estimatedAudience: 60,
    openText: '15H - 22H',
    entryLimitText: 'ENTRADA PERMITIDA ATÉ AS 21H',
    priceAdv: 'R$ 40,00',
    priceDoor: 'R$ 50,00',
    promo: 'Happy Hour das 18h às 20h',
    interativosHours: '',
    interativosCount: 0,
  },
  {
    day: 'QUARTA',
    dayInt: 3,
    eventTitle: 'KARALHOKE',
    color: OFFICIAL_DAY_EVENT_COLORS[3].hex,
    themeLabel: 'Tema Musical • Karaokê',
    profileLabel: 'Maduros',
    estimatedAudience: 80,
    openText: '15H - 23H',
    entryLimitText: 'ENTRADA PERMITIDA ATÉ AS 22H',
    priceAdv: 'R$ 40,00',
    priceDoor: 'R$ 50,00',
    promo: 'Happy Hour das 18h às 20h',
    interativosHours: '',
    interativosCount: 0,
  },
  {
    day: 'QUINTA',
    dayInt: 4,
    eventTitle: 'QUINTAS INTENÇÕES',
    color: OFFICIAL_DAY_EVENT_COLORS[4].hex,
    themeLabel: 'Tema Ursos • Ursos',
    profileLabel: 'Misto',
    estimatedAudience: 80,
    openText: '15H - 23H',
    entryLimitText: 'ENTRADA PERMITIDA ATÉ AS 22H',
    priceAdv: 'R$ 40,00',
    priceDoor: 'R$ 50,00',
    promo: 'Happy Hour das 18h às 20h',
    interativosHours: '',
    interativosCount: 0,
  },
  {
    day: 'SEXTA',
    dayInt: 5,
    eventTitle: 'SEXTA HOT',
    color: OFFICIAL_DAY_EVENT_COLORS[5].hex,
    themeLabel: 'Tema Bingo • Bingo',
    profileLabel: 'Maduros',
    estimatedAudience: 100,
    openText: '15H - 00H',
    entryLimitText: 'ENTRADA PERMITIDA ATÉ AS 23H',
    priceAdv: 'R$ 50,00',
    priceDoor: 'R$ 60,00',
    promo: 'Bingo Recreativo + Interativo',
    interativosHours: 'Bingo + Interativo',
    interativosCount: 2,
    clubeDosCuecas: true,
  },
  {
    day: 'SÁBADO',
    dayInt: 6,
    eventTitle: 'CLUBE DOS CUECAS',
    color: OFFICIAL_DAY_EVENT_COLORS[6].hex,
    themeLabel: 'Tema Balada • Clube dos Cuecas',
    profileLabel: 'Jovens',
    estimatedAudience: 150,
    openText: '15H - 00H',
    entryLimitText: 'ENTRADA PERMITIDA ATÉ AS 23H',
    priceAdv: 'R$ 50,00',
    priceDoor: 'R$ 60,00',
    promo: 'Com DJ + Interativo',
    interativosHours: 'DJ + Interativo',
    interativosCount: 3,
    clubeDosCuecas: true,
  },
  {
    day: 'DOMINGO',
    dayInt: 0,
    eventTitle: 'DOMINGAYRA',
    color: OFFICIAL_DAY_EVENT_COLORS[0].hex,
    themeLabel: 'Tema Balada • Domingueira',
    profileLabel: 'Jovens',
    estimatedAudience: 130,
    openText: '15H - 22H',
    entryLimitText: 'ENTRADA PERMITIDA ATÉ AS 21H',
    priceAdv: 'R$ 50,00',
    priceDoor: 'R$ 60,00',
    promo: 'Com DJ + Interativo',
    interativosHours: 'DJ + Interativo',
    interativosCount: 2,
    clubeDosCuecas: true,
  },
];

/**
 * Clube Soho funciona todos os dias da semana (Segunda a Domingo)
 */
export const OFFICIAL_RADAR_CLOSED_DAYS: Record<number, boolean> = {
  0: false, // Domingo: 15h às 22h
  1: false, // Segunda: 15h às 22h
  2: false, // Terça: 15h às 22h
  3: false, // Quarta: 15h às 23h
  4: false, // Quinta: 15h às 23h
  5: false, // Sexta: 15h às 00h
  6: false, // Sábado: 15h às 00h
};

/**
 * Normaliza qualquer legenda longa do gráfico interativo para rótulos curtos e diretos.
 */
export function shortenRadarVibe(vibe?: string, pct?: number): string {
  const raw = String(vibe || '').trim();
  const numericPct = Number(pct);
  const clean = raw
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}★✨🧖🌡️🎤🍺🔥👋🍻🐻⭐🎧💥]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (clean && clean.length <= 20 && !clean.includes('•') && !clean.includes('R$') && !clean.toLowerCase().includes('urelax')) {
    return clean;
  }

  const lower = clean.toLowerCase();
  if (lower.includes('última hora') || lower.includes('ultima hora') || lower.includes('encerr')) return 'Reta final';
  if (lower.includes('abertura')) return 'Vai começar';
  if (lower.includes('pico') || lower.includes('lotad') || lower.includes('fervendo') || lower.includes('auge') || lower.includes('cheia')) {
    return 'Está lotado';
  }

  if (!Number.isNaN(numericPct)) {
    if (numericPct >= 92) return 'Está lotado';
    if (numericPct >= 75) return 'Agora é a hora';
    if (numericPct >= 55) return 'Está quente';
    if (numericPct >= 35) return 'Está esquentando';
    if (numericPct >= 22) return 'Clima tranquilo';
    return 'Vai começar';
  }

  return 'Está quente';
}

/**
 * Grade proporcional do Gráfico Interativo por dia da semana (público real em pessoas):
 * Segunda: 50 | Terça: 60 | Quarta: 80 | Quinta: 80 | Sexta: 100 | Sábado: 150 | Domingo: 130
 */
const RADAR_SEGUNDA: OfficialRadarSlot[] = [
  { time: '15h', start_time: '15:00', end_time: '16:00', val: 15, lotacao: 10, pct: 18, vibe: 'Sauna & Relax' },
  { time: '16h', start_time: '16:00', end_time: '17:00', val: 16, lotacao: 14, pct: 26, vibe: 'Clima tranquilo' },
  { time: '17h', start_time: '17:00', end_time: '18:00', val: 17, lotacao: 18, pct: 34, vibe: 'Relax na sauna' },
  { time: '18h', start_time: '18:00', end_time: '19:00', val: 18, lotacao: 36, pct: 68, vibe: 'Começa a esquentar' },
  { time: '19h', start_time: '19:00', end_time: '20:00', val: 19, lotacao: 50, pct: 100, vibe: 'Pegando fogo', isInterativos: true },
  { time: '20h', start_time: '20:00', end_time: '21:00', val: 20, lotacao: 44, pct: 88, vibe: 'Agora é a hora', isInterativos: true },
  { time: '21h', start_time: '21:00', end_time: '22:00', val: 21, lotacao: 24, pct: 52, vibe: 'Reta final' },
];

const RADAR_TERCA: OfficialRadarSlot[] = [
  { time: '15h', start_time: '15:00', end_time: '16:00', val: 15, lotacao: 12, pct: 18, vibe: 'Sauna & Relax' },
  { time: '16h', start_time: '16:00', end_time: '17:00', val: 16, lotacao: 16, pct: 26, vibe: 'Clima tranquilo' },
  { time: '17h', start_time: '17:00', end_time: '18:00', val: 17, lotacao: 22, pct: 34, vibe: 'Relax na sauna' },
  { time: '18h', start_time: '18:00', end_time: '19:00', val: 18, lotacao: 44, pct: 72, vibe: 'Começa a esquentar' },
  { time: '19h', start_time: '19:00', end_time: '20:00', val: 19, lotacao: 60, pct: 100, vibe: 'Pegando fogo', isInterativos: true },
  { time: '20h', start_time: '20:00', end_time: '21:00', val: 20, lotacao: 52, pct: 86, vibe: 'Agora é a hora', isInterativos: true },
  { time: '21h', start_time: '21:00', end_time: '22:00', val: 21, lotacao: 28, pct: 50, vibe: 'Reta final' },
];

const RADAR_QUARTA: OfficialRadarSlot[] = [
  { time: '15h', start_time: '15:00', end_time: '16:00', val: 15, lotacao: 14, pct: 18, vibe: 'Sauna & Relax' },
  { time: '16h', start_time: '16:00', end_time: '17:00', val: 16, lotacao: 20, pct: 26, vibe: 'Clima tranquilo' },
  { time: '17h', start_time: '17:00', end_time: '18:00', val: 17, lotacao: 26, pct: 34, vibe: 'Relax na sauna' },
  { time: '18h', start_time: '18:00', end_time: '19:00', val: 18, lotacao: 54, pct: 68, vibe: 'Começa a esquentar' },
  { time: '19h', start_time: '19:00', end_time: '20:00', val: 19, lotacao: 68, pct: 84, vibe: 'Está quente' },
  { time: '20h', start_time: '20:00', end_time: '21:00', val: 20, lotacao: 80, pct: 100, vibe: 'Pegando fogo', isInterativos: true },
  { time: '21h', start_time: '21:00', end_time: '22:00', val: 21, lotacao: 74, pct: 92, vibe: 'Agora é a hora', isInterativos: true },
  { time: '22h', start_time: '22:00', end_time: '23:00', val: 22, lotacao: 44, pct: 56, vibe: 'Reta final' },
];

const RADAR_QUINTA: OfficialRadarSlot[] = [
  { time: '15h', start_time: '15:00', end_time: '16:00', val: 15, lotacao: 14, pct: 18, vibe: 'Sauna & Relax' },
  { time: '16h', start_time: '16:00', end_time: '17:00', val: 16, lotacao: 20, pct: 26, vibe: 'Clima tranquilo' },
  { time: '17h', start_time: '17:00', end_time: '18:00', val: 17, lotacao: 28, pct: 34, vibe: 'Relax na sauna' },
  { time: '18h', start_time: '18:00', end_time: '19:00', val: 18, lotacao: 56, pct: 70, vibe: 'Começa a esquentar' },
  { time: '19h', start_time: '19:00', end_time: '20:00', val: 19, lotacao: 70, pct: 86, vibe: 'Está quente' },
  { time: '20h', start_time: '20:00', end_time: '21:00', val: 20, lotacao: 80, pct: 100, vibe: 'Pegando fogo', isInterativos: true },
  { time: '21h', start_time: '21:00', end_time: '22:00', val: 21, lotacao: 72, pct: 90, vibe: 'Agora é a hora', isInterativos: true },
  { time: '22h', start_time: '22:00', end_time: '23:00', val: 22, lotacao: 42, pct: 54, vibe: 'Reta final' },
];

const RADAR_SEXTA: OfficialRadarSlot[] = [
  { time: '15h', start_time: '15:00', end_time: '16:00', val: 15, lotacao: 18, pct: 18, vibe: 'Sauna & Relax' },
  { time: '16h', start_time: '16:00', end_time: '17:00', val: 16, lotacao: 26, pct: 26, vibe: 'Clima tranquilo' },
  { time: '17h', start_time: '17:00', end_time: '18:00', val: 17, lotacao: 34, pct: 34, vibe: 'Relax na sauna' },
  { time: '18h', start_time: '18:00', end_time: '19:00', val: 18, lotacao: 66, pct: 66, vibe: 'Começa a esquentar' },
  { time: '19h', start_time: '19:00', end_time: '20:00', val: 19, lotacao: 80, pct: 80, vibe: 'Está quente' },
  { time: '20h', start_time: '20:00', end_time: '21:00', val: 20, lotacao: 92, pct: 92, vibe: 'Pegando fogo' },
  { time: '21h', start_time: '21:00', end_time: '22:00', val: 21, lotacao: 100, pct: 100, vibe: 'Auge da noite', isInterativos: true },
  { time: '22h', start_time: '22:00', end_time: '23:00', val: 22, lotacao: 92, pct: 92, vibe: 'Pegando fogo', isInterativos: true },
  { time: '23h', start_time: '23:00', end_time: '00:00', val: 23, lotacao: 56, pct: 56, vibe: 'Reta final' },
];

const RADAR_SABADO: OfficialRadarSlot[] = [
  { time: '15h', start_time: '15:00', end_time: '16:00', val: 15, lotacao: 24, pct: 16, vibe: 'Sauna & Relax' },
  { time: '16h', start_time: '16:00', end_time: '17:00', val: 16, lotacao: 38, pct: 25, vibe: 'Clima tranquilo' },
  { time: '17h', start_time: '17:00', end_time: '18:00', val: 17, lotacao: 50, pct: 34, vibe: 'Relax na sauna' },
  { time: '18h', start_time: '18:00', end_time: '19:00', val: 18, lotacao: 96, pct: 64, vibe: 'Começa a esquentar' },
  { time: '19h', start_time: '19:00', end_time: '20:00', val: 19, lotacao: 120, pct: 80, vibe: 'Está quente' },
  { time: '20h', start_time: '20:00', end_time: '21:00', val: 20, lotacao: 138, pct: 92, vibe: 'Pegando fogo' },
  { time: '21h', start_time: '21:00', end_time: '22:00', val: 21, lotacao: 150, pct: 100, vibe: 'Auge da noite', isInterativos: true },
  { time: '22h', start_time: '22:00', end_time: '23:00', val: 22, lotacao: 144, pct: 96, vibe: 'Pegando fogo', isInterativos: true },
  { time: '23h', start_time: '23:00', end_time: '00:00', val: 23, lotacao: 96, pct: 64, vibe: 'Reta final' },
];

const RADAR_DOMINGO: OfficialRadarSlot[] = [
  { time: '15h', start_time: '15:00', end_time: '16:00', val: 15, lotacao: 22, pct: 18, vibe: 'Sauna & Relax' },
  { time: '16h', start_time: '16:00', end_time: '17:00', val: 16, lotacao: 34, pct: 26, vibe: 'Clima tranquilo' },
  { time: '17h', start_time: '17:00', end_time: '18:00', val: 17, lotacao: 44, pct: 34, vibe: 'Relax na sauna' },
  { time: '18h', start_time: '18:00', end_time: '19:00', val: 18, lotacao: 102, pct: 78, vibe: 'Começa a esquentar' },
  { time: '19h', start_time: '19:00', end_time: '20:00', val: 19, lotacao: 130, pct: 100, vibe: 'Auge da noite', isInterativos: true },
  { time: '20h', start_time: '20:00', end_time: '21:00', val: 20, lotacao: 114, pct: 88, vibe: 'Pegando fogo', isInterativos: true },
  { time: '21h', start_time: '21:00', end_time: '22:00', val: 21, lotacao: 62, pct: 48, vibe: 'Reta final' },
];

export const OFFICIAL_RADAR_SCHEDULE: Record<number, OfficialRadarSlot[]> = {
  0: RADAR_DOMINGO,
  1: RADAR_SEGUNDA,
  2: RADAR_TERCA,
  3: RADAR_QUARTA,
  4: RADAR_QUINTA,
  5: RADAR_SEXTA,
  6: RADAR_SABADO,
};

/**
 * 7 Eventos Semanais Oficiais do Clube Soho — cadastrados com datas para
 * Dezembro, Janeiro, Fevereiro e Março.
 */
export const OFFICIAL_EVENTS: OfficialEventTemplate[] = (() => {
  const monDates = [
    '2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28',
    '2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25',
    '2027-02-01', '2027-02-08', '2027-02-15', '2027-02-22',
    '2027-03-01', '2027-03-08', '2027-03-15', '2027-03-22', '2027-03-29',
  ];
  const tueDates = [
    '2026-12-01', '2026-12-08', '2026-12-15', '2026-12-22', '2026-12-29',
    '2027-01-05', '2027-01-12', '2027-01-19', '2027-01-26',
    '2027-02-02', '2027-02-09', '2027-02-16', '2027-02-23',
    '2027-03-02', '2027-03-09', '2027-03-16', '2027-03-23', '2027-03-30',
  ];
  const wedDates = [
    '2026-12-02', '2026-12-09', '2026-12-16', '2026-12-23', '2026-12-30',
    '2027-01-06', '2027-01-13', '2027-01-20', '2027-01-27',
    '2027-02-03', '2027-02-10', '2027-02-17', '2027-02-24',
    '2027-03-03', '2027-03-10', '2027-03-17', '2027-03-24', '2027-03-31',
  ];
  const thuDates = [
    '2026-12-03', '2026-12-10', '2026-12-17',
    '2027-01-07', '2027-01-14', '2027-01-21', '2027-01-28',
    '2027-02-04', '2027-02-11', '2027-02-18', '2027-02-25',
    '2027-03-04', '2027-03-11', '2027-03-18', '2027-03-25',
  ];
  const friDates = [
    '2026-12-04', '2026-12-11', '2026-12-18',
    '2027-01-08', '2027-01-15', '2027-01-22', '2027-01-29',
    '2027-02-05', '2027-02-12', '2027-02-19', '2027-02-26',
    '2027-03-05', '2027-03-12', '2027-03-19', '2027-03-26',
  ];
  const satDates = [
    '2026-12-05', '2026-12-12', '2026-12-19', '2026-12-26',
    '2027-01-02', '2027-01-09', '2027-01-16', '2027-01-23', '2027-01-30',
    '2027-02-06', '2027-02-13', '2027-02-20', '2027-02-27',
    '2027-03-06', '2027-03-13', '2027-03-20', '2027-03-27',
  ];
  const sunDates = [
    '2026-12-06', '2026-12-13', '2026-12-20', '2026-12-27',
    '2027-01-03', '2027-01-10', '2027-01-17', '2027-01-24', '2027-01-31',
    '2027-02-07', '2027-02-14', '2027-02-21', '2027-02-28',
    '2027-03-07', '2027-03-14', '2027-03-21', '2027-03-28',
  ];

  return [
    // 1. TODA SEGUNDA — SEGUNDONA (AZUL - Relaxante - Maduros - Tema Retrô)
    {
      id: 'soho-segundona',
      title: 'SEGUNDONA',
      emoji: '🔵',
      category: 'semanal',
      frequencyType: 'semanal',
      dayOfWeek: '1',
      weekOfMonth: ['1', '2', '3', '4', '5'],
      infoFrequencia: 'Toda Segunda-Feira',
      specificDate: '',
      date: monDates[0] || '2026-12-07',
      selectedDates: monDates,
      startTime: '15:00',
      endTime: '22:00',
      entryLimit: '21:00',
      time: '15:00 às 22:00',
      priceAdvance: 40,
      priceDoor: 50,
      promo: 'Promoção da Primeira Hora • Karaokê + Rodadas de cerveja e refri liberada das 19h às 20h',
      desafio: '',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 50,
      color: OFFICIAL_DAY_EVENT_COLORS[1].hex,
      colorName: 'Azul',
      theme: 'Tema Retrô',
      profileGroup: 'Maduros',
      imageUrl: 'https://static.wixstatic.com/media/02c8e0_b77eaab5a18c45d4a4674da8c1d336a0~mv2.jpg',
      socialShareImage: 'https://static.wixstatic.com/media/02c8e0_b77eaab5a18c45d4a4674da8c1d336a0~mv2.jpg',
      description: 'A Segundona do Clube Soho transforma o início da semana no melhor momento para relaxar na sauna, aproveitar nossas massagens e curtir o clima retrô no sigilo. A noite conta com Karaokê, área de darkroom, corredores e área de bar liberado para começar a semana no melhor astral.',
      highlight: 'Karaokê + área de darkroom, corredores e bar liberado • Tema Retrô.',
      audience: 'Maduros, frequentadores discretos e quem busca relaxamento, sauna e clima retrô.',
      publico: 'Maduros • Tema Retrô (Relaxante)',
      hashtags: '#Segundona #ClubeSoho #TemaRetro #Relaxante #Karaoke #Brasilia',
      tags: '#Segundona #ClubeSoho #TemaRetro #Relaxante #Karaoke',
      dateTags: {},
    },

    // 2. TODA TERÇA — RELAXXX (VERDE - Universitários - Misto - Tema Colegial)
    {
      id: 'soho-urelax',
      title: 'RELAXXX',
      emoji: '🟢',
      category: 'semanal',
      frequencyType: 'semanal',
      dayOfWeek: '2',
      weekOfMonth: ['1', '2', '3', '4', '5'],
      infoFrequencia: 'Toda Terça-Feira',
      specificDate: '',
      date: tueDates[0] || '2026-12-01',
      selectedDates: tueDates,
      startTime: '15:00',
      endTime: '22:00',
      entryLimit: '21:00',
      time: '15:00 às 22:00',
      priceAdvance: 40,
      priceDoor: 50,
      promo: 'Promoção da Primeira Hora • Happy Hour das 18h às 20h',
      desafio: '',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 60,
      color: OFFICIAL_DAY_EVENT_COLORS[2].hex,
      colorName: 'Verde',
      theme: 'Tema Colegial',
      profileGroup: 'Misto',
      imageUrl: 'https://static.wixstatic.com/media/02c8e0_0e051285c7584fe4b8f4549e653033bc~mv2.jpg',
      socialShareImage: 'https://static.wixstatic.com/media/02c8e0_0e051285c7584fe4b8f4549e653033bc~mv2.jpg',
      description: 'A terça-feira RELAXXX é o convite perfeito para relaxar, destravar o corpo e fugir da rotina. Com clima descontraído, tema colegial e público misto com forte presença universitária, você aproveita as saunas, massagens, darkroom, corredores e área de bar liberado.',
      highlight: 'Ambiente relaxante com área de darkroom, corredores e bar liberado • Tema Colegial.',
      audience: 'Público misto, universitários e homens que buscam relaxamento e boas conexões.',
      publico: 'Misto • Tema Colegial (Universitários)',
      hashtags: '#Relaxxx #ClubeSoho #Universitarios #TemaColegial #HappyHour #Brasilia',
      tags: '#Relaxxx #ClubeSoho #Universitarios #TemaColegial #HappyHour',
      dateTags: {},
    },

    // 3. TODA QUARTA — KARALHOKE (ROXO - Karaokê - Maduros - Tema Musical)
    {
      id: 'soho-karalhoke',
      title: 'KARALHOKE',
      emoji: '🟣',
      category: 'semanal',
      frequencyType: 'semanal',
      dayOfWeek: '3',
      weekOfMonth: ['1', '2', '3', '4', '5'],
      infoFrequencia: 'Toda Quarta-Feira',
      specificDate: '',
      date: wedDates[0] || '2026-12-02',
      selectedDates: wedDates,
      startTime: '15:00',
      endTime: '23:00',
      entryLimit: '22:00',
      time: '15:00 às 23:00',
      priceAdvance: 40,
      priceDoor: 50,
      promo: 'Promoção da Primeira Hora • Happy Hour das 18h às 20h',
      desafio: '',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 80,
      color: OFFICIAL_DAY_EVENT_COLORS[3].hex,
      colorName: 'Roxo',
      theme: 'Tema Musical',
      profileGroup: 'Maduros',
      imageUrl: 'https://static.wixstatic.com/media/02c8e0_460a9b63b68f4828910bbc8ae888a122~mv2.jpg',
      socialShareImage: 'https://static.wixstatic.com/media/02c8e0_460a9b63b68f4828910bbc8ae888a122~mv2.jpg',
      description: 'A tradicional quarta-feira de karaokê do Clube Soho! No KARALHOKE você solta a voz no tema musical, confraterniza no bar e curte toda a estrutura da sauna, darkroom, corredores e cabines até as 23h.',
      highlight: 'Karaokê animado, área de darkroom, corredores e bar liberado • Tema Musical.',
      audience: 'Público maduro, animado e amantes de música, paquera e boa companhia.',
      publico: 'Maduros • Tema Musical (Karaokê)',
      hashtags: '#Karalhoke #ClubeSoho #Karaoke #TemaMusical #HappyHour #Brasilia',
      tags: '#Karalhoke #ClubeSoho #Karaoke #TemaMusical #HappyHour',
      dateTags: {},
    },

    // 4. TODA QUINTA — QUINTAS INTENÇÕES (AMARELO - Ursos - Misto - Tema Ursos)
    {
      id: 'soho-quintas-intencoes',
      title: 'QUINTAS INTENÇÕES',
      emoji: '🟡',
      category: 'semanal',
      frequencyType: 'semanal',
      dayOfWeek: '4',
      weekOfMonth: ['1', '2', '3', '4', '5'],
      infoFrequencia: 'Toda Quinta-Feira',
      specificDate: '',
      date: thuDates[0] || '2026-12-03',
      selectedDates: thuDates,
      startTime: '15:00',
      endTime: '23:00',
      entryLimit: '22:00',
      time: '15:00 às 23:00',
      priceAdvance: 40,
      priceDoor: 50,
      promo: 'Promoção da Primeira Hora • Happy Hour das 18h às 20h',
      desafio: '',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 80,
      color: OFFICIAL_DAY_EVENT_COLORS[4].hex,
      colorName: 'Amarelo',
      theme: 'Tema Ursos',
      profileGroup: 'Misto',
      imageUrl: 'https://static.wixstatic.com/media/02c8e0_4f7791a55f444d6790fb736ba0905944~mv2.jpg',
      socialShareImage: 'https://static.wixstatic.com/media/02c8e0_4f7791a55f444d6790fb736ba0905944~mv2.jpg',
      description: 'Quinta-feira é o ponto de encontro da comunidade ursina e admiradores em Brasília! Na QUINTAS INTENÇÕES, homens peludos, barbudos, parrudos e admiradores se encontram em um clima livre e acolhedor com darkroom, corredores e área de bar liberado até as 23h.',
      highlight: 'Encontro da comunidade ursina com área de darkroom, corredores e bar liberado.',
      audience: 'Público misto, ursos, barbudos, peludos e admiradores da estética masculina.',
      publico: 'Misto • Tema Ursos',
      hashtags: '#QuintasIntencoes #ClubeSoho #Ursos #Bears #HappyHour #Brasilia',
      tags: '#QuintasIntencoes #ClubeSoho #Ursos #Bears #HappyHour',
      dateTags: {},
    },

    // 5. TODA SEXTA — SEXTA HOT (LARANJA - Bingo - Maduros - Tema Bingo | Clube dos Cuecas)
    {
      id: 'soho-sexta-hot',
      title: 'SEXTA HOT',
      emoji: '🟠',
      category: 'semanal',
      frequencyType: 'semanal',
      dayOfWeek: '5',
      weekOfMonth: ['1', '2', '3', '4', '5'],
      infoFrequencia: 'Toda Sexta-Feira',
      specificDate: '',
      date: friDates[0] || '2026-12-04',
      selectedDates: friDates,
      startTime: '15:00',
      endTime: '00:00',
      entryLimit: '23:00',
      time: '15:00 às 00:00',
      priceAdvance: 50,
      priceDoor: 60,
      promo: '',
      desafio: 'Bingo Recreativo + Interativo',
      interativosCount: 2,
      interativosSchedule: '21h às 23h',
      estimatedAudience: 100,
      color: OFFICIAL_DAY_EVENT_COLORS[5].hex,
      colorName: 'Laranja',
      theme: 'Tema Bingo',
      profileGroup: 'Maduros',
      clubeDosCuecas: true,
      imageUrl: 'https://static.wixstatic.com/media/02c8e0_cf45977f00da4353a3e84aa3853114d6~mv2.jpg',
      socialShareImage: 'https://static.wixstatic.com/media/02c8e0_cf45977f00da4353a3e84aa3853114d6~mv2.jpg',
      description: 'A SEXTA HOT abre oficialmente o fim de semana do Clube dos Cuecas no Clube Soho com a combinação irresistível de diversão, sedução e muita pegação! Sempre com DJ residente convidado e interativos das 21h às 23h, além do tradicional Bingo Recreativo em uma noite quente e descontraída até a meia-noite.',
      highlight: 'Pista animada à noite, área de darkroom, corredores e área de bar liberado • Bingo Recreativo.',
      audience: 'Público maduro, fiel e homens em busca de diversão, prêmios e interação.',
      publico: 'Maduros • Tema Bingo • Clube dos Cuecas',
      hashtags: '#SextaHot #ClubeDosCuecas #ClubeSoho #Bingo #Interativo #Brasilia',
      tags: '#SextaHot #ClubeDosCuecas #ClubeSoho #Bingo #Interativo',
      dateTags: {},
    },

    // 6. TODO SÁBADO — CLUBE DOS CUECAS (VERMELHO - Clube dos Cuecas - Jovens - Tema Balada)
    {
      id: 'soho-clube-dos-cuecas',
      title: 'CLUBE DOS CUECAS',
      emoji: '🔴',
      category: 'semanal',
      frequencyType: 'semanal',
      dayOfWeek: '6',
      weekOfMonth: ['1', '2', '3', '4', '5'],
      infoFrequencia: 'Todo Sábado',
      specificDate: '',
      date: satDates[0] || '2026-12-05',
      selectedDates: satDates,
      startTime: '15:00',
      endTime: '00:00',
      entryLimit: '23:00',
      time: '15:00 às 00:00',
      priceAdvance: 50,
      priceDoor: 60,
      promo: '',
      desafio: 'Com DJ + Interativo',
      interativosCount: 3,
      interativosSchedule: '21h às 23h',
      estimatedAudience: 150,
      color: OFFICIAL_DAY_EVENT_COLORS[6].hex,
      colorName: 'Vermelho',
      theme: 'Tema Balada',
      profileGroup: 'Jovens',
      clubeDosCuecas: true,
      imageUrl: 'https://static.wixstatic.com/media/02c8e0_4bf1e8b5448a4b5e941539840ede0c44~mv2.jpg',
      socialShareImage: 'https://static.wixstatic.com/media/02c8e0_4bf1e8b5448a4b5e941539840ede0c44~mv2.jpg',
      description: 'O maior sucesso do Clube Soho em Brasília! Todo sábado o CLUBE DOS CUECAS entrega energia máxima em clima de balada, sempre com DJ residente convidado e interativos das 21h às 23h, darkroom completo, sling, cabines e pista animada até a meia-noite.',
      highlight: 'Pista animada à noite, área de darkroom, corredores e área de bar liberado.',
      audience: 'Público jovem, animado e frequentadores que curtem balada, DJ e muita interação.',
      publico: 'Jovens • Tema Balada • Clube dos Cuecas',
      hashtags: '#ClubeDosCuecas #ClubeSoho #TemaBalada #DJ #Interativo #Brasilia',
      tags: '#ClubeDosCuecas #ClubeSoho #TemaBalada #DJ #Interativo',
      dateTags: {},
    },

    // 7. TODO DOMINGO — DOMINGAYRA (ROSA - Domingueira - Jovens - Tema Balada | Clube dos Cuecas)
    {
      id: 'soho-domingayra',
      title: 'DOMINGAYRA',
      emoji: '●',
      category: 'semanal',
      frequencyType: 'semanal',
      dayOfWeek: '0',
      weekOfMonth: ['1', '2', '3', '4', '5'],
      infoFrequencia: 'Todo Domingo',
      specificDate: '',
      date: sunDates[0] || '2026-12-06',
      selectedDates: sunDates,
      startTime: '15:00',
      endTime: '22:00',
      entryLimit: '21:00',
      time: '15:00 às 22:00',
      priceAdvance: 50,
      priceDoor: 60,
      promo: '',
      desafio: 'Com DJ + Interativo',
      interativosCount: 2,
      interativosSchedule: '19h às 21h',
      estimatedAudience: 130,
      color: OFFICIAL_DAY_EVENT_COLORS[0].hex,
      colorName: 'Rosa',
      theme: 'Tema Balada',
      profileGroup: 'Jovens',
      clubeDosCuecas: true,
      imageUrl: 'https://static.wixstatic.com/media/02c8e0_6944eb44905842669547af2b9b695517~mv2.jpg',
      socialShareImage: 'https://static.wixstatic.com/media/02c8e0_6944eb44905842669547af2b9b695517~mv2.jpg',
      description: 'A DOMINGAYRA fecha o fim de semana do Clube dos Cuecas em altíssimo astral no Clube Soho! Com clima leve, dançante e de muita paquera, sempre com DJ residente convidado e interativos das 19h às 21h, bar completo e toda a estrutura da sauna das 15h às 22h.',
      highlight: 'Pista animada, área de darkroom, corredores e área de bar liberado.',
      audience: 'Público jovem, animado e quem quer encerrar o domingo com música, paquera e sauna.',
      publico: 'Jovens • Tema Balada • Clube dos Cuecas',
      hashtags: '#Domingayra #ClubeDosCuecas #ClubeSoho #TemaBalada #DJ #Interativo #Brasilia',
      tags: '#Domingayra #ClubeDosCuecas #ClubeSoho #TemaBalada #DJ #Interativo',
      dateTags: {},
    },
  ];
})();

const HEART_TO_DOT_EMOJI: Record<string, string> = {
  '💙': '🔵',
  '💚': '🟢',
  '💜': '🟣',
  '💛': '🟡',
  '🧡': '🟠',
  '❤️': '🔴',
  '❤': '🔴',
  '🩷': '●',
};

export function normalizeEventDotEmoji(rawEmoji?: string, dayOfWeek?: string | number | null): string {
  const trimmed = String(rawEmoji || '').trim();
  if (trimmed && HEART_TO_DOT_EMOJI[trimmed]) {
    return HEART_TO_DOT_EMOJI[trimmed];
  }
  if (!trimmed) {
    const dow = Number(dayOfWeek);
    if (dow === 1) return '🔵';
    if (dow === 2) return '🟢';
    if (dow === 3) return '🟣';
    if (dow === 4) return '🟡';
    if (dow === 5) return '🟠';
    if (dow === 6) return '🔴';
    if (dow === 0) return '●';
  }
  return trimmed;
}

export function normalizeEventPricingCopy(text?: string): string {
  if (typeof text !== 'string') return '';
  return text
    .replace(/até as 18h/gi, 'pelo site')
    .replace(/após as 18h/gi, 'no balcão')
    .replace(/até 18h/gi, 'pelo site')
    .replace(/após 18h/gi, 'no balcão');
}

export const OFFICIAL_DAY_REAL_PHOTOS: Record<number, string> = {
  1: 'https://static.wixstatic.com/media/02c8e0_b77eaab5a18c45d4a4674da8c1d336a0~mv2.jpg', // Lounge Privê (Segundona)
  2: 'https://static.wixstatic.com/media/02c8e0_0e051285c7584fe4b8f4549e653033bc~mv2.jpg', // Boutique Sex Shop (Relaxxx)
  3: 'https://static.wixstatic.com/media/02c8e0_460a9b63b68f4828910bbc8ae888a122~mv2.jpg', // Área de Convivência / Área Social (Karalhoke)
  4: 'https://static.wixstatic.com/media/02c8e0_4f7791a55f444d6790fb736ba0905944~mv2.jpg', // Cabines Privadas (Quintas Intenções)
  5: 'https://static.wixstatic.com/media/02c8e0_cf45977f00da4353a3e84aa3853114d6~mv2.jpg', // Dark Room / Labirinto (Sexta Hot)
  6: 'https://static.wixstatic.com/media/02c8e0_4bf1e8b5448a4b5e941539840ede0c44~mv2.jpg', // Slings (Clube dos Cuecas)
  0: 'https://static.wixstatic.com/media/02c8e0_6944eb44905842669547af2b9b695517~mv2.jpg', // Corredores Neon / Dark Room (Domingayra)
};

const LEGACY_EVENT_IMAGE_MARKERS = [
  '02c8e0_4cf552f4e8f74c7ba14305d9258b8261',
  '02c8e0_a5106f5789bc43f08ea9bf3058f0542c',
  '02c8e0_b492c3b4949345cc86a7195f6092d712',
  '02c8e0_b4dc28b2a5c44268b8099fa9708a3363',
  '02c8e0_884b841f3e5c48b3bc86655747e68593',
  '02c8e0_20118f572569466abce7aee72427e18d',
  '02c8e0_c4e24fa3f9e74479ac0825243ad2f8c4',
  '02c8e0_756eeeb006a54ce280d39ba0150e3305',
  '02c8e0_68da2cf6f8a84fc996443f245acff515',
  '02c8e0_6498eb9c7c7a44dc8bf8ab6c2ceddc87',
  '02c8e0_da63c49468df471bab880d6b22889b7a',
  '02c8e0_3327c1e9220147c6892b5af411a459cb',
  '02c8e0_1ab5d4be85e244cc8112cee8fd2e21a1',
  '02c8e0_920333e9155c46859e2ca2530f4373fb',
  '02c8e0_c9a924fb8b264b11acdba8b2e5c5cde2',
  '02c8e0_c9f64999485248aba58a64d3019b14cf',
  '02c8e0_8339ee70c1ac42998413ce3e243ac3fb',
  '02c8e0_dc0421d360a244349b499fcc0defc992',
  '02c8e0_2aa672de0b0742d78cb4e3ec27c9787c',
  '02c8e0_5ae9bb780eba446bb4f91e6dcd1f550b',
  'rgbarclub',
  'upgradeclub',
  'upgrade-club',
  'wix_17',
  '/drive/',
  '/images/evento',
];

export function isLegacyOrNonClubEventImage(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  return LEGACY_EVENT_IMAGE_MARKERS.some((marker) => lower.includes(marker));
}

export function resolveOfficialEventImage(
  rawUrl?: string | null,
  dayOfWeek?: string | number | null,
  fallbackUrl?: string | null
): string {
  if (rawUrl && typeof rawUrl === 'string' && !isLegacyOrNonClubEventImage(rawUrl)) {
    return rawUrl.trim();
  }
  const parsedDow =
    dayOfWeek !== undefined && dayOfWeek !== null && String(dayOfWeek).trim() !== ''
      ? Number(dayOfWeek)
      : NaN;
  if (!Number.isNaN(parsedDow) && OFFICIAL_DAY_REAL_PHOTOS[parsedDow]) {
    return OFFICIAL_DAY_REAL_PHOTOS[parsedDow];
  }
  if (fallbackUrl && typeof fallbackUrl === 'string' && !isLegacyOrNonClubEventImage(fallbackUrl)) {
    return fallbackUrl.trim();
  }
  return OFFICIAL_DAY_REAL_PHOTOS[6];
}

/**
 * Filtra documentos placeholder do Firestore (`_init`, `_schema_init`) e retorna
 * a lista oficial de eventos se a coleção ainda não possuir eventos reais salvos.
 */
export function resolveEventsWithOfficialFallback(dbEvents: any[]): any[] {
  const realEvents = (Array.isArray(dbEvents) ? dbEvents : []).filter(
    (ev) => ev && ev.id !== '_init' && ev.id !== '_schema_init' && ev.title
  );
  const base = realEvents.length > 0 ? realEvents : OFFICIAL_EVENTS;
  return base.map((ev) => {
    const officialMatch = OFFICIAL_EVENTS.find(
      (o) =>
        o.id === ev.id ||
        (ev.dayOfWeek !== undefined && String(o.dayOfWeek) === String(ev.dayOfWeek))
    );
    const resolvedDow = ev.dayOfWeek ?? officialMatch?.dayOfWeek;
    const resolvedImage = resolveOfficialEventImage(
      ev.imageUrl,
      resolvedDow,
      officialMatch?.imageUrl
    );
    const resolvedShare = resolveOfficialEventImage(
      ev.socialShareImage,
      resolvedDow,
      officialMatch?.socialShareImage || resolvedImage
    );
    const cleanedDateImages: Record<string, string> = {};
    if (ev.dateImages && typeof ev.dateImages === 'object') {
      for (const [k, v] of Object.entries(ev.dateImages)) {
        if (typeof v === 'string' && !isLegacyOrNonClubEventImage(v)) {
          cleanedDateImages[k] = v.trim();
        }
      }
    }
    const isOldUrelax =
      String(ev.title || '').trim().toLowerCase() === 'urelax' ||
      String(ev.id || '') === 'soho-urelax';
    const normalizedTitle = isOldUrelax ? 'RELAXXX' : ev.title;
    const normalizedDesc = typeof ev.description === 'string'
      ? normalizeEventPricingCopy(ev.description.replace(/\bURELAX\b/gi, 'RELAXXX'))
      : ev.description;
    const normalizedPromo = typeof ev.promo === 'string'
      ? normalizeEventPricingCopy(ev.promo)
      : officialMatch?.promo || '';
    const normalizedHashtags = typeof ev.hashtags === 'string'
      ? ev.hashtags.replace(/#URelax\b/gi, '#Relaxxx')
      : ev.hashtags;
    const normalizedTags = typeof ev.tags === 'string'
      ? ev.tags.replace(/#URelax\b/gi, '#Relaxxx')
      : ev.tags;

    return {
      ...ev,
      title: normalizedTitle,
      emoji: normalizeEventDotEmoji(ev.emoji, resolvedDow),
      description: normalizedDesc,
      promo: normalizedPromo,
      hashtags: normalizedHashtags,
      tags: normalizedTags,
      imageUrl: resolvedImage,
      socialShareImage: resolvedShare,
      dateImages: cleanedDateImages,
      clubeDosCuecas: ev.clubeDosCuecas ?? officialMatch?.clubeDosCuecas ?? isClubeDosCuecasEvent(ev),
      color: getOfficialEventColor(ev.dayOfWeek, ev.date || ev.specificDate, ev.color),
    };
  });
}
