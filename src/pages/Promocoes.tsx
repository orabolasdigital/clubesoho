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

        // Ordem oficial obrigatória (6 boxes em 2 linhas x 3 colunas):
        // Linha 1: 1. Primeira Hora (DESTAQUE), 2. Residência de DJs, 3. Seja um Interativo
        // Linha 2: 4. VIP Aniversário, 5. Junte e Ganhe, 6. Top Membros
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
          .filter((item) => item.status !== 'Inativa');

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
          'promoções clube soho, primeira hora, vantagens membros clube soho, descontos brasília'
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
          <section className="w-full mb-16">
            {/* 6 BOXES: 3 EM UMA LINHA E 3 EMBAIXO, COM PRIMEIRA HORA EM DESTAQUE */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 w-full">
              {promos.map((p, idx) => {
                const isMain = Boolean(p.destaque || p.id === 'promo_primeira_hora');
                const accentColor = p.color || '#EC222C';

                return (
                  <div
                    key={p.id || idx}
                    className={`relative overflow-hidden p-6 md:p-8 flex flex-col justify-between transition-all duration-300 group hover:-translate-y-1 rounded-2xl ${
                      isMain
                        ? 'border-2 border-[#EC222C] bg-gradient-to-br from-[#230710] via-[#13060d] to-[#0b0612] shadow-[0_0_38px_rgba(236,34,44,0.32)] ring-1 ring-[#C81143]/60'
                        : 'neon-box'
                    }`}
                  >
                    {isMain && (
                      <>
                        <div className="absolute -right-14 -top-14 w-48 h-48 rounded-full bg-[#EC222C]/22 blur-3xl pointer-events-none" />
                        <div className="absolute -left-14 -bottom-14 w-48 h-48 rounded-full bg-[#49286E]/35 blur-3xl pointer-events-none" />
                      </>
                    )}

                    <div className="relative z-10">
                      {isMain && (
                        <div className="mb-4">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#EC222C] to-[#C81143] text-white font-oswald text-[10px] font-bold uppercase tracking-widest shadow-[0_0_16px_rgba(236,34,44,0.45)]">
                            <Lightning size={13} weight="fill" />
                            PROMOÇÃO PRINCIPAL
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between items-center mb-5 gap-2">
                        <div className="flex items-center shrink-0">
                          {renderBlockIcon(p.icon || 'tag', accentColor, isMain ? 36 : 32)}
                        </div>
                        {p.tag && (
                          <span
                            className="font-oswald text-[10px] md:text-xs px-3 py-1 tracking-wider uppercase rounded-[8px] ml-auto font-bold text-right"
                            style={{
                              backgroundColor: `${accentColor}1c`,
                              color: isMain ? '#ff9eb5' : accentColor,
                              border: `1px solid ${accentColor}55`,
                            }}
                          >
                            {p.tag}
                          </span>
                        )}
                      </div>

                      <h2
                        className={`font-alfa text-xl md:text-2xl mb-3 uppercase tracking-wide ${
                          isMain
                            ? 'bg-gradient-to-r from-[#F69315] via-[#EC222C] to-[#ff6b98] bg-clip-text text-transparent'
                            : 'text-white'
                        }`}
                      >
                        {p.nome}
                      </h2>

                      {isMain && (
                        <div className="mb-4 p-3 rounded-xl bg-black/55 border border-[#EC222C]/40 flex items-center justify-between gap-3">
                          <div className="font-oswald text-xs uppercase tracking-wider text-gray-200 leading-tight">
                            <span className="block text-white font-bold">SEGUNDA A QUINTA</span>
                            <span className="text-[#f3bfd0]">CHEGANDO DAS 16H ÀS 18H</span>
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
                        <Button
                          href={p.buttonLink}
                          variant={isMain ? 'primary' : 'outline'}
                          className={`w-full tracking-wider uppercase text-xs font-oswald font-bold py-3 ${
                            isMain ? 'rounded-full shadow-[0_0_20px_rgba(236,34,44,0.4)]' : ''
                          }`}
                        >
                          {p.buttonText}
                        </Button>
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
