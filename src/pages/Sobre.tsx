import React, { useEffect, useState } from 'react';
import { SEO } from '../components/seo/SEO';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { CLUBE_SOHO_COMPANY_INFO, resolveOfficialOpeningDate, calculateCompanyAgeYears } from '../data/companyInfo';
import { IMAGES } from '../data/assets';

interface Space {
  name: string;
  description: string;
  image: string;
}

interface TeamMember {
  name: string;
  role: string;
  description: string;
  image: string;
}

export interface SobreConfig {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  seoImage?: string;
  ogTitle?: string;
  ogDescription?: string;
  seoNoindex?: boolean;
  introText1: string;
  introText2: string;
  historyTitle: string;
  historyText: string;
  historyImage: string;
  discreteTitle: string;
  discreteText: string;
  discreteImage: string | string[];
  legacyTitle: string;
  legacyText: string;
  impactPhrase: string;
  impactSubtitle?: string;
  impactBgImage?: string;
  impactAnimate?: boolean;
  openingDate: string;
  spacesTitle: string;
  spaces: Space[];
  teamTitle: string;
  teamSubtitle: string;
  team: TeamMember[];
}

const CAIO_SILVA_MEMBER: TeamMember = {
  name: 'CAIO SILVA',
  role: 'ATENDENTE VIRTUAL',
  description:
    'Responsável pelo atendimento online e rápido via WhatsApp do Clube Soho, tirando dúvidas sobre programação, ingressos, massagens, locação e benefícios para membros.',
  image: IMAGES.assistant.photo,
};

export const DEFAULT_SOBRE_CONFIG: SobreConfig = {
  seoTitle: 'Sobre | Clube Soho Brasília',
  seoDescription:
    'Conheça o Clube Soho em Brasília: história, legado, estrutura completa com saunas seca e a vapor, bar, lounge, darkroom, slings, cabines privadas, sala de massagem e comunidade vibrante.',
  seoKeywords:
    'clube soho, sauna masculina brasília, clube gay df, bar lounge brasília, massagens brasília, darkroom df, evaldo amorim, sérgio nascimento',
  introText1:
    'O Clube Soho evoluiu de uma tradicional sauna masculina para se tornar o maior e mais desejado clube masculino de Brasília — unindo sofisticação, liberdade, conforto e entretenimento adulto em um só lugar.',
  introText2:
    'Inspirado na energia urbana, artística e boêmia do nome Soho, oferecemos um ambiente seguro, higiênico e moderno de segunda a domingo no Setor Comercial Sul.',
  historyTitle: 'HISTÓRIA E LEGADO',
  historyText:
    'O Clube Soho evoluiu de uma tradicional sauna masculina para se tornar o maior e mais desejado clube masculino de Brasília — unindo sofisticação, liberdade e experiências inesquecíveis no Distrito Federal.\n\nO nome “Soho” traduz nossa essência urbana e boêmia: fachada preta discreta, neons marcantes em tons quentes, piso térreo e subsolo completos com bar, lounge, saunas seca e a vapor, dark room e serviços de massagens.\n\nDa tranquilidade e happy hour durante a semana à energia contagiante do Clube dos Cuecas e da Domingayra nos fins de semana com DJs e interativos, o Clube Soho está sempre de portas abertas para você relaxar, se divertir e viver momentos intensos com total discrição.',
  historyImage: 'https://static.wixstatic.com/media/02c8e0_920333e9155c46859e2ca2530f4373fb~mv2.png',
  discreteTitle: 'O AMBIENTE',
  discreteText:
    'Cada espaço do Clube Soho foi projetado para atender a todos os gostos, garantindo sempre um ambiente seguro, higiênico e moderno:\n\n• Bar para desfrutar de drinks e combos\n• Lounge social para relaxar e socializar\n• Salão de interatividade com TV\n• Sauna seca\n• Sauna a vapor\n• Sala de massagem\n• Dark Room e Slings\n• Cabines privadas\n• Glory hole e Banheiros com duchas higiênicas\n• Área de banho e Sex shop\n\nCada espaço foi projetado para atender a todos os gostos, garantindo sempre um ambiente seguro, higiênico e moderno.',
  discreteImage: [
    'https://static.wixstatic.com/media/02c8e0_f3e6990e6f6a467492de2636e942a4df~mv2.jpg',
    'https://static.wixstatic.com/media/02c8e0_d33212751696481c8799745d56313db1~mv2.jpg',
    'https://static.wixstatic.com/media/02c8e0_4bf1e8b5448a4b5e941539840ede0c44~mv2.jpg',
  ],
  legacyTitle: 'A COMUNIDADE',
  legacyText:
    'O Clube Soho reúne uma comunidade diversa, acolhedora e respeitosa de homens maiores de 18 anos em Brasília e visitantes de todo o Brasil.\n\nDurante a semana, nossa programação atrai um público mais maduro em busca de relaxamento, happy hour, karaokê, bingo recreativo e noites temáticas. Já nos fins de semana, o público jovem toma conta das festas com DJs, interativos e clima de balada.\n\nEssa mistura harmoniosa de estilos, gerações e desejos faz do Clube Soho um espaço democrático onde todos podem se sentir à vontade para viver o melhor da noite e do bem-estar com respeito mútuo.',
  impactPhrase: 'Intensidade, Liberdade\ne Diversão',
  impactSubtitle: 'CLUBE SOHO • BRASÍLIA - DF',
  impactBgImage: 'https://static.wixstatic.com/media/02c8e0_920333e9155c46859e2ca2530f4373fb~mv2.png',
  impactAnimate: false,
  openingDate: CLUBE_SOHO_COMPANY_INFO.openingDateISO,
  spacesTitle: 'O AMBIENTE',
  spaces: [
    { name: 'BAR & LOUNGE SOCIAL', description: 'Bar completo para desfrutar de drinks, cervejas e combos, integrado ao lounge social para relaxar e socializar.', image: 'https://static.wixstatic.com/media/02c8e0_f3e6990e6f6a467492de2636e942a4df~mv2.jpg' },
    { name: 'SALÃO DE INTERATIVIDADE & TV', description: 'Ambiente acolhedor com TV, karaokê e programação interativa para quebrar o gelo e entrar no clima da noite.', image: 'https://static.wixstatic.com/media/02c8e0_1d05953a9013479f9955feb60a3e0ff0~mv2.jpg' },
    { name: 'SAUNAS SECA, VAPOR & MASSAGEM', description: 'Sauna seca, sauna a vapor, área de banho, sala de massagem profissional e sex shop.', image: 'https://static.wixstatic.com/media/02c8e0_d33212751696481c8799745d56313db1~mv2.jpg' },
    { name: 'DARK ROOM, SLINGS & CABINES', description: 'Dark Room equipado com slings, cabines privadas, glory hole e banheiros com duchas higiênicas.', image: 'https://static.wixstatic.com/media/02c8e0_4bf1e8b5448a4b5e941539840ede0c44~mv2.jpg' },
  ],
  teamTitle: 'OS SÓCIOS & ATENDIMENTO',
  teamSubtitle:
    'Conheça os sócios que lideram a gestão do Clube Soho desde 2020 e o nosso atendente virtual sempre pronto para ajudar você.',
  team: [
    {
      name: 'EVALDO AMORIM',
      role: 'SÓCIO-PROPRIETÁRIO',
      description:
        'À frente da nova gestão do Clube Soho desde 2020, iniciou essa trajetória promovendo os eventos do Clube dos Cuecas e transformou o Soho em um clube masculino moderno, acolhedor e completo em Brasília.',
      image: IMAGES.team.evaldo,
    },
    {
      name: 'SÉRGIO NASCIMENTO',
      role: 'SÓCIO-PROPRIETÁRIO',
      description:
        'Sócio na direção do Clube Soho desde 2020, conduz a modernização dos ambientes, o atendimento e a programação diversa que consolidaram o clube como referência de entretenimento masculino no DF.',
      image: IMAGES.team.sergio,
    },
    CAIO_SILVA_MEMBER,
  ],
};

// Verifica se um documento salvo ainda traz texto legado de São Paulo / Clube Soho
function isLegacySobreData(data: Partial<SobreConfig> | null | undefined): boolean {
  if (!data) return true;
  const blob = `${data.seoTitle || ''} ${data.introText1 || ''} ${data.historyText || ''} ${data.teamTitle || ''}`.toLowerCase();
  return (
    blob.includes('upgrade club') ||
    blob.includes('rodrigo camilo') ||
    blob.includes('vila buarque') ||
    blob.includes('guia gay são paulo')
  );
}

// Componente para a Frase de Impacto em duas linhas sobre degradê neon Clube Soho (vermelho fogo -> rosa queimado -> roxo)
const ImpactPhrase = ({
  text,
  subtitle,
  bgImage,
}: {
  text: string;
  subtitle?: string;
  bgImage?: string;
  animate?: boolean;
}) => {
  const clean = (text || '').replace(/^["'“”«»]+|["'“”«»]+$/g, '').trim();
  const rawLines = clean.includes('\n')
    ? clean.split('\n').map((l) => l.trim()).filter(Boolean)
    : clean.split(/\.\s+/).map((l) => l.replace(/\.$/, '').trim()).filter(Boolean);
  const line1 = rawLines[0] || 'Intensidade, Liberdade';
  const line2 = rawLines.slice(1).join(' ') || 'e Diversão';

  return (
    <div
      className="relative w-full py-14 md:py-20 border-y border-[#C81143]/40 flex items-center justify-center px-4 overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #49286E 0%, #9E1644 36%, #C81143 68%, #EC222C 100%)',
      }}
    >
      {bgImage && (
        <div className="absolute inset-0 z-0 pointer-events-none opacity-15 mix-blend-overlay">
          <img src={bgImage} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      <div className="text-center w-full max-w-7xl mx-auto relative z-20 flex flex-col items-center justify-center">
        <h2 className="font-alfa font-normal text-3xl sm:text-5xl md:text-6xl lg:text-7xl text-white tracking-wider leading-[1.08] uppercase flex flex-col items-center gap-2 md:gap-3 drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
          <span className="font-alfa font-normal text-white">{line1}</span>
          <span className="font-alfa font-normal text-white">{line2}</span>
        </h2>

        {subtitle && (
          <p className="font-oswald text-white/95 text-xs sm:text-sm md:text-base uppercase tracking-[0.28em] mt-5 max-w-xl text-center">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

function normalizeOfficialTeam(rawTeam?: TeamMember[]): TeamMember[] {
  const list = Array.isArray(rawTeam) ? rawTeam : [];
  const findMember = (needles: string[], fallback: TeamMember, officialImage: string): TeamMember => {
    const found = list.find((m) => {
      const n = String(m?.name || '').toLowerCase();
      return needles.some((needle) => n.includes(needle));
    });
    if (!found) return { ...fallback, image: officialImage };
    return {
      ...fallback,
      ...found,
      image: officialImage,
    };
  };
  const evaldo = findMember(['evaldo'], DEFAULT_SOBRE_CONFIG.team[0], IMAGES.team.evaldo);
  const sergio = findMember(['sérgio', 'sergio'], DEFAULT_SOBRE_CONFIG.team[1], IMAGES.team.sergio);
  const caio = findMember(['caio'], CAIO_SILVA_MEMBER, IMAGES.assistant.photo);
  return [evaldo, sergio, caio];
}

function AnimatedYearsBadge({ openingDate }: { openingDate: string }) {
  const targetYears = Math.max(1, calculateCompanyAgeYears(openingDate));
  const [displayYears, setDisplayYears] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplayYears(targetYears);
      return;
    }

    let rafId = 0;
    const duration = 1200;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayYears(Math.max(1, Math.round(eased * targetYears)));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayYears(targetYears);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [targetYears]);

  const startYear = /^\d{4}/.test(openingDate) ? openingDate.slice(0, 4) : '2020';

  return (
    <span className="mt-3 inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full bg-[#0c070b] border border-[#C81143]/55 shadow-[0_0_24px_rgba(236,34,44,0.22)]">
      <span className="w-2 h-2 rounded-full bg-[#EC222C] animate-pulse shrink-0" />
      <span className="font-oswald text-white text-sm md:text-base tracking-[0.26em] font-bold uppercase tabular-nums">
        +{displayYears} {displayYears === 1 ? 'ANO' : 'ANOS'} DE HISTÓRIA • DESDE {startYear} • BRASÍLIA - DF
      </span>
    </span>
  );
}

export function Sobre() {
  const [config, setConfig] = useState<SobreConfig>(DEFAULT_SOBRE_CONFIG);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchData = async () => {
      try {
        const docRef = doc(db, 'settings', 'sobre_config');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as SobreConfig;
          if (!isLegacySobreData(data)) {
            const mergedSpaces = (Array.isArray(data.spaces) && data.spaces.length > 0 ? data.spaces : DEFAULT_SOBRE_CONFIG.spaces).map(
              (sp: Space, idx: number) => ({
                ...sp,
                image: (sp.image && sp.image.trim()) || DEFAULT_SOBRE_CONFIG.spaces[idx]?.image || '',
              })
            );
            const hasDiscrete = Array.isArray(data.discreteImage)
              ? data.discreteImage.filter(Boolean).length > 0
              : Boolean(data.discreteImage && String(data.discreteImage).trim());
            setConfig({
              ...DEFAULT_SOBRE_CONFIG,
              ...data,
              historyText: DEFAULT_SOBRE_CONFIG.historyText,
              historyImage: (data.historyImage && String(data.historyImage).trim()) || DEFAULT_SOBRE_CONFIG.historyImage,
              discreteImage: hasDiscrete ? data.discreteImage : DEFAULT_SOBRE_CONFIG.discreteImage,
              impactBgImage: (data.impactBgImage && String(data.impactBgImage).trim()) || DEFAULT_SOBRE_CONFIG.impactBgImage,
              spaces: mergedSpaces,
              teamTitle: DEFAULT_SOBRE_CONFIG.teamTitle,
              teamSubtitle: DEFAULT_SOBRE_CONFIG.teamSubtitle,
              team: normalizeOfficialTeam(data.team),
              openingDate: resolveOfficialOpeningDate(data.openingDate),
            });
          }
        }
      } catch (error) {
        console.error('Erro ao carregar configurações da página sobre:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050507] flex items-center justify-center text-[#EC222C] font-oswald uppercase tracking-widest animate-pulse">
        Carregando...
      </div>
    );
  }

  const formatParagraphs = (text: string) => {
    if (!text) return null;
    return text.split('\n').map((line, key) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={key} className="h-3" />;
      if (trimmed.startsWith('•') || trimmed.startsWith('- ')) {
        const cleanItem = trimmed.replace(/^[•\-]\s*/, '');
        return (
          <div key={key} className="flex items-start gap-3 py-1 text-gray-200">
            <span
              className="w-2 h-2 rounded-full mt-2.5 shrink-0"
              style={{ background: 'linear-gradient(135deg, #EC222C 0%, #C81143 100%)' }}
            />
            <span>{cleanItem}</span>
          </div>
        );
      }
      return (
        <p key={key} className="mb-3 last:mb-0">
          {trimmed}
        </p>
      );
    });
  };

  const discreteImages = Array.isArray(config.discreteImage)
    ? config.discreteImage.filter(Boolean)
    : config.discreteImage
    ? [config.discreteImage]
    : [];

  return (
    <>
      <SEO
        title={config.seoTitle || 'Sobre | Clube Soho Brasília'}
        description={config.seoDescription}
        keywords={config.seoKeywords}
        image={config.seoImage}
        ogTitle={config.ogTitle}
        noindex={config?.seoNoindex || false}
        ogDescription={config.ogDescription}
      />

      <div className="w-full bg-[#050507] min-h-screen text-white overflow-hidden">
        <div className="pt-10 md:pt-20"></div>

        {/* TÍTULO PRINCIPAL */}
        <div className="w-full flex flex-col items-center justify-center mb-10 mt-10 md:mt-0 px-4">
          <span className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#0c070b] border border-[#C81143]/50 font-oswald text-xs uppercase tracking-[0.25em] text-[#f3bfd0] mb-4">
            <i className="ph-fill ph-flame text-[#EC222C]"></i>
            SOBRE O CLUBE
          </span>
          <h1 className="font-alfa text-4xl md:text-6xl lg:text-7xl bg-gradient-to-r from-[#F69315] via-[#EC222C] to-[#C81143] bg-clip-text text-transparent uppercase tracking-tight text-center max-w-4xl drop-shadow-[0_0_24px_rgba(236,34,44,0.3)] flex flex-col items-center">
            CLUBE SOHO
            <AnimatedYearsBadge openingDate={config.openingDate} />
          </h1>
        </div>

        {/* INTRO TEXTS */}
        <div className="w-full max-w-[900px] mx-auto px-4 md:px-8 mb-20 md:mb-24 text-center flex flex-col gap-5">
          <p className="font-oswald text-gray-100 text-lg md:text-xl font-light tracking-wide uppercase leading-relaxed">
            {config.introText1}
          </p>
          <p className="font-barlow text-gray-400 text-base md:text-lg italic">
            {config.introText2}
          </p>
        </div>

        {/* HISTÓRIA E LEGADO */}
        <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 mb-20 md:mb-28">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-12 items-stretch">
            <div className="w-full lg:w-[46%] neon-box p-2 overflow-hidden flex">
              <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[380px] overflow-hidden rounded-[10px] group bg-gradient-to-br from-[#49286E]/45 via-[#0c070b] to-[#9E1644]/40 flex items-center justify-center">
                {config.historyImage ? (
                  <img
                    src={config.historyImage}
                    alt="Fachada e interior do Clube Soho em Brasília"
                    className="w-full h-full object-cover scale-100 group-hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center p-8 gap-3">
                    <i className="ph-duotone ph-flame text-6xl text-[#EC222C]"></i>
                    <span className="font-alfa text-2xl tracking-wider uppercase text-white">CLUBE SOHO</span>
                    <span className="font-oswald text-xs uppercase tracking-[0.25em] text-[#f3bfd0]">
                      SCS Qd 5 Bloco A • Loja 18 • Brasília
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="w-full lg:w-[54%] flex flex-col justify-center text-left">
              <div className="flex items-center gap-3 mb-5">
                <i className="ph ph-clock-counter-clockwise text-2xl text-[#EC222C] shrink-0"></i>
                <h2 className="font-alfa font-normal text-xl md:text-2xl lg:text-3xl bg-gradient-to-r from-[#EC222C] to-[#C81143] bg-clip-text text-transparent uppercase tracking-wide">
                  {config.historyTitle}
                </h2>
              </div>
              <div className="font-barlow text-gray-300 text-base md:text-lg leading-relaxed text-left">
                {formatParagraphs(config.historyText)}
              </div>
            </div>
          </div>
        </div>

        {/* O AMBIENTE */}
        <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 mb-20 md:mb-28">
          <div className="flex flex-col-reverse lg:flex-row gap-10 lg:gap-12 items-center">
            <div className="w-full lg:w-[56%] flex flex-col text-left">
              <div className="flex items-center gap-3 mb-5">
                <i className="ph ph-sparkle text-2xl text-[#EC222C] shrink-0"></i>
                <h2 className="font-alfa font-normal text-xl md:text-2xl lg:text-3xl bg-gradient-to-r from-[#EC222C] to-[#C81143] bg-clip-text text-transparent uppercase tracking-wide">
                  {config.discreteTitle}
                </h2>
              </div>
              <div className="font-barlow text-gray-300 text-base md:text-lg leading-relaxed text-left">
                {formatParagraphs(config.discreteText)}
              </div>
            </div>

            <div className="w-full lg:w-[44%] flex flex-col gap-4">
              {discreteImages.length >= 3 ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="col-span-2 relative aspect-[2/1] overflow-hidden group p-1 rounded-xl border border-[#C81143]/40 bg-[#0c070b]">
                    <img
                      src={discreteImages[0]}
                      alt="Bar e Lounge do Clube Soho"
                      className="w-full h-full object-cover rounded-lg scale-100 group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden group p-1 rounded-xl border border-[#C81143]/40 bg-[#0c070b]">
                    <img
                      src={discreteImages[1]}
                      alt="Saunas e Relaxamento do Clube Soho"
                      className="w-full h-full object-cover rounded-lg scale-100 group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden group p-1 rounded-xl border border-[#C81143]/40 bg-[#0c070b]">
                    <img
                      src={discreteImages[2]}
                      alt="Dark Room e Slings do Clube Soho"
                      className="w-full h-full object-cover rounded-lg scale-100 group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              ) : discreteImages.length > 0 ? (
                <div className="neon-box p-2">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] group">
                    <img
                      src={discreteImages[0]}
                      alt="Estrutura do Clube Soho"
                      className="w-full h-full object-cover scale-100 group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {config.spaces.slice(0, 4).map((sp, i) => (
                    <div
                      key={i}
                      className="neon-box p-5 flex flex-col justify-between min-h-[155px] bg-gradient-to-br from-[#0c070b] via-[#130914] to-[#1a0912]"
                    >
                      <span className="font-oswald text-xs font-bold uppercase tracking-widest text-[#EC222C] mb-2">
                        0{i + 1} • {sp.name}
                      </span>
                      <p className="font-barlow text-xs md:text-sm text-gray-300 leading-relaxed">
                        {sp.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* A COMUNIDADE */}
        {(config.legacyTitle || config.legacyText) && (
          <div className="w-full max-w-5xl mx-auto px-4 lg:px-8 mb-20 md:mb-28">
            <div className="neon-box p-8 md:p-12 text-center bg-gradient-to-b from-[#0c070b] to-[#050507]">
              <div className="flex justify-center items-center gap-3 mb-5">
                <i className="ph ph-users-three text-2xl text-[#EC222C] shrink-0"></i>
                <h2 className="font-alfa font-normal text-xl md:text-3xl bg-gradient-to-r from-[#EC222C] to-[#C81143] bg-clip-text text-transparent uppercase tracking-wide">
                  {config.legacyTitle || 'A COMUNIDADE'}
                </h2>
              </div>
              <div className="font-barlow text-gray-300 text-base md:text-lg leading-relaxed max-w-3xl mx-auto">
                {formatParagraphs(config.legacyText)}
              </div>
            </div>
          </div>
        )}

        {/* FRASE DE IMPACTO */}
        {config.impactPhrase && (
          <ImpactPhrase
            text={config.impactPhrase}
            subtitle={config.impactSubtitle}
            bgImage={config.impactBgImage}
            animate={false}
          />
        )}

        {/* OS SÓCIOS */}
        {config.team && config.team.length > 0 && (
          <div className="w-full bg-[#09060a] border-t border-white/5 py-20 md:py-28">
            <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 text-center">
              <div className="flex justify-center items-center gap-3 mb-5">
                <i className="ph ph-crown text-2xl text-[#EC222C] shrink-0"></i>
                <h2 className="font-alfa font-normal text-2xl md:text-3xl bg-gradient-to-r from-[#EC222C] to-[#C81143] bg-clip-text text-transparent uppercase tracking-wide">
                  {config.teamTitle || 'OS SÓCIOS'}
                </h2>
              </div>
              {config.teamSubtitle && (
                <p className="font-barlow text-gray-400 text-lg max-w-3xl mx-auto mb-14 italic">
                  {config.teamSubtitle}
                </p>
              )}

              <div className="w-full flex justify-center">
                <div
                  className="grid grid-cols-1 md:grid-cols-3 justify-items-center items-start gap-10 lg:gap-12 max-w-5xl mx-auto w-full"
                  id="teamScroll"
                >
                  {config.team.map((member, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col items-center w-full max-w-[310px] pb-4"
                    >
                      <div className="w-56 aspect-[3/4] md:w-60 md:aspect-[3/4] rounded-2xl overflow-hidden mb-6 border-2 border-[#C81143]/40 group relative bg-gradient-to-br from-[#49286E]/35 via-[#0c070b] to-[#9E1644]/35">
                        {member.image ? (
                          <img
                            src={member.image}
                            alt={member.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top transition-all duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-[#f3bfd0]/60 gap-2">
                            <i className="ph-duotone ph-user text-6xl text-[#EC222C]"></i>
                            <span className="font-oswald text-[11px] uppercase tracking-widest">
                              {member.name}
                            </span>
                          </div>
                        )}
                        <div className="absolute inset-0 ring-2 ring-[#EC222C] rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                      </div>

                      <h3 className="font-oswald font-bold text-2xl text-white uppercase tracking-wider mb-1">
                        {member.name}
                      </h3>
                      <span className="font-oswald text-[#EC222C] text-xs tracking-[0.2em] uppercase mb-3">
                        {member.role}
                      </span>
                      <p className="font-barlow text-gray-300 text-sm leading-relaxed text-center">
                        {member.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
