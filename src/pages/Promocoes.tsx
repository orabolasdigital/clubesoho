import React, { useEffect, useState } from 'react';
import {
  Lightning,
  Ticket,
  Cake,
  Crown,
  CalendarCheck,
  Coins,
  Tag,
  Sparkle,
  Star,
  UserPlus,
  ArrowsClockwise,
  VinylRecord,
  BeerBottle,
  Martini,
} from '@phosphor-icons/react';
import { Button } from '../components/ui/Button';
import { collection, doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useWhatsApp } from '../hooks/useWhatsApp';
import { PromoBannerRenderer } from '../components/PromoBannerRenderer';
import { SEO } from '../components/seo/SEO';
import { getOfficialPromotions, OfficialPromotion } from '../utils/promocoes';

const renderBlockIcon = (iconName: string, color: string = '#EC222C', size: number = 32) => {
  switch ((iconName || '').toLowerCase()) {
    case 'arrows-clockwise':
    case 'replay':
      return <ArrowsClockwise size={size} weight="bold" color={color} />;
    case 'lightning':
      return <Lightning size={size} weight="fill" color={color} />;
    case 'vinyl-record':
    case 'dj':
      return <VinylRecord size={size} weight="fill" color={color} />;
    case 'ticket':
      return <Ticket size={size} weight="fill" color={color} />;
    case 'cake':
      return <Cake size={size} weight="fill" color={color} />;
    case 'crown':
      return <Crown size={size} weight="fill" color={color} />;
    case 'coins':
      return <Coins size={size} weight="fill" color={color} />;
    case 'calendar':
    case 'calendar-check':
      return <CalendarCheck size={size} weight="fill" color={color} />;
    case 'star':
      return <Star size={size} weight="fill" color={color} />;
    case 'user-plus':
    case 'novatos':
      return <UserPlus size={size} weight="fill" color={color} />;
    case 'tag':
      return <Tag size={size} weight="fill" color={color} />;
    default:
      return <Sparkle size={size} weight="fill" color={color} />;
  }
};

export function Promocoes() {
  const { config: wppConfig } = useWhatsApp();
  const wppNum = (wppConfig?.centralNumber || '5561981630364').replace(/\D/g, '');

  const [promos, setPromos] = useState<OfficialPromotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [seoConfig, setSeoConfig] = useState<any>(null);

  useEffect(() => {
    const unsubPromos = onSnapshot(
      collection(db, 'promocoes'),
      (snapshot) => {
        const dbDocsMap = new Map<string, any>();
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          dbDocsMap.set(docSnap.id, data);
          if (data.nome) dbDocsMap.set(String(data.nome).toUpperCase(), data);
        });

        const COMING_SOON_IDS = new Set(['promo_primeira_hora', 'promo_junte_ganhe', 'promo_top_membro']);

        // Promoções ativas primeiro; Hora Relax, Junte e Ganhe e Top Membros por último (inativas / Em breve)
        const officialList = getOfficialPromotions(wppNum)
          .map((item) => {
            const dbMatch = dbDocsMap.get(item.id) || dbDocsMap.get(item.nomePDV.toUpperCase());
            if (!dbMatch) return item;
            return {
              ...item,
              status: dbMatch.status || item.status,
              valor: dbMatch.valor !== undefined ? Number(dbMatch.valor) : item.valor,
            };
          })
          .filter((item) => item.status !== 'Inativa' || COMING_SOON_IDS.has(item.id))
          .sort((a, b) => {
            const aSoon = COMING_SOON_IDS.has(a.id) ? 1 : 0;
            const bSoon = COMING_SOON_IDS.has(b.id) ? 1 : 0;
            if (aSoon !== bSoon) return aSoon - bSoon;
            return (a.order || 0) - (b.order || 0);
          });

        setPromos(officialList);
        setLoading(false);
      },
      (error) => {
        console.error('Erro ao carregar promoções:', error);
        setPromos(getOfficialPromotions(wppNum));
        setLoading(false);
      }
    );

    getDoc(doc(db, 'settings', 'promocoes_config'))
      .then((snap) => {
        if (snap.exists()) setSeoConfig(snap.data());
      })
      .catch(() => {});

    return () => unsubPromos();
  }, [wppNum]);

  return (
    <div className="w-full flex-grow flex flex-col items-center">
      <SEO
        title={seoConfig?.seoTitle || 'Promoções Vigentes e Vantagens para Membros | Clube Soho'}
        description={
          seoConfig?.seoDescription ||
          'Conheça as promoções vigentes e vantagens para membros do Clube Soho em Brasília - DF.'
        }
        keywords={
          seoConfig?.seoKeywords ||
          'promoções clube soho, hora relax, vantagens membros clube soho, descontos brasília'
        }
        image={seoConfig?.seoImage}
        ogTitle={seoConfig?.ogTitle || 'Promoções Vigentes | Clube Soho'}
        ogDescription={seoConfig?.ogDescription}
      />

      <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-10 md:py-16 flex flex-col items-center">
        <PromoBannerRenderer page="promocoes" position="top" />

        {/* 1. CABEÇALHO DA PÁGINA */}
        <div className="text-center max-w-3xl mb-12 animate-in fade-in">
          <h1 className="font-alfa text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-[#EC222C] via-[#C81143] to-[#F69315] bg-clip-text text-transparent uppercase tracking-wider mb-4">
            Vantagens Clube dos Cuecas
          </h1>
          <p className="font-barlow font-normal text-gray-300 text-sm md:text-base leading-relaxed">
            Quem frequenta o Clube Soho tem ainda mais vantagens! Conheça os benefícios vigentes e as inscrições abertas para DJs e Interativos.
          </p>
        </div>

        {loading ? (
          <div className="min-h-[30vh] flex items-center justify-center">
            <div className="text-[#EC222C] animate-pulse font-oswald text-lg uppercase tracking-widest">
              Carregando promoções...
            </div>
          </div>
        ) : (
          <section className="w-full mb-16 flex flex-col gap-6 md:gap-8">
            {/* LINHA 1 (DESTAQUE PRINCIPAL): HAPPY HOUR */}
            <div className="relative overflow-hidden p-6 md:p-8 lg:p-10 rounded-2xl border-2 border-[#EC222C] bg-gradient-to-br from-[#280711] via-[#13060d] to-[#0b0612] shadow-[0_0_42px_rgba(236,34,44,0.34)] ring-1 ring-[#F69315]/40">
              <div className="relative z-10 flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#F69315] via-[#EC222C] to-[#C81143] flex items-center justify-center shadow-[0_0_20px_rgba(236,34,44,0.45)] shrink-0">
                      <BeerBottle
                        size={26}
                        weight="fill"
                        color="#ffffff"
                        className="no-icon-grad text-white"
                        data-icon-keep="true"
                        style={{ color: '#ffffff', fill: '#ffffff' }}
                      />
                    </div>
                    <div>
                      <span className="block font-oswald text-[11px] uppercase tracking-[0.2em] text-[#F69315] font-bold">
                        Promoção em Destaque
                      </span>
                      <h2 className="font-alfa text-2xl sm:text-3xl md:text-4xl uppercase tracking-wide text-white leading-tight">
                        HAPPY HOUR
                      </h2>
                    </div>
                  </div>
                  <span
                    className="font-oswald text-xs px-3.5 py-1.5 tracking-widest uppercase rounded-[8px] font-bold"
                    style={{
                      backgroundColor: 'rgba(246, 147, 21, 0.16)',
                      color: '#F69315',
                      border: '1px solid rgba(246, 147, 21, 0.5)',
                    }}
                  >
                    SEGUNDA A QUINTA
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div className="p-5 rounded-xl bg-black/55 border border-[#EC222C]/45 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[#EC222C]/20 border border-[#EC222C]/50 flex items-center justify-center shrink-0 mt-0.5">
                      <BeerBottle size={22} weight="fill" color="#EC222C" />
                    </div>
                    <div className="space-y-1">
                      <div className="font-oswald text-sm md:text-base uppercase tracking-wider font-bold text-[#F69315]">
                        Segundas — 19h às 20h
                      </div>
                      <p className="font-barlow text-base md:text-lg font-semibold text-white leading-snug">
                        1h de cerveja e refri liberados
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-xl bg-black/55 border border-[#C81143]/45 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[#C81143]/20 border border-[#C81143]/50 flex items-center justify-center shrink-0 mt-0.5">
                      <Martini size={22} weight="fill" color="#C81143" />
                    </div>
                    <div className="space-y-1">
                      <div className="font-oswald text-sm md:text-base uppercase tracking-wider font-bold text-[#F69315]">
                        Terças / Quartas / Quintas
                      </div>
                      <p className="font-barlow text-base md:text-lg font-semibold text-white leading-snug">
                        Happy hour com drinks em valores promocionais.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 6 BOXES: 3 ATIVOS EM CIMA E 3 EM BREVE EMBAIXO */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 w-full">
              {promos.map((p, idx) => {
                const isComingSoon =
                  p.id === 'promo_primeira_hora' ||
                  p.id === 'promo_junte_ganhe' ||
                  p.id === 'promo_top_membro';
                const isMain = !isComingSoon && Boolean(p.destaque);
                const accentColor = isComingSoon ? '#9ca3af' : (p.color || '#EC222C');

                return (
                  <div
                    key={p.id || idx}
                    className={`relative overflow-hidden p-6 md:p-8 flex flex-col justify-between transition-all duration-300 rounded-2xl ${
                      isComingSoon
                        ? 'bg-[#0b0b0e] border border-white/15 grayscale opacity-75'
                        : isMain
                        ? 'group hover:-translate-y-1 border-2 border-[#EC222C] bg-gradient-to-br from-[#230710] via-[#13060d] to-[#0b0612] shadow-[0_0_38px_rgba(236,34,44,0.32)] ring-1 ring-[#C81143]/60'
                        : 'group hover:-translate-y-1 neon-box'
                    }`}
                  >
                    {isComingSoon && (
                      <div className="relative z-20 mb-4 flex items-center justify-between">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-white text-black font-oswald text-[10px] font-bold uppercase tracking-widest">
                          Em breve
                        </span>
                        <span className="font-oswald text-[10px] uppercase tracking-widest text-gray-400">
                          Temporariamente inativa
                        </span>
                      </div>
                    )}

                    <div className="relative z-10">
                      <div className="flex justify-between items-center mb-5 gap-2">
                        <div className="flex items-center shrink-0">
                          {renderBlockIcon(p.icon || 'tag', accentColor, 32)}
                        </div>
                        {p.tag && (
                          <span
                            className="font-oswald text-[10px] md:text-xs px-3 py-1 tracking-wider uppercase rounded-[8px] ml-auto font-bold text-right"
                            style={{
                              backgroundColor: `${accentColor}1c`,
                              color: accentColor,
                              border: `1px solid ${accentColor}55`,
                            }}
                          >
                            {p.tag}
                          </span>
                        )}
                      </div>

                      <h2 className="font-alfa text-xl md:text-2xl mb-3 uppercase tracking-wide text-white">
                        {p.nome}
                      </h2>

                      {p.id === 'promo_primeira_hora' && (
                        <div className="mb-4 p-3 rounded-xl bg-black/55 border border-white/15 flex items-center justify-between gap-3">
                          <div className="font-oswald text-xs uppercase tracking-wider text-gray-300 leading-tight">
                            <span className="block text-white font-bold">SEGUNDA A QUINTA</span>
                            <span className="text-gray-400">CHEGANDO DAS 15H ÀS 17H</span>
                          </div>
                          <span className="font-alfa text-2xl text-white shrink-0">R$ 35</span>
                        </div>
                      )}

                      <div className="font-barlow font-normal text-[#d4ddf4] text-sm md:text-base leading-relaxed mb-4">
                        {p.descricao}
                      </div>

                      {p.destaqueHtml && (
                        <div
                          className="mb-6"
                          dangerouslySetInnerHTML={{ __html: p.destaqueHtml }}
                        />
                      )}
                    </div>

                    {p.buttonText && p.buttonLink && (
                      <div className="relative z-10 mt-auto pt-4 border-t border-white/10">
                        {isComingSoon ? (
                          <div className="w-full text-center tracking-wider uppercase text-xs font-oswald font-bold py-3 rounded-[10px] border border-white/15 bg-white/5 text-gray-400 cursor-not-allowed select-none">
                            EM BREVE
                          </div>
                        ) : (
                          <Button
                            href={p.buttonLink}
                            variant="outline"
                            className="w-full tracking-wider uppercase text-xs font-oswald font-bold py-3"
                          >
                            {p.buttonText}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <PromoBannerRenderer page="promocoes" position="bottom" />
      </div>
    </div>
  );
}
