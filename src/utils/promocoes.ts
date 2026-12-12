export interface ReplayVipRecord {
  id: string;
  code: string;
  promoId: 'promo_replay';
  promoNome: string;
  title: string;
  eventTitle: string;
  validMondayYMD: string; // YYYY-MM-DD (a próxima segunda-feira)
  validade: string; // DD/MM/YYYY
  validadeISO: string; // YYYY-MM-DDT23:59:59-03:00
  status: 'Ativo' | 'Utilizado' | 'Expirado';
  origemEvento: string;
  origemCanal: 'site' | 'balcao';
  grantedAt: string;
  usedAt?: string;
  diasValidos: string[];
}

export interface OfficialPromotion {
  id: string;
  key: string;
  order: number;
  nome: string;
  nomePDV: string;
  tag: string;
  destaque?: boolean;
  descricao: string;
  descricaoPDV: string;
  destaqueHtml?: string;
  icon: string;
  color: string;
  buttonText: string;
  buttonLink: string;
  status: 'Ativa' | 'Inativa';
  tipo: 'Recorrencia' | 'Balcao' | 'Voucher' | 'Cortesia' | 'Pontos' | 'Experiencia';
  valor: number;
  creditoConcedido: number;
  diasDisponiveis: string[];
  eventosDisponiveis: string[];
  horarioInicio: string;
  horarioFim: string;
  itensAutomaticos: string[];
  tipoDesconto: string;
  observacoes: string;
  regras?: Record<string, any>;
  beneficio?: Record<string, any>;
}

/**
 * Retorna YYYY-MM-DD no fuso oficial de São Paulo (America/Sao_Paulo).
 */
export function getSaoPauloYMD(input?: Date | string | null): string {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
    return input.trim();
  }
  const date = input ? new Date(input) : new Date();
  if (isNaN(date.getTime())) {
    return getSaoPauloYMD(new Date());
  }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const d = parts.find((p) => p.type === 'day')?.value || '01';
  return `${y}-${m}-${d}`;
}

/**
 * Retorna a hora atual (0-23) no fuso de São Paulo.
 */
export function getSaoPauloHour(date: Date = new Date()): number {
  const hourStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    hour12: false,
  }).format(date);
  return parseInt(hourStr, 10) || date.getHours();
}

/**
 * Retorna o dia da semana (0=Dom, 1=Seg, 2=Ter, 3=Qua, 4=Qui, 5=Sex, 6=Sáb)
 * para uma data YYYY-MM-DD ou Date em São Paulo.
 */
export function getSaoPauloDayOfWeek(input?: Date | string | null): number {
  const ymd = getSaoPauloYMD(input);
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
}

/**
 * Verifica se a data cai em Sexta (5), Sábado (6) ou Domingo (0) — dias que geram VIP Replay.
 */
export function isReplayQualifyingDay(input?: Date | string | null): boolean {
  const dow = getSaoPauloDayOfWeek(input);
  return dow === 5 || dow === 6 || dow === 0;
}

/**
 * Para uma compra/entrada em Sexta, Sábado ou Domingo, calcula o YYYY-MM-DD da próxima Segunda-feira.
 * Sexta -> +3 dias | Sábado -> +2 dias | Domingo -> +1 dia.
 * Se não for Sexta, Sábado ou Domingo, retorna null.
 */
export function getNextReplayMondayYMD(input?: Date | string | null): string | null {
  const ymd = getSaoPauloYMD(input);
  const [y, m, d] = ymd.split('-').map(Number);
  const base = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const dow = base.getUTCDay();

  let addDays = 0;
  if (dow === 5) addDays = 3; // Sexta -> Segunda
  else if (dow === 6) addDays = 2; // Sábado -> Segunda
  else if (dow === 0) addDays = 1; // Domingo -> Segunda
  else return null;

  base.setUTCDate(base.getUTCDate() + addDays);
  const ry = base.getUTCFullYear();
  const rm = String(base.getUTCMonth() + 1).padStart(2, '0');
  const rd = String(base.getUTCDate()).padStart(2, '0');
  return `${ry}-${rm}-${rd}`;
}

export function formatYMDToBR(ymd: string): string {
  if (!ymd) return '';
  if (ymd.includes('/')) return ymd;
  const parts = ymd.split('-');
  if (parts.length !== 3) return ymd;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function isVoucherStatusActive(status: any): boolean {
  const s = String(status || '').toLowerCase().trim();
  return s === 'ativo' || s === 'disponível' || s === 'disponivel';
}

/**
 * Extrai o benefício Replay VIP ativo e dentro da validade (não expirado) do cadastro do cliente.
 * Se já passou da segunda-feira válida (todayYMD > validMondayYMD), retorna null (expirado).
 */
export function getActiveReplayVip(crmContact: any, now: Date = new Date()): ReplayVipRecord | null {
  if (!crmContact) return null;
  const todayYMD = getSaoPauloYMD(now);

  // 1. Checar campo estruturado replayVip
  if (crmContact.replayVip && crmContact.replayVip.validMondayYMD) {
    const rv = crmContact.replayVip;
    if (isVoucherStatusActive(rv.status) && rv.validMondayYMD >= todayYMD) {
      return {
        ...rv,
        promoId: 'promo_replay',
        status: 'Ativo',
        validade: rv.validade || formatYMDToBR(rv.validMondayYMD),
      };
    }
  }

  // 2. Fallback: checar array vouchers
  if (Array.isArray(crmContact.vouchers)) {
    const found = crmContact.vouchers.find((v: any) => {
      if (!v) return false;
      const isReplay =
        v.promoId === 'promo_replay' ||
        String(v.promoNome || v.title || v.eventTitle || '').toUpperCase().includes('REPLAY');
      if (!isReplay || !isVoucherStatusActive(v.status)) return false;

      let mondayYMD = v.validMondayYMD || '';
      if (!mondayYMD && v.validade) {
        const valStr = String(v.validade).trim();
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(valStr)) {
          const [dd, mm, yyyy] = valStr.split('/');
          mondayYMD = `${yyyy}-${mm}-${dd}`;
        } else if (/^\d{4}-\d{2}-\d{2}/.test(valStr)) {
          mondayYMD = valStr.slice(0, 10);
        }
      }
      return Boolean(mondayYMD && mondayYMD >= todayYMD);
    });

    if (found) {
      let mondayYMD = found.validMondayYMD || '';
      if (!mondayYMD && found.validade) {
        const valStr = String(found.validade).trim();
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(valStr)) {
          const [dd, mm, yyyy] = valStr.split('/');
          mondayYMD = `${yyyy}-${mm}-${dd}`;
        } else if (/^\d{4}-\d{2}-\d{2}/.test(valStr)) {
          mondayYMD = valStr.slice(0, 10);
        }
      }
      return {
        id: found.id || `REPLAY_${mondayYMD}`,
        code: found.code || `REPLAY-${mondayYMD.replace(/-/g, '')}`,
        promoId: 'promo_replay',
        promoNome: 'REPLAY',
        title: found.title || 'VIP Replay, Segunda-feira',
        eventTitle: found.eventTitle || 'VIP Replay, Segunda-feira',
        validMondayYMD: mondayYMD,
        validade: formatYMDToBR(mondayYMD),
        validadeISO: `${mondayYMD}T23:59:59-03:00`,
        status: 'Ativo',
        origemEvento: found.origemEvento || 'Evento Fim de Semana',
        origemCanal: found.origemCanal || 'site',
        grantedAt: found.grantedAt || found.createdAt || found.emissao || new Date().toISOString(),
        diasValidos: ['Segunda'],
      };
    }
  }

  return null;
}

/**
 * Retorna true se o Replay VIP pode ser utilizado HOJE (exatamente na Segunda-feira válida).
 */
export function isReplayUsableToday(replay: ReplayVipRecord | null, now: Date = new Date()): boolean {
  if (!replay || replay.status !== 'Ativo') return false;
  const todayYMD = getSaoPauloYMD(now);
  return todayYMD === replay.validMondayYMD;
}

/**
 * Monta o registro Replay VIP padronizado para uma determinada segunda-feira.
 */
export function buildReplayVipRecord(params: {
  cpfOrDoc?: string;
  validMondayYMD: string;
  origemEvento?: string;
  origemCanal: 'site' | 'balcao';
}): ReplayVipRecord {
  const digits = String(params.cpfOrDoc || '').replace(/\D/g, '');
  const suffix = digits.length >= 3 ? digits.slice(0, 3) : String(Math.floor(100 + Math.random() * 900));
  const compactDate = params.validMondayYMD.replace(/-/g, '').slice(2); // YYMMDD
  const code = `REPLAY-${compactDate}-${suffix}`;
  const validadeBR = formatYMDToBR(params.validMondayYMD);

  return {
    id: `REPLAY_${params.validMondayYMD}`,
    code,
    promoId: 'promo_replay',
    promoNome: 'REPLAY',
    title: `VIP Replay, Segunda (${validadeBR})`,
    eventTitle: `VIP Replay, Segunda (${validadeBR})`,
    validMondayYMD: params.validMondayYMD,
    validade: validadeBR,
    validadeISO: `${params.validMondayYMD}T23:59:59-03:00`,
    status: 'Ativo',
    origemEvento: params.origemEvento || 'Evento de Fim de Semana',
    origemCanal: params.origemCanal,
    grantedAt: new Date().toISOString(),
    diasValidos: ['Segunda'],
  };
}

/**
 * Mantém a regra NÃO CUMULATIVA do Replay no array vouchers do cliente:
 * substitui qualquer Replay ativo/expirado da mesma segunda ou anterior, preservando históricos utilizados.
 */
export function upsertNonCumulativeReplayVoucher(existingVouchers: any[], newReplay: ReplayVipRecord): any[] {
  const list = Array.isArray(existingVouchers) ? existingVouchers : [];
  const filtered = list.filter((v: any) => {
    if (!v) return false;
    const isReplay =
      v.promoId === 'promo_replay' ||
      String(v.promoNome || v.title || '').toUpperCase().includes('REPLAY');
    if (!isReplay) return true;
    // Mantém apenas registros já utilizados de outras datas para histórico
    if (String(v.status || '').toLowerCase() === 'utilizado' && v.validMondayYMD !== newReplay.validMondayYMD) {
      return true;
    }
    return false;
  });

  return [newReplay, ...filtered];
}

/**
 * As 6 promoções e programas oficiais do Clube Soho em ordem exata (grid 3x2):
 * Linha 1:
 *   1. Primeira Hora (DESTAQUE PRINCIPAL — Seg a Qui, 16h às 18h, entrada R$ 35)
 *   2. Residência de DJs
 *   3. Seja um Interativo (inscrição — não é promoção)
 * Linha 2:
 *   4. VIP Aniversário
 *   5. Junte e Ganhe
 *   6. Top Membros
 */
export function getOfficialPromotions(wppNum: string = '5561981630364'): OfficialPromotion[] {
  const cleanWpp = (wppNum || '5561981630364').replace(/\D/g, '');

  return [
    {
      id: 'promo_primeira_hora',
      key: 'primeira_hora',
      order: 1,
      nome: 'Hora Relax',
      nomePDV: 'HORA RELAX',
      tag: '🔥 DESTAQUE • R$ 35 • SEG A QUI',
      destaque: true,
      descricao:
        'Aproveite a Hora Relax de Segunda a Quinta-feira, das 15h às 17h (horário mais tranquilo da sauna), e pague apenas R$ 35,00 para entrar no Clube Soho! Após esse horário, vale o valor vigente atual. Válido diretamente na recepção dentro do horário promocional. Não cumulativo com outras promoções.',
      descricaoPDV:
        'Entrada promocional de R$ 35,00 de Segunda a Quinta-feira, das 15h às 17h (direto no balcão). Após esse horário, valor vigente.',
      icon: 'lightning',
      color: '#EC222C',
      buttonText: 'Consultar Hora Relax',
      buttonLink: `https://wa.me/${cleanWpp}?text=${encodeURIComponent(
        'Oi! Gostaria de saber mais sobre a promoção Hora Relax (R$ 35 de segunda a quinta, das 15h às 17h).'
      )}`,
      status: 'Ativa',
      tipo: 'Balcao',
      valor: 35,
      creditoConcedido: 0,
      diasDisponiveis: ['Segunda', 'Terça', 'Quarta', 'Quinta'],
      eventosDisponiveis: [],
      horarioInicio: '15:00',
      horarioFim: '17:00',
      itensAutomaticos: [],
      tipoDesconto: 'ValorFixo',
      observacoes:
        'Válida de Segunda a Quinta-feira para entradas realizadas entre 15h e 17h por R$ 35,00. Após esse horário, vale o valor vigente atual. Não cumulativa.',
      regras: {
        diasValidos: ['Segunda', 'Terça', 'Quarta', 'Quinta'],
        horarioInicio: '15:00',
        horarioFim: '17:00',
        cumulativo: false,
      },
      beneficio: {
        tipo: 'Entrada Promocional R$ 35',
        diasValidos: ['Segunda', 'Terça', 'Quarta', 'Quinta'],
      },
    },
    {
      id: 'promo_residencia_djs',
      key: 'residencia_djs',
      order: 2,
      nome: 'Residência de DJs',
      nomePDV: 'RESIDÊNCIA DE DJS',
      tag: '🎧 LINE-UP • DJS DO CLUBE',
      descricao:
        'É DJ e quer comandar a pista nas festas do Clube Soho em Brasília? Inscreva-se na nossa Residência de DJs enviando seu portfólio, sets e redes sociais pelo nosso WhatsApp oficial para participar da curadoria.',
      descricaoPDV:
        'Programa de Residência de DJs do Clube Soho — cadastro e curadoria via WhatsApp oficial.',
      icon: 'vinyl-record',
      color: '#A855F7',
      buttonText: 'Inscrever-se como DJ',
      buttonLink: `https://wa.me/${cleanWpp}?text=${encodeURIComponent(
        'Oi! Sou DJ e gostaria de me inscrever para a Residência de DJs do Clube Soho.'
      )}`,
      status: 'Ativa',
      tipo: 'Experiencia',
      valor: 0,
      creditoConcedido: 0,
      diasDisponiveis: ['Sexta', 'Sábado', 'Domingo'],
      eventosDisponiveis: [],
      horarioInicio: '',
      horarioFim: '',
      itensAutomaticos: [],
      tipoDesconto: 'Experiencia',
      observacoes: 'Inscrição aberta para DJs residentes e convidados via WhatsApp oficial.',
    },
    {
      id: 'promo_seja_interativo',
      key: 'seja_interativo',
      order: 3,
      nome: 'Seja um Interativo',
      nomePDV: 'INTERATIVO',
      tag: '👑 INSCRIÇÃO • NÃO É PROMOÇÃO',
      descricao:
        'Quer atuar como Interativo nas noites do Clube Soho? Este espaço é dedicado à inscrição de homens interessados em integrar o nosso time de Interativos. Envie seus dados e participe da seleção pelo WhatsApp oficial.',
      descricaoPDV:
        'Inscrição para atuar como Interativo nos eventos do Clube Soho via cadastro no WhatsApp.',
      icon: 'crown',
      color: '#F59E0B',
      buttonText: 'Inscrever-se como Interativo',
      buttonLink: `https://wa.me/${cleanWpp}?text=${encodeURIComponent(
        'Oi! Quero fazer minha inscrição para atuar como Interativo no Clube Soho.'
      )}`,
      status: 'Ativa',
      tipo: 'Experiencia',
      valor: 0,
      creditoConcedido: 0,
      diasDisponiveis: ['Sexta', 'Sábado', 'Domingo'],
      eventosDisponiveis: [],
      horarioInicio: '',
      horarioFim: '',
      itensAutomaticos: [],
      tipoDesconto: 'Experiencia',
      observacoes: 'Inscrição para seleção de Interativos do Clube Soho via WhatsApp oficial.',
    },
    {
      id: 'promo_vip_niver',
      key: 'vip_niver',
      order: 4,
      nome: 'VIP Aniversário',
      nomePDV: 'VIP ANIVERSÁRIO',
      tag: '🎂 ENTRADA CORTESIA',
      descricao:
        'Comemore seu aniversário no Clube Soho com 1 entrada cortesia! Válido no dia do aniversário, até 3 dias antes ou até 3 dias depois. Apresente documento original com foto na recepção.',
      descricaoPDV:
        'Entrada cortesia para aniversariante no dia, até 3 dias antes ou até 3 dias depois, mediante documento original com foto.',
      icon: 'cake',
      color: '#EC4899',
      buttonText: 'Confirmar benefício',
      buttonLink: `https://wa.me/${cleanWpp}?text=${encodeURIComponent(
        'Oi, sou aniversariante e gostaria de confirmar meu benefício VIP Aniversário no Clube Soho!'
      )}`,
      status: 'Ativa',
      tipo: 'Cortesia',
      valor: 0,
      creditoConcedido: 0,
      diasDisponiveis: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'],
      eventosDisponiveis: [],
      horarioInicio: '',
      horarioFim: '',
      itensAutomaticos: [],
      tipoDesconto: 'Isencao',
      observacoes: 'Apresentar documento de identificação original com foto (± 3 dias do aniversário).',
    },
    {
      id: 'promo_junte_ganhe',
      key: 'junte_ganhe',
      order: 5,
      nome: 'Junte e Ganhe',
      nomePDV: 'JUNTE E GANHE',
      tag: '💎 100 PONTOS = 1 VIP SÁBADO',
      descricao:
        'Acumule pontos em suas compras e troque por 1 ingresso VIP para qualquer sábado ao completar 100 pontos. Os pontos ficam vinculados ao seu CPF com validade de 90 dias.',
      descricaoPDV:
        '20 pts no antecipado, 10 pts no balcão. Ao juntar 100 pontos, ganha 1 VIP para qualquer sábado.',
      destaqueHtml: `
        <div class="mt-4 p-3 rounded-lg bg-white/5 border border-white/10 space-y-1.5 text-xs font-barlow">
          <div class="flex items-center justify-between">
            <span class="font-bold text-[#06B6D4]">20 pontos</span>
            <span class="text-gray-300 font-normal">Compra antecipada</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="font-bold text-[#06B6D4]">10 pontos</span>
            <span class="text-gray-300 font-normal">Compra no balcão</span>
          </div>
          <div class="pt-1.5 mt-1 border-t border-white/10 flex items-center justify-between">
            <span class="font-bold text-white uppercase tracking-wider">100 pontos</span>
            <span class="text-[#06B6D4] font-bold uppercase">= 1 VIP qualquer Sábado</span>
          </div>
        </div>
      `,
      icon: 'coins',
      color: '#06B6D4',
      buttonText: 'Consultar meus pontos',
      buttonLink: '/clientes',
      status: 'Ativa',
      tipo: 'Pontos',
      valor: 0,
      creditoConcedido: 0,
      diasDisponiveis: ['Sábado'],
      eventosDisponiveis: [],
      horarioInicio: '',
      horarioFim: '',
      itensAutomaticos: [],
      tipoDesconto: 'Isencao',
      observacoes: '100 pontos = 1 VIP válido para qualquer sábado. Pontos válidos por 90 dias.',
      regras: {
        pontosAntecipado: 20,
        pontosBalcao: 10,
        pontosResgate: 100,
      },
      beneficio: {
        tipo: 'Ingresso VIP (Qualquer Sábado)',
        diasValidos: ['Sábado'],
      },
    },
    {
      id: 'promo_top_membro',
      key: 'top_membro',
      order: 6,
      nome: 'Top Membros',
      nomePDV: 'TOP MEMBROS',
      tag: '🖤 TOP 10 CONSUMO (90 DIAS)',
      descricao:
        'Os 10 maiores consumidores do clube nos últimos 90 dias recebem automaticamente 1 entrada cortesia para aproveitar a edição especial do último sábado do mês.',
      descricaoPDV:
        'Top 10 consumidores dos últimos 90 dias ganham 1 VIP no último sábado do mês.',
      icon: 'star',
      color: '#FACC15',
      buttonText: 'Ver meu ranking',
      buttonLink: '/clientes',
      status: 'Ativa',
      tipo: 'Cortesia',
      valor: 0,
      creditoConcedido: 0,
      diasDisponiveis: ['Sábado'],
      eventosDisponiveis: [],
      horarioInicio: '',
      horarioFim: '',
      itensAutomaticos: [],
      tipoDesconto: 'Isencao',
      observacoes: 'Válido para o último sábado do mês para o Top 10 de consumo nos últimos 90 dias.',
    },
  ];
}
