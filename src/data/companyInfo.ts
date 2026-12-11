export const CLUBE_SOHO_COMPANY_INFO = {
  cnpj: '46.723.989/0001-62',
  cnpjTipo: 'Matriz',
  razaoSocial: 'E & S Comércio e Serviços Ltda',
  nomeFantasia: 'Clube Soho',
  situacaoCadastral: 'Ativa',
  dataAbertura: '09/06/2022',
  openingDateISO: '2022-06-09',
  porte: 'Microempresa (ME)',
  porteNaturezaJuridica: 'Microempresa (ME)',
  capitalSocial: '',
  cnaePrincipal: '96.09-2/05 — Atividades de sauna e banhos',
  enderecoMatriz:
    'Setor SCS Quadra 5, Bloco A, Loja 18, nº 34 (Subsolo), Asa Sul, Brasília/DF, CEP 70305-919',
  enderecoResumido: 'SCS Qd 5, Bloco A, Loja 18 (Subsolo) • Asa Sul, Brasília/DF • CEP 70305-919',
  email: 'sohoclube@gmail.com',
  whatsapp: '+55 61 98163-0364',
  whatsappDigits: '5561981630364',
  siteUrl: 'https://clubesoho.com.br',
  cidade: 'Brasília',
  estado: 'DF',
  cep: '70305-919',
} as const;

export function resolveOfficialOpeningDate(savedDate?: string): string {
  const trimmed = (savedDate || '').trim();
  if (
    !trimmed ||
    trimmed === '2009-04-17' ||
    trimmed === '1999-04-25' ||
    trimmed === '2020-01-01'
  ) {
    return CLUBE_SOHO_COMPANY_INFO.openingDateISO;
  }
  return trimmed;
}

export function calculateCompanyAgeYears(openingDate?: string): number {
  const source = resolveOfficialOpeningDate(openingDate);
  const today = new Date();

  let year = 2022;
  let month = 6;
  let day = 9;

  if (/^\d{4}-\d{2}-\d{2}$/.test(source)) {
    const [y, m, d] = source.split('-').map(Number);
    year = y;
    month = m;
    day = d;
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(source)) {
    const [d, m, y] = source.split('/').map(Number);
    year = y;
    month = m;
    day = d;
  } else {
    const parsed = new Date(source);
    if (!Number.isNaN(parsed.getTime())) {
      year = parsed.getFullYear();
      month = parsed.getMonth() + 1;
      day = parsed.getDate();
    }
  }

  let age = today.getFullYear() - year;
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();

  if (currentMonth < month || (currentMonth === month && currentDay < day)) {
    age--;
  }

  return Math.max(0, age);
}
