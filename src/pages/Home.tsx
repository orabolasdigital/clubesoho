import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { runHomeLogic } from '../lib/homeLogic2';
import { PromoBannerRenderer } from '../components/PromoBannerRenderer';
import { SEO } from '../components/seo/SEO';
import { useTranslation } from '../contexts/LanguageContext';
import { sanitizeImageUrl } from '../utils/imageUtils';
import { BRAND_LOGOS, IMAGES, LINKS, VIDEOS } from '../data/assets';
import { DEFAULT_CLIPPING_ITEMS, isLegacyRgClippingList } from '../data/defaultClipping';
import { OFFICIAL_TESTIMONIALS, isLegacyTestimonialsList } from '../data/officialTestimonials';
import { MaintenanceNoticeBox } from '../components/home/MaintenanceNoticeBox';
import {
  Interativo,
  EventInterativoLink,
  resolveLinkedInterativos,
  getInterativoPhotoUrl,
  getInterativoSocialDisplay,
  formatDateYMD,
} from '../utils/interativos';
import {
  OFFICIAL_OPERATION_DAYS,
  OFFICIAL_DAY_EVENT_COLORS,
  OFFICIAL_DAY_ESTIMATED_AUDIENCE,
  getInterativosWindowForDay,
  getOfficialEventColor,
  isClubeDosCuecasEvent,
  resolveEventsWithOfficialFallback,
  resolveOfficialEventImage,
  isLegacyOrNonClubEventImage,
} from '../data/officialSchedule';

export function Home() {
  const [config, setConfig] = useState<any>(null);
  const [internalGuides, setInternalGuides] = useState<any[]>([]);
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [interativosList, setInterativosList] = useState<Interativo[]>([]);
  const [eventInterativosList, setEventInterativosList] = useState<EventInterativoLink[]>([]);
  const [clippingDocs, setClippingDocs] = useState<any[]>([]);
  const [depoimentosDocs, setDepoimentosDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorObj, setErrorObj] = useState<string | null>(null);
  const [bannerData, setBannerData] = useState<any>(null);

  const bannerInterativos = useMemo<Interativo[]>(() => {
    if (!bannerData) return [];
    if (Array.isArray(bannerData.linkedInterativos) && bannerData.linkedInterativos.length > 0) {
      return bannerData.linkedInterativos;
    }
    const rawEventId = bannerData.rawEvent?.id || bannerData.id;
    let dateYMD = bannerData.resolvedDateYMD;
    if (!dateYMD && bannerData.y !== undefined && bannerData.m !== undefined && bannerData.d !== undefined) {
      dateYMD = formatDateYMD(new Date(bannerData.y, bannerData.m, bannerData.d, 12, 0, 0));
    }
    return resolveLinkedInterativos(rawEventId, dateYMD, eventInterativosList, interativosList);
  }, [bannerData, interativosList, eventInterativosList]);

  const isMaintenanceDay = useMemo(() => {
    // REGRA: O banner especial só é exibido quando ATIVADO EXPLICITAMENTE no Painel Admin para ocasiões especiais.
    // Em dias normais (inclusive segunda e terça-feira), o box do Evento do Dia exibe a programação normal da agenda (evento de quarta-feira).
    const mCfg = config?.maintenanceNotice;
    if (!mCfg?.enabled) {
      return false;
    }

    // Controle de janela de exibição (startsAt / expiresAt ou durationHours)
    const nowMs = Date.now();
    if (mCfg.startsAt) {
      const startTime = new Date(mCfg.startsAt).getTime();
      if (!isNaN(startTime) && nowMs < startTime) {
        return false;
      }
    }
    if (mCfg.expiresAt) {
      const endTime = new Date(mCfg.expiresAt).getTime();
      if (!isNaN(endTime) && nowMs > endTime) {
        return false;
      }
    } else if (mCfg.activatedAt) {
      const actTime = new Date(mCfg.activatedAt).getTime();
      const durationMs = (Number(mCfg.durationHours) || 24) * 60 * 60 * 1000;
      if (!isNaN(actTime) && nowMs - actTime > durationMs) {
        return false;
      }
    }

    if (mCfg.mode === 'always') return true;

    const now = new Date();
    let spDay = '';
    let spFull = '';
    let dayOfWeek = now.getDay();
    try {
      const spDateParts = new Intl.DateTimeFormat('pt-BR', { 
        timeZone: 'America/Sao_Paulo', 
        day: '2-digit', 
        month: '2-digit'
      }).formatToParts(now);
      const dayPart = spDateParts.find(p => p.type === 'day')?.value;
      const monthPart = spDateParts.find(p => p.type === 'month')?.value;
      if (dayPart && monthPart) spDay = `${dayPart}/${monthPart}`;
      spFull = now.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });

      const spDowStr = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' }).format(now);
      const dowMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      if (dowMap[spDowStr] !== undefined) dayOfWeek = dowMap[spDowStr];
    } catch (_) {
      spDay = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}`;
      dayOfWeek = now.getDay();
    }

    const localYMD = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const datesList: string[] = Array.isArray(mCfg.dates) 
      ? mCfg.dates 
      : typeof mCfg.dates === 'string' 
        ? mCfg.dates.split(',').map((s: string) => s.trim()).filter(Boolean) 
        : [];

    if (datesList.some((d: string) => d && (d === spDay || d === spFull || d === localYMD))) {
      return true;
    }

    if (mCfg.mode === 'days_of_week' && Array.isArray(mCfg.daysOfWeek) && mCfg.daysOfWeek.includes(dayOfWeek)) {
      return true;
    }

    return false;
  }, [config]);

  const maintenanceProps = useMemo(() => {
    const mCfg = config?.maintenanceNotice || {};
    const now = new Date();
    let spDay = '';
    try {
      const spDateParts = new Intl.DateTimeFormat('pt-BR', { 
        timeZone: 'America/Sao_Paulo', 
        day: '2-digit', 
        month: '2-digit'
      }).formatToParts(now);
      const dayPart = spDateParts.find(p => p.type === 'day')?.value;
      const monthPart = spDateParts.find(p => p.type === 'month')?.value;
      if (dayPart && monthPart) spDay = `${dayPart}/${monthPart}`;
    } catch (_) {
      spDay = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}`;
    }

    return {
      theme: mCfg.theme || 'amber',
      badgeDate: mCfg.badgeDate !== undefined ? mCfg.badgeDate : `COMUNICADO • ${spDay}`,
      badgeStatus: mCfg.badgeStatus !== undefined ? mCfg.badgeStatus : 'AVISO ESPECIAL',
      title: mCfg.title !== undefined ? mCfg.title : 'COMUNICADO',
      subtitle: mCfg.subtitle || '',
      highlightWord: mCfg.highlightWord !== undefined ? mCfg.highlightWord : '',
      showStarOutline: mCfg.showStarOutline ?? false,
      message: mCfg.message || '',
      bgImage: mCfg.bgImage || '',
      returnBadge: mCfg.returnBadge || 'RETORNO EM BREVE',
      agendaButtonText: mCfg.agendaButtonText !== undefined ? mCfg.agendaButtonText : 'VER PRÓXIMA AGENDA →',
      whatsappButtonText: mCfg.whatsappButtonText !== undefined ? mCfg.whatsappButtonText : 'CANAL / WHATSAPP OFICIAL',
      whatsappNumber: mCfg.whatsappNumber || '+5561981630364',
      agendaUrl: mCfg.agendaUrl || '/agenda',
      footerLine1: mCfg.footerLine1 !== undefined ? mCfg.footerLine1 : 'CLUBE SOHO — BRASÍLIA • ABERTO TODOS OS DIAS',
      footerLine2: mCfg.footerLine2 !== undefined ? mCfg.footerLine2 : 'AGUARDAMOS VOCÊ A TODO VAPOR!'
    };
  }, [config]);

  const { translateList, t } = useTranslation();

  useEffect(() => {
    async function loadDynamic() {
      const w = window as any;

      const defineGetEventFunction = (cfg: any) => {
          w.getEventForDate = function(day: number, month: number, year: number) {
             const pad = (n: number) => n.toString().padStart(2,'0');
             const filterDate = `${year}-${pad(month+1)}-${pad(day)}`;
             
             const dateObj = new Date(year, month, day, 12, 0, 0);
             const dayOfWeek = dateObj.getDay().toString();
             const weekOfMonth = Math.ceil(dateObj.getDate() / 7).toString();
             
             let possibleEvents = w.RAW_EVENTS || [];
             if (cfg?.mainEventCategory && cfg.mainEventCategory !== 'todos') {
                  possibleEvents = possibleEvents.filter((e:any) => e.category?.toLowerCase() === cfg.mainEventCategory.toLowerCase() || e.frequencyType);
             }
             
             let selected = possibleEvents.find((e:any) => e.frequencyType === 'especial' && e.specificDate === filterDate);
             
             // PRIORITY 2: Events that EXPLICITLY selected this date
             if (!selected) {
                 selected = possibleEvents.find((e:any) => {
                     if (Array.isArray(e.selectedDates) && e.selectedDates.length > 0) {
                         return e.selectedDates.includes(filterDate);
                     }
                     return false;
                 });
             }

             // PRIORITY 3: General recurring events (apenas para eventos SEM lista explícita de selectedDates)
             if (!selected) {
                 selected = possibleEvents.find((e:any) => {
                     if (Array.isArray(e.selectedDates) && e.selectedDates.length > 0) return false;
                     if (e.frequencyType !== 'mensal') return false;
                     if (String(e.dayOfWeek) !== dayOfWeek) return false;
                     return Array.isArray(e.weekOfMonth)
                       ? e.weekOfMonth.map(String).includes(weekOfMonth)
                       : String(e.weekOfMonth) === weekOfMonth;
                 });
             }
             if (!selected) {
                 selected = possibleEvents.find((e:any) => {
                     if (Array.isArray(e.selectedDates) && e.selectedDates.length > 0) return false;
                     if (e.frequencyType !== 'semanal') return false;
                     return String(e.dayOfWeek) === dayOfWeek;
                 });
             }

             if (!selected) return null;

             const interativosWin = getInterativosWindowForDay(dateObj.getDay());
             const dowNum = dateObj.getDay();
             const defaultEnd = (dowNum === 5 || dowNum === 6) ? '00:00' : (dowNum === 3 || dowNum === 4 ? '23:00' : '22:00');
             const defaultAdv = (dowNum === 5 || dowNum === 6 || dowNum === 0) ? 50 : 40;
             const defaultDoor = (dowNum === 5 || dowNum === 6 || dowNum === 0) ? 60 : 50;
             
             return {
                 id: selected.id,
                 title: selected.title,
                 y: year, m: month, d: day,
                 freq: selected.category || 'EVENTO',
                 entry: selected.entryLimit || selected.startTime || selected.time || '15:00',
                 color: getOfficialEventColor(dowNum, dateObj, selected.color),
                 price: `R$${selected.priceAdvance || defaultAdv} | R$${selected.priceDoor || defaultDoor}`,
                 time: `${selected.startTime || '15:00'} às ${selected.endTime || defaultEnd}`,
                 startTime: selected.startTime || '15:00',
                 endTime: selected.endTime || defaultEnd,
                 emoji: selected.emoji || '🔥',
                 infoFrequencia: selected.infoFrequencia || '',
                 priceAdvance: selected.priceAdvance || defaultAdv,
                 priceDoor: selected.priceDoor || defaultDoor,
                 estimatedAudience: selected.estimatedAudience || OFFICIAL_DAY_ESTIMATED_AUDIENCE[dowNum] || 80,
                 hashtags: selected.hashtags || '',
                 interativosCount: selected.interativosCount || interativosWin.count,
                 interativosSchedule: selected.interativosSchedule || interativosWin.label,
                 img: (() => {
                      const yearStr = year.toString();
                      const monthStr = String(month + 1).padStart(2, '0');
                      const dayStr = String(day).padStart(2, '0');
                      const dateStrPadded = `${yearStr}-${monthStr}-${dayStr}`;
                      const dateStrNoPad = `${yearStr}-${month + 1}-${day}`;
                      const mdPadded = `${monthStr}-${dayStr}`;
                      const mdNoPad = `${month + 1}-${day}`;

                       // 1. Imagem específica por data configurada no evento (dateImages)
                       if (selected.dateImages && typeof selected.dateImages === 'object') {
                           const specificImg = selected.dateImages[dateStrPadded] || 
                                               selected.dateImages[dateStrNoPad] || 
                                               selected.dateImages[mdPadded] || 
                                               selected.dateImages[mdNoPad];
                           if (specificImg && typeof specificImg === 'string' && specificImg.trim() && !isLegacyOrNonClubEventImage(specificImg)) {
                               return sanitizeImageUrl(specificImg.trim());
                           }
                       }

                       // 2. Imagem oficial real do Clube Soho para o evento/dia
                       const configuredImg = selected.imageUrl || selected.image || selected.img || selected.socialShareImage;
                       return sanitizeImageUrl(resolveOfficialEventImage(configuredImg, dowNum));
                  })(),
                 highlight: selected.highlight,
                 audience: selected.audience || selected.publico,
                 desafio: selected.desafio || selected.challenge,
                 desc: selected.description || selected.desc,
                 promo: selected.promo,
                 dateTags: selected.dateTags,
                 tags: selected.tags,
                 rawEvent: selected
             };
          };
      };

      try {
          // fetch config
          const cSnap = await getDoc(doc(db, 'settings', 'home_config'));
          let cfg = cSnap.exists() ? (cSnap.data() as any) : null;

          // Radar com dados fixos oficiais conforme proporção da tabela do cliente (recálculo dinâmico desativado)

          setConfig(cfg);

          // fetch events, guides, interativos, event_interativos, clipping and depoimentos in parallel
          const [snap, gSnap, intSnap, linkSnap, clipSnap, depSnap] = await Promise.all([
            getDocs(collection(db, 'events')),
            getDocs(collection(db, 'guides')),
            getDocs(collection(db, 'interativos')).catch(() => null),
            getDocs(collection(db, 'event_interativos')).catch(() => null),
            getDocs(collection(db, 'clipping')).catch(() => null),
            getDocs(collection(db, 'depoimentos')).catch(() => null),
          ]);

          const rawDbEvents = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          const dbEvents = resolveEventsWithOfficialFallback(rawDbEvents);

          const dbGuides = gSnap.docs.map(d => ({ id: d.id, ...d.data() })).filter(d => d.id !== '_init').sort((a: any, b: any) => {
              const timeA = new Date(a.dataPublicacaoOriginal || a.createdAt).getTime();
              const timeB = new Date(b.dataPublicacaoOriginal || b.createdAt).getTime();
              return timeB - timeA;
          });

          const dbInterativos: Interativo[] = intSnap
            ? intSnap.docs
                .map(d => ({ id: d.id, ...(d.data() as any) } as Interativo))
                .filter(d => d.id !== '_init')
            : [];

          const dbEventInterativos: EventInterativoLink[] = linkSnap
            ? linkSnap.docs
                .map(d => ({ id: d.id, ...(d.data() as any) } as EventInterativoLink))
                .filter(d => d.id !== '_init')
            : [];

          const dbClipping: any[] = clipSnap
            ? clipSnap.docs
                .filter(d => d.id !== '_init' && d.id !== '_schema_init')
                .map(d => ({ id: d.id, ...(d.data() as any) }))
                .filter(d => d.status !== 'Inativo' && Boolean(d.title))
                .sort((a, b) => (Number(a.order ?? 999) - Number(b.order ?? 999)))
            : [];

          const dbDepoimentos: any[] = depSnap
            ? depSnap.docs
                .filter(d => d.id !== '_init' && d.id !== '_schema_init')
                .map(d => ({ id: d.id, ...(d.data() as any) }))
                .filter(d => d.status !== 'Inativo' && Boolean(d.text))
                .sort((a, b) => (Number(a.order ?? 999) - Number(b.order ?? 999)))
            : [];

          const translatedEvents = translateList(dbEvents, ['title', 'description', 'highlight', 'desafio', 'promo', 'infoFrequencia', 'dressCode']);
          const translatedGuides = translateList(dbGuides, ['title', 'excerpt', 'category']);

          w.RAW_EVENTS = translatedEvents;
          w.HOME_CONFIG = cfg;
          w.RAW_GUIDES = translatedGuides;
          w.RAW_INTERATIVOS = dbInterativos;
          w.RAW_EVENT_INTERATIVOS = dbEventInterativos;

          setInternalGuides(translatedGuides);
          setEventsList(translatedEvents);
          setInterativosList(dbInterativos);
          setEventInterativosList(dbEventInterativos);
          setClippingDocs(dbClipping);
          setDepoimentosDocs(dbDepoimentos);

          defineGetEventFunction(cfg);
          runHomeLogic();

          const today = new Date();
          let targetDate = new Date(today);
          let ev = null;
          let diasAvanco = 0;
          while (diasAvanco < 7) {
              ev = w.getEventForDate?.(targetDate.getDate(), targetDate.getMonth(), targetDate.getFullYear());
              if (ev) break;
              targetDate.setDate(targetDate.getDate() + 1);
              diasAvanco++;
          }
          if (ev) {
              setBannerData(ev);
          }

          w.setHomeBannerData = (data: any) => {
              if (data) setBannerData(data);
          };

          if (w.appLogicStart) {
              w.appLogicStart();
          }          // Force trigger UI updates from config
          if (cfg && cfg.radarText) {
              const rTag = document.getElementById('live-status-tag');
              if (rTag && rTag.innerText === 'ESTAMOS NOS PREPARANDO') {
                  w.radarCustomPrepare = cfg.radarText;
                  w.radarCustomMaint = cfg.maintenanceText;
              }
          }
      } catch (e: any) {
          console.error("Eventos não carregados do Firestore:", e);
          setErrorObj((e && e.message) ? e.message : "Eventos não carregados do Firestore");
      } finally {
          setLoading(false);
      }
    }
    loadDynamic();
  }, []);

  const scrollCarousel = (id: string, dir: number) => {
      const w = window as any;
      if(w.scrollCarousel) w.scrollCarousel(id, dir);
  }

  const renderIcon = (item: any, className: string) => {
      let ic = getAutoIcon(item);
      if (ic && (ic.startsWith('http') || ic.startsWith('data:'))) {
          return <img src={ic} alt={item.title} className={`${className.replace(/text-\S+/g, '')} w-[42px] h-[42px] md:w-[50px] md:h-[50px] object-contain`} />;
      }
      if (ic === 'pig' || ic === 'piggy-bank') {
          return <i className={`ph ph-piggy-bank ${className}`}></i>;
      }
      if (ic === 'fist' || ic === 'hand-fist') {
          return <i className={`ph ph-hand-fist ${className}`}></i>;
      }
      if (ic === 'poop' || ic === 'toilet') {
          return <i className={`ph ph-toilet ${className}`}></i>;
      }
      if (ic === 'chat' || ic === 'chat-circle-dots' || ic === 'chats') {
          return <i className={`ph ph-chat-circle-dots ${className}`}></i>;
      }
      if (ic === 'calendar' || ic === 'calendar-blank') {
          return <i className={`ph ph-calendar-blank ${className}`}></i>;
      }
      if (ic === 'whatsapp' || ic === 'whatsapp-logo') {
          return <i className={`ph ph-whatsapp-logo ${className}`}></i>;
      }
      if (ic === 'facebook' || ic === 'facebook-logo') {
          return <i className={`ph ph-facebook-logo ${className}`}></i>;
      }
      return <i className={`ph ph-${ic} ${className}`}></i>;
  };

  // Se loading ainda for true, renderiza a casca
  const rawGridLinks = config?.linksGrid || [
     {id: 'promocoes', title: 'Promoções', link: '/promocoes', icon: 'star'},
     {id: 'agenda', title: 'Agenda', link: '/agenda', icon: 'calendar'},
     {id: 'interativos', title: 'Interativos & DJs', link: '/interativos', icon: 'users-three'},
     {id: 'galeria', title: 'Galeria', link: '/galeria', icon: 'image'},
     {id: 'guias', title: 'Guias', link: '/guias', icon: 'book'},
     {id: 'regras', title: 'Regras', link: '/regras', icon: 'shield'},
     {id: 'locacao', title: 'Locação', link: '/locacao', icon: 'booking'},
     {id: 'loja', title: 'Loja', link: '/loja', icon: 'shopping-cart'},
     {id: 'cardapio', title: 'Cardápio', link: '/cardapio', icon: 'book-open'},
     {id: 'grupo-whatsapp', title: 'Grupo WhatsApp', link: '#grupo-whatsapp', icon: 'whatsapp'}
  ];

  // Normaliza links rápidos: remove Primeira Vez / Voucher Consuma, Combos e Toys/Acessórios, remove tag de Loja, ajusta Galeria e garante Interativos
  const normalizedGridLinks = rawGridLinks
     .filter((item: any) => {
       const t = (item.title || '').trim().toLowerCase();
       const l = (item.link || '').trim().toLowerCase();
       return (
         l !== '/voucher' &&
         l !== '/combos' &&
         l !== '/toys' &&
         l !== '/acessorios' &&
         !t.includes('voucher consuma') &&
         t !== 'primeira vez' &&
         t !== 'combos' &&
         t !== 'toys' &&
         t !== 'acessórios' &&
         t !== 'acessorios'
       );
     })
     .map((item: any) => {
       const t = (item.title || '').trim().toLowerCase();
       const l = (item.link || '').trim().toLowerCase();
       if (t === 'membros') {
         return {
           ...item,
           title: 'Promoções',
           link: '/promocoes',
           icon: item.icon || 'star'
         };
       }
       if (t === 'loja' || l === '/loja') {
         return {
           ...item,
           title: 'Loja',
           link: '/loja',
           icon: item.icon || 'shopping-cart',
           badge: ''
         };
       }
       if (l === '/galeria' || t === 'galeria de fotos') {
         return {
           ...item,
           title: 'Galeria',
           link: '/galeria',
           icon: item.icon || 'image'
         };
       }
       return item;
     });

  const hasGaleriaLink = normalizedGridLinks.some((item: any) => {
    const t = (item.title || '').trim().toLowerCase();
    const l = (item.link || '').trim().toLowerCase();
    return l === '/galeria' || t.includes('galeria');
  });

  const withGaleriaLinks = hasGaleriaLink
    ? normalizedGridLinks
    : [
        ...normalizedGridLinks.slice(0, 2),
        { id: 'galeria', title: 'Galeria', link: '/galeria', icon: 'image' },
        ...normalizedGridLinks.slice(2),
      ];

  const hasInterativosLink = withGaleriaLinks.some((item: any) => {
    const t = (item.title || '').trim().toLowerCase();
    const l = (item.link || '').trim().toLowerCase();
    return l === '/interativos' || t.includes('interativ');
  });

  const withInterativosLinks = hasInterativosLink
    ? withGaleriaLinks.map((item: any) => {
        const l = (item.link || '').trim().toLowerCase();
        const t = (item.title || '').trim().toLowerCase();
        if (l === '/interativos' || t === 'interativos') {
          return { ...item, title: 'Interativos & DJs' };
        }
        return item;
      })
    : [
        ...withGaleriaLinks.slice(0, 2),
        { id: 'interativos', title: 'Interativos & DJs', link: '/interativos', icon: 'users-three' },
        ...withGaleriaLinks.slice(2),
      ];

  const hasGrupoWhatsappLink = withInterativosLinks.some((item: any) => {
    const t = (item.title || '').trim().toLowerCase();
    const id = (item.id || '').trim().toLowerCase();
    return id === 'grupo-whatsapp' || t.includes('grupo whatsapp');
  });

  const gridLinks = (() => {
    if (hasGrupoWhatsappLink) return withInterativosLinks;
    const cardapioIdx = withInterativosLinks.findIndex((item: any) => {
      const t = (item.title || '').trim().toLowerCase();
      const l = (item.link || '').trim().toLowerCase();
      return l === '/cardapio' || t.includes('cardápio') || t.includes('cardapio');
    });
    const wpButton = { id: 'grupo-whatsapp', title: 'Grupo WhatsApp', link: '#grupo-whatsapp', icon: 'whatsapp' };
    if (cardapioIdx === -1) {
      return [...withInterativosLinks, wpButton];
    }
    return [
      ...withInterativosLinks.slice(0, cardapioIdx + 1),
      wpButton,
      ...withInterativosLinks.slice(cardapioIdx + 1),
    ];
  })();

  function getAutoIcon(item: any) {
      if (item.icon) {
          if (item.icon.startsWith('http') || item.icon.startsWith('data:')) {
              return item.icon;
          }
          const map: Record<string, string> = {
              'info': 'info',
              'book': 'book',
              'book-open': 'book-open',
              'calendar': 'calendar-blank',
              'drink': 'martini',
              'shop': 'bag',
              'bag': 'bag',
              'shopping-cart': 'shopping-cart',
              'ticket': 'ticket',
              'shield': 'shield',
              'image': 'image',
              'key': 'key',
              'beer-bottle': 'beer-bottle',
              'fire': 'fire',
              'mask': 'mask-happy',
              'booking': 'calendar-plus',
              'star': 'star',
              'users': 'users',
              'users-three': 'users-three',
              'chat': 'chat-circle-dots',
              'pin': 'map-pin',
              'whatsapp': 'whatsapp-logo',
              'pig': 'piggy-bank',
              'fist': 'hand-fist',
              'poop': 'toilet',
              'facebook': 'facebook-logo'
          };
          if (map[item.icon]) return map[item.icon];
          return item.icon;
      }
      
      const t = (item.title || '').toLowerCase();
      if(t.includes('interativ')) return 'users-three';
      if(t.includes('voucher') || t.includes('primeira')) return 'ticket';
      if(t.includes('promo')) return 'star';
      if(t.includes('guias')) return 'compass';
      if(t.includes('agenda')) return 'calendar-blank';
      if(t.includes('card')) return 'martini';
      if(t.includes('combo')) return 'beer-bottle';
      if(t.includes('loja')) return 'bag';
      if(t.includes('galeria')) return 'image';
      if(t.includes('regras')) return 'shield-check';
      if(t.includes('membros')) return 'users';
      if(t.includes('loca')) return 'key';
      if(t.includes('sobre')) return 'info';
      if(t.includes('acess') || t.includes('toy')) return 'fire';
      return 'arrow-right';
  }

  const dayStrToInt = (str: string) => {
    const d = str.toUpperCase();
    if(d.includes('DOMINGO')) return 0;
    if(d.includes('SEGUNDA')) return 1;
    if(d.includes('TERÇA') || d.includes('TERCA')) return 2;
    if(d.includes('QUARTA')) return 3;
    if(d.includes('QUINTA')) return 4;
    if(d.includes('SEXTA')) return 5;
    if(d.includes('SÁBADO') || d.includes('SABADO')) return 6;
    return -1;
  };

  const getUpcomingEventPromoForDay = (dayStr: string) => {
     const wNum = dayStrToInt(dayStr);
     if (wNum === -1) return '';
     const now = new Date();
     const todayStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
     const upcoming = eventsList.filter((e:any) => e.date && e.date >= todayStr).sort((a:any, b:any) => a.date.localeCompare(b.date));
     const nextEvent = upcoming.find((e: any) => {
        const d = new Date(e.date + 'T12:00:00'); // parse safely at noon
        return d.getDay() === wNum;
     });
     return nextEvent?.promo || '';
  };

  const DAY_ORDER_WEEK = [1, 2, 3, 4, 5, 6, 0];

  const configuredOpDays =
    Array.isArray(config?.operationDays) && config.operationDays.length === 7
      ? config.operationDays
      : OFFICIAL_OPERATION_DAYS;

  const opDaysEnriched = configuredOpDays.map((op: any) => {
      const dayInt = dayStrToInt(op.day);
      const dbPromo = getUpcomingEventPromoForDay(op.day);
      const interativosWin = getInterativosWindowForDay(dayInt);
      const defaultOp = OFFICIAL_OPERATION_DAYS.find((d) => d.dayInt === dayInt);
      const colorInfo = OFFICIAL_DAY_EVENT_COLORS[dayInt];
      return {
          ...defaultOp,
          ...op,
          dayInt,
          eventTitle: op.eventTitle || defaultOp?.eventTitle || op.day,
          color: op.color || colorInfo?.hex || '#EC222C',
          themeLabel: op.themeLabel || defaultOp?.themeLabel || '',
          profileLabel: op.profileLabel || defaultOp?.profileLabel || '',
          estimatedAudience: op.estimatedAudience || defaultOp?.estimatedAudience || OFFICIAL_DAY_ESTIMATED_AUDIENCE[dayInt] || 80,
          entryLimitText: op.entryLimitText || defaultOp?.entryLimitText || 'ENTRADA PERMITIDA ATÉ 1 HORA ANTES DO FECHAMENTO',
          interativosHours: op.interativosHours || defaultOp?.interativosHours || interativosWin.label,
          interativosCount: op.interativosCount || defaultOp?.interativosCount || interativosWin.count,
          resolvedPromo: op.promo || defaultOp?.promo || dbPromo || '',
      };
  }).sort((a: any, b: any) => {
      const idxA = DAY_ORDER_WEEK.indexOf(a.dayInt);
      const idxB = DAY_ORDER_WEEK.indexOf(b.dayInt);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
  });

  // Mantém a seção Funcionamento em grade responsiva larga (sem carrossel infinito ou scroll horizontal comprimido)

  const TARGET_HERO_VIDEO = VIDEOS.institutional;

  const hasValidDepoimentosCollection =
    depoimentosDocs.length > 0 && !isLegacyTestimonialsList(depoimentosDocs);

  const hasValidConfigTestimonials =
    Array.isArray(config?.testimonials) &&
    config.testimonials.length > 0 &&
    !isLegacyTestimonialsList(config.testimonials);

  const baseTestimonials = hasValidDepoimentosCollection
    ? depoimentosDocs
    : hasValidConfigTestimonials
    ? config.testimonials
    : OFFICIAL_TESTIMONIALS;

  const testimonials = (() => {
    if (baseTestimonials.length >= 8) return baseTestimonials.slice(0, 8);
    const existingNames = new Set(baseTestimonials.map((t: any) => String(t?.name || '').trim().toLowerCase()));
    const extras = OFFICIAL_TESTIMONIALS.filter((t) => !existingNames.has(t.name.trim().toLowerCase()));
    return [...baseTestimonials, ...extras].slice(0, 8);
  })();

  const resolvedTestimonialsTitle =
    !config?.testimonialsTitle ||
    config.testimonialsTitle.trim().toUpperCase() === 'DEPOIMENTOS DOS CLIENTES'
      ? 'DEPOIMENTOS'
      : config.testimonialsTitle;

  let isVideo = true;
  let bannerUrl = TARGET_HERO_VIDEO;
  
  if (config?.bannerUrl && typeof config.bannerUrl === 'string' && config.bannerUrl.trim()) {
      const url = config.bannerUrl.trim();
      if (
        !url.includes('e0732cc281a84af88a08c690e311f1ea') &&
        !url.includes('/images/@rgbarclub') &&
        !url.includes('rgbarclub-inicio-video.mp4') &&
        !url.includes('c90f85f3ee824087b9ceecf8f898c700') &&
        !url.includes('02c8e0_e033922eeb3a4982a6e0c02b02f3adcb') &&
        !url.includes('02c8e0_c5b2cfc594184e6389af84e8bf882ba3') &&
        !url.includes('02c8e0_7a7abbca53824fc18f58947b5f3ba392')
      ) {
          bannerUrl = url;
          isVideo = url.endsWith('.mp4') || url.includes('.mp4') || url.includes('video') || (config?.bannerVideo === true);
      }
  }

  const homeJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Clube Soho",
    "image": BRAND_LOGOS.squareColor,
    "@id": "https://clubesoho.com.br",
    "url": "https://clubesoho.com.br",
    "telephone": "+5561981630364",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "SCS QD 5 BLOCO A, Loja 18, Ed. Nicolas Caminha",
      "addressLocality": "Brasília",
      "addressRegion": "DF",
      "postalCode": "70305-919",
      "addressCountry": "BR"
    }
  };

  useEffect(() => {
    const container = document.getElementById('gradeScroll');
    if (!container) return;
    const todayDow = new Date().getDay();
    const todayCard = container.querySelector(`[data-dia="${todayDow}"]`) as HTMLElement | null;
    if (todayCard) {
      const targetLeft = todayCard.offsetLeft - (container.clientWidth - todayCard.offsetWidth) / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'auto' });
    }
  }, [opDaysEnriched.length]);

  return (
    <div className="w-full flex flex-col items-center overflow-x-hidden bg-black text-white relative">
        <SEO 
          title={config?.seoTitle || "Clube Soho | Sauna, Bar, Massagens e Festas em Brasília - DF"} 
          description={config?.seoDescription || "Clube Soho em Brasília (SCS Qd 5 Bloco A, Loja 18). Aberto todos os dias a partir das 15h com programação temática diária, DJs, Interativos, Karaokê, Bingo, Darkroom e Massagens."} 
          keywords={config?.seoKeywords}
          image={config?.seoImage}
          ogTitle={config?.ogTitle}
          noindex={config?.seoNoindex || false}
         ogDescription={config?.ogDescription}
          jsonLd={homeJsonLd} 
        />
        
        {errorObj && (
           <div className="w-full bg-red-500/10 border-b border-red-500 text-red-500 font-oswald text-center px-4 py-8 relative z-50">
              <span className="text-xl uppercase tracking-widest block font-bold mb-2">Atenção</span>
              {errorObj}
           </div>
        )}

        {/* VIDEO/PHOTO BACKGROUND IF SET IN ADMIN OR DEFAULT */}
        {isVideo ? (
            <div className="absolute top-0 left-0 w-full h-[100vh] min-h-[800px] z-[1] overflow-hidden">
                <video
                  ref={(el) => {
                    if (el) {
                      el.defaultMuted = true;
                      el.muted = true;
                      el.volume = 0;
                    }
                  }}
                  src={bannerUrl}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  className="w-full h-full object-cover opacity-55 brightness-[0.65] contrast-[1.08] saturate-[1.08]"
                />
                {/* Degradê cromático suave na identidade do Clube Soho com camada escura para melhor contraste */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(73,40,110,0.34) 0%, rgba(200,17,67,0.20) 48%, rgba(246,147,21,0.10) 76%, rgba(5,5,7,0.65) 100%)',
                  }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-b from-[#050507]/75 via-[#08050a]/60 to-[#050507] pointer-events-none"></div>
            </div>
        ) : (
            <div className="absolute top-0 left-0 w-full h-[100vh] min-h-[800px] z-[1] overflow-hidden" style={{ backgroundImage: `url(${bannerUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(73,40,110,0.34) 0%, rgba(200,17,67,0.20) 48%, rgba(246,147,21,0.10) 76%, rgba(5,5,7,0.65) 100%)',
                  }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-b from-[#050507]/75 via-[#08050a]/60 to-[#050507] pointer-events-none"></div>
            </div>
        )}

        {/* RADAR DE LOTAÇÃO - 100% oculto quando houver comunicado no evento do dia ou em loading */}
        {!isMaintenanceDay && !loading && (
        <div 
            id="radar-section" 
            className="w-full pt-32 pb-16 flex flex-col items-center bg-transparent relative z-10 text-center px-4"
            style={isMaintenanceDay || loading ? { display: 'none' } : {}}
        >
            <div className="flex flex-col md:flex-row items-center justify-center text-[#EC222C]" style={{fontFamily: 'var(--font-alfa)'}}>
                <div className="flex items-center">
                    <span id="time-display" className="font-alfa text-5xl md:text-[5.5rem] tracking-[-0.02em] leading-none bg-gradient-to-r from-[#F69315] via-[#EC222C] to-[#C81143] bg-clip-text text-transparent" style={{ fontFamily: 'var(--font-alfa, "Montserrat", sans-serif)' }}>00:00</span> 
                    <span className="text-2xl md:text-5xl mx-3 md:mx-5 text-[#C81143]/80 mt-1">•</span> 
                </div>
                <div id="live-status-tag" className="border border-[#C81143] px-6 py-2 md:px-8 md:py-2.5 text-xs md:text-lg lg:text-xl rounded-full font-oswald uppercase text-white transition-colors duration-300 bg-transparent flex items-center justify-center mt-4 md:mt-0" style={{marginTop: '0.2rem', letterSpacing: '2px'}}>
                   {config?.radarText || 'ESTAMOS NOS PREPARANDO'}
                </div>
            </div>
            
            <div id="date-display" className="text-[#EC222C] font-barlow text-[13px] md:text-[15px] uppercase tracking-[0.25em] mt-4 md:mt-5 font-bold">
                Carregando data...
            </div>
            
            <div id="main-content-radar" className="w-full max-w-2xl mx-auto flex flex-col items-center mt-10 md:mt-16" style={{ minHeight: '260px' }}>
                {/* INJETADO VIA JS */}
            </div>
        </div>
        )}

        {/* EVENTO DO DIA BANNER */}
        <div className={`w-full flex justify-center px-4 md:px-8 relative z-20 ${isMaintenanceDay ? 'pt-32 pb-16' : 'py-10'}`} style={{ background: 'transparent' }}>
            <div 
                className={`w-full max-w-[1400px] rounded-[14px] overflow-hidden relative ${
                    isMaintenanceDay 
                        ? (maintenanceProps.theme === 'red'
                            ? 'bg-gradient-to-b from-[#140404] via-[#090202] to-[#02040a] border-2 border-red-600/80 flex flex-col items-center text-center p-8 sm:p-12 md:p-16 min-h-[420px] md:min-h-[460px] justify-center'
                            : 'bg-gradient-to-b from-[#060916] via-[#03060e] to-[#000000] border-2 border-amber-500/80 flex flex-col items-center text-center p-8 sm:p-12 md:p-16 min-h-[420px] md:min-h-[460px] justify-center')
                        : 'flex flex-col md:flex-row bg-[#02040a] border-2 group evento-pulse-anim no-neon'
                }`} 
                style={!isMaintenanceDay ? { borderColor: 'var(--evento-cor-atual, #EC222C)' } : undefined}
                id="eventoPrincipal"
            >
                {isMaintenanceDay ? (
                    <MaintenanceNoticeBox {...maintenanceProps} />
                ) : (
                    <>
                      {/* Imagem */}
                <div 
                   className="absolute inset-0 md:inset-y-0 md:left-0 md:w-[45%] overflow-hidden bg-black image-reveal-container cursor-crosshair z-0"
                   onMouseMove={(e) => {
                       const rect = e.currentTarget.getBoundingClientRect();
                       const x = ((e.clientX - rect.left) / rect.width) * 100;
                       const y = ((e.clientY - rect.top) / rect.height) * 100;
                       e.currentTarget.style.setProperty('--mouse-tx', `${x}%`);
                       e.currentTarget.style.setProperty('--mouse-ty', `${y}%`);
                   }}
                >
                    <img 
                      id="imgEvento" 
                      src={bannerData?.img || bannerData?.rawEvent?.imageUrl || IMAGES.banner} 
                      onError={(e) => { 
                        const fallback = bannerData?.rawEvent?.imageUrl || IMAGES.banner;
                        if (e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }} 
                      alt={bannerData?.title || "Evento Destaque Base"} 
                      className="w-full h-full object-cover brightness-[0.92] contrast-[1.05] saturate-[0.65] transition-all duration-[700ms] ease-out group-hover:scale-105" 
                    />
                    
                    {/* Efeito idêntico aos cards de eventos fetichistas: color overlay na cor do evento + gradiente suave na cor do evento para acentuar e disfarçar sem escurecer excessivamente */}
                    <div className="absolute inset-0 pointer-events-none mix-blend-color opacity-55 transition-colors duration-500" style={{ backgroundColor: 'var(--evento-cor-atual, #d10a0a)' }}></div>
                    <div className="absolute inset-0 pointer-events-none transition-colors duration-500" style={{ background: 'linear-gradient(to bottom, color-mix(in srgb, var(--evento-cor-atual, #d10a0a) 20%, transparent) 0%, rgba(2,4,10,0.78) 100%)' }}></div>

                    {/* Revelação ao passar o mouse com lanterna na cor do evento */}
                    <div className="absolute inset-0 pointer-events-none transition-transform duration-[800ms] ease-out group-hover:scale-105 flashlight-mask hidden md:block">
                         <img 
                           id="imgEventoReveal" 
                           src={bannerData?.img || bannerData?.rawEvent?.imageUrl || IMAGES.banner} 
                           onError={(e) => { 
                             const fallback = bannerData?.rawEvent?.imageUrl || IMAGES.banner;
                             if (e.currentTarget.src !== fallback) {
                               e.currentTarget.src = fallback;
                             }
                           }} 
                           alt={bannerData?.title || "Evento Destaque Reveal"} 
                           className="w-full h-full object-cover saturate-[1.25] brightness-105 contrast-105" 
                         />
                         <div className="absolute inset-0 opacity-20 mix-blend-color pointer-events-none" style={{ backgroundColor: 'var(--evento-cor-atual, #d10a0a)' }}></div>
                    </div>

                    {/* Feixe de luz luminoso na cor do evento */}
                    <div className="absolute inset-0 pointer-events-none flashlight-glow hidden md:block z-10"></div>

                    {/* LOGO OFICIAL CLUBE DOS CUECAS (MAIOR, TRANSPARENTE, ALINHADO À DIREITA PRÓXIMO AO TÍTULO) */}
                    {isClubeDosCuecasEvent(bannerData?.rawEvent || bannerData, bannerData?.dateYMD || bannerData?.date) && (
                        <div className="absolute top-4 right-4 md:top-6 md:right-6 z-20 pointer-events-none">
                            <img
                                src={BRAND_LOGOS.clubeDosCuecas}
                                alt="Clube dos Cuecas"
                                className="h-16 sm:h-20 md:h-24 w-auto object-contain drop-shadow-[0_8px_22px_rgba(0,0,0,0.9)]"
                            />
                        </div>
                    )}

                    {/* BLOCO EDIÇÃO ESPECIAL ALINHADO À PARTE SUPERIOR DIREITA DA IMAGEM */}
                    <div 
                        id="bannerSpecialEditionWrapper" 
                        className="absolute top-6 right-5 sm:right-6 md:top-10 md:right-8 flex flex-col items-end justify-start text-right z-20 pointer-events-none max-w-[85%]"
                        style={{ display: 'none' }}
                    >
                        <span 
                            id="bannerEditionBadge" 
                            className="font-oswald text-[10px] md:text-[11px] font-bold tracking-[0.25em] uppercase px-2.5 py-0.5 mb-1.5 shadow-md inline-block border rounded-[6px]"
                            style={{
                                backgroundColor: 'transparent',
                                color: 'var(--evento-cor-atual, #ff3838)',
                                borderColor: 'var(--evento-cor-atual, #d10a0a)'
                            }}
                        >
                            EDIÇÃO
                        </span>
                        <div 
                            id="bannerSpecialEditionText" 
                            className="font-alfa text-lg sm:text-xl md:text-2xl lg:text-3xl uppercase tracking-wider leading-none text-right text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]"
                            style={{ color: '#ffffff' }}
                        >
                        </div>
                    </div>

                    {/* DJ / INTERATIVOS DA NOITE — RECORTADO SEM BORDA, 2/3 DA ALTURA, EFEITO TV ANTIGA + LUZES DO CLUBE E CAMADAS */}
                    {bannerInterativos.length > 0 && (
                        <div
                            id="bannerInterativosOverlay"
                            className="absolute inset-0 md:right-10 z-20 pointer-events-none flex flex-col items-center justify-end overflow-hidden"
                        >
                            {(() => {
                                const visible = bannerInterativos.slice(0, 2);
                                const lead = visible[0];
                                const second = visible[1];

                                const rawSched = String(bannerData?.interativosSchedule || bannerData?.rawEvent?.interativosSchedule || '');
                                const refDateStr = bannerData?.dateYMD || bannerData?.date;
                                const refDow = refDateStr
                                    ? new Date(`${String(refDateStr).split('T')[0]}T12:00:00`).getDay()
                                    : new Date().getDay();
                                const win = getInterativosWindowForDay(refDow);
                                const djTimeLabel = /\d{1,2}h|\d{1,2}:\d{2}/i.test(rawSched)
                                    ? rawSched
                                    : (win.startHour && win.endHour
                                        ? `${win.startHour.replace(':00', 'h')} às ${win.endHour.replace(':00', 'h')}`
                                        : '');

                                return (
                                    <div className="relative w-full h-full flex items-end justify-center">
                                        {/* Halo de luzes nas cores do projeto atrás do(s) DJ(s) */}
                                        <div
                                            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[85%] h-[72%] rounded-full blur-3xl opacity-55 pointer-events-none"
                                            style={{
                                                background:
                                                    'radial-gradient(ellipse at center, rgba(236,34,44,0.55) 0%, rgba(200,17,67,0.38) 38%, rgba(73,40,110,0.42) 70%, transparent 100%)',
                                            }}
                                        />

                                        {/* 2º DJ (Camada de fundo, deslocada ~30% para cima no mesmo eixo central) */}
                                        {second && (
                                            <div className="absolute bottom-[26%] left-1/2 -translate-x-1/2 h-[78%] w-full flex items-end justify-center z-10 opacity-70">
                                                <img
                                                    src={getInterativoPhotoUrl(second)}
                                                    alt={second.apelido || second.nome}
                                                    onError={(e) => {
                                                        e.currentTarget.src = BRAND_LOGOS.squareColor;
                                                    }}
                                                    className="h-full w-auto max-w-[94%] object-contain object-bottom dj-hero-cutout-back select-none"
                                                />
                                            </div>
                                        )}

                                        {/* 1º DJ (Camada principal alinhada à base, ampliado +30%) */}
                                        {(() => {
                                            const leadPhoto = getInterativoPhotoUrl(lead);
                                            return (
                                                <div className="relative bottom-0 h-[88%] w-[96%] flex items-end justify-center z-20">
                                                    <img
                                                        src={leadPhoto}
                                                        alt={lead.apelido || lead.nome}
                                                        onError={(e) => {
                                                            e.currentTarget.src = BRAND_LOGOS.squareColor;
                                                        }}
                                                        className="h-full w-full object-contain object-bottom dj-hero-cutout select-none"
                                                    />
                                                    {/* Camada de scanlines / ruído forte de TV antiga recortada exatamente na silhueta do DJ */}
                                                    <div
                                                        className="absolute inset-0 dj-tv-scanlines opacity-90 pointer-events-none"
                                                        style={{
                                                            WebkitMaskImage: `url("${leadPhoto}")`,
                                                            maskImage: `url("${leadPhoto}")`,
                                                            WebkitMaskSize: 'contain',
                                                            maskSize: 'contain',
                                                            WebkitMaskPosition: 'bottom center',
                                                            maskPosition: 'bottom center',
                                                            WebkitMaskRepeat: 'no-repeat',
                                                            maskRepeat: 'no-repeat',
                                                        }}
                                                    />
                                                </div>
                                            );
                                        })()}

                                        {/* Degradê escuro na base fundindo o DJ ao fundo sem deixar a parte inferior clara */}
                                        <div
                                            className="absolute bottom-0 inset-x-0 h-[38%] z-[25] pointer-events-none"
                                            style={{
                                                background:
                                                    'linear-gradient(to top, #02040a 0%, rgba(2,4,10,0.92) 32%, rgba(2,4,10,0.55) 64%, transparent 100%)',
                                            }}
                                        />

                                        {/* Destaque em UMA ÚNICA LINHA alinhado na altura do botão Comprar Ingresso */}
                                        <div className="absolute bottom-14 sm:bottom-16 md:bottom-[78px] inset-x-3 z-30 flex flex-col items-center gap-1">
                                            {visible.map((p, idx) => {
                                                const soc = getInterativoSocialDisplay(p);
                                                return (
                                                    <div
                                                        key={p.id}
                                                        className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-black/55 backdrop-blur-sm px-3.5 py-1 rounded-full border border-white/10 shadow-[0_6px_20px_rgba(0,0,0,0.85)]"
                                                    >
                                                        <span className="font-alfa text-xs sm:text-sm md:text-base uppercase tracking-wider text-white leading-none">
                                                            {p.apelido || p.nome}
                                                        </span>
                                                        {soc.handle && (
                                                            <>
                                                                <span className="text-white/40 text-xs">•</span>
                                                                <span className="font-oswald text-[11px] sm:text-xs md:text-sm font-semibold tracking-wider text-[#ffd6a5] leading-none">
                                                                    {soc.handle}
                                                                </span>
                                                            </>
                                                        )}
                                                        {idx === 0 && djTimeLabel && (
                                                            <>
                                                                <span className="text-white/40 text-xs">•</span>
                                                                <span className="inline-flex items-center gap-1 font-oswald text-[10px] sm:text-xs font-bold uppercase tracking-widest text-white leading-none">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#EC222C] animate-pulse" />
                                                                    <span>{djTimeLabel}</span>
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#02040a]/25 via-[#02040a]/55 to-[#02040a] md:hidden pointer-events-none"></div>
                    <div className="hidden md:block absolute top-0 bottom-0 right-0 w-32 bg-gradient-to-r from-transparent via-[#02040a]/45 to-[#02040a] pointer-events-none z-10"></div>
                </div>
                
                {/* Conteudo */}
                <div className="w-full md:w-[55%] md:ml-auto p-6 md:p-10 flex flex-col justify-center relative z-10 pt-44 sm:pt-48 md:pt-10">
                    <div className="absolute top-6 right-6 lg:top-8 lg:right-8 flex items-center gap-2 bg-[#02040a]/95 backdrop-blur-md border border-white/20 rounded-[8px] px-3 py-1.5 md:px-3.5 md:py-1.5 hidden md:flex no-neon">
                        <span className="w-2 h-2 rounded-full bg-[#d10a0a] animate-pulse"></span>
                        <span id="countdownBanner" className="font-oswald text-xs md:text-sm text-white font-bold tracking-widest uppercase">CARREGANDO...</span>
                    </div>
                
                    <div className="font-oswald text-[11px] md:text-[12px] text-gray-400 uppercase tracking-widest mb-8 flex flex-col md:flex-row md:items-center justify-between gap-1.5">
                        <span id="txtDia">BUSCANDO EVENTO...</span>
                        <div className="flex md:hidden items-center gap-2 bg-[#02040a]/95 backdrop-blur-md border border-white/20 rounded-[8px] px-3 py-1 mt-1 w-fit no-neon">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#d10a0a] animate-pulse"></span>
                            <span id="countdownBannerMobile" className="font-oswald text-xs text-white font-bold tracking-widest uppercase">CARREGANDO...</span>
                        </div>
                    </div>
                    
                    <h2 className="font-alfa text-4xl md:text-5xl text-[#d10a0a] uppercase leading-[1.02] mb-4 tracking-[0.04em] title-glow-hover" id="txtTitulo" style={{ color: 'var(--evento-cor-atual)' }}>AGUARDE...</h2>
                    
                    <p className="font-barlow text-gray-300 text-[14px] md:text-[16px] mb-6 line-clamp-3 leading-relaxed" id="txtDescricao">
                        Carregando informações do evento em destaque diretamente da agenda.
                    </p>

                    <div className="grid grid-cols-2 gap-4 mb-6 pt-5 border-t border-white/5">
                        <div className="flex flex-col items-start gap-1">
                             <div className="font-oswald text-[10px] text-[var(--evento-cor-atual)] uppercase tracking-widest flex items-center gap-1.5" style={{ color: 'var(--evento-cor-atual)' }}>
                                <i className="ph ph-clock text-[14px]" style={{ color: 'var(--evento-cor-atual)' }}></i> HORÁRIO
                             </div>
                             <div className="font-oswald text-white text-[15px] md:text-[17px] tracking-wide" id="txtHorario">--</div>
                        </div>
                        <div className="flex flex-col items-start gap-1.5">
                             <div className="font-oswald text-[10px] text-[var(--evento-cor-atual)] uppercase tracking-widest flex items-center gap-1.5" style={{ color: 'var(--evento-cor-atual)' }}>
                                <i className="ph ph-ticket text-[14px]" style={{ color: 'var(--evento-cor-atual)' }}></i> VALORES
                             </div>
                             <div className="font-oswald text-white text-[16px] md:text-[18px] font-bold tracking-wide whitespace-nowrap" id="txtValorBalcao">--</div>
                             <div className="font-oswald text-gray-400 text-[13px] md:text-[14px] font-medium tracking-wide whitespace-nowrap" id="txtValorSite">--</div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5 mb-8 font-barlow text-[13px] md:text-[14px] text-gray-300 leading-tight border-y border-dashed border-white/10 py-5">
                        <div><strong className="text-[var(--evento-cor-atual)] mr-2 font-oswald uppercase tracking-widest text-[11px] md:text-[12px] font-medium" style={{ color: 'var(--evento-cor-atual)' }}>Destaque:</strong> <span id="txtDestaque">--</span></div>
                        <div><strong className="text-[var(--evento-cor-atual)] mr-2 font-oswald uppercase tracking-widest text-[11px] md:text-[12px] font-medium" style={{ color: 'var(--evento-cor-atual)' }}>Público:</strong> <span id="txtPublico">--</span></div>
                        <div id="desafio-info-wrapper" style={{ display: 'none' }}><strong className="text-[var(--evento-cor-atual)] mr-2 font-oswald uppercase tracking-widest text-[11px] md:text-[12px] font-medium" style={{ color: 'var(--evento-cor-atual)' }}>DJ / Interativo:</strong> <span id="txtDesafio">--</span></div>
                        <div id="promo-info-wrapper"><strong className="text-[var(--evento-cor-atual)] mr-2 font-oswald uppercase tracking-widest text-[11px] md:text-[12px] font-medium" style={{ color: 'var(--evento-cor-atual)' }}>Promoção:</strong> <span id="txtPromo">--</span></div>
                    </div>

                    <div className="flex flex-col gap-3 mb-6 w-full relative z-30">
                        <div id="proofTagBannerWrapper" className="flex items-center gap-3 bg-[#02040a] border border-white/10 rounded-[10px] opacity-95 backdrop-blur-md px-4 py-2.5 font-oswald text-white text-[11px] md:text-[13px] uppercase tracking-widest w-fit no-neon" style={{ display: 'none' }}>
                            <span className="w-2.5 h-2.5 rounded-full bg-[#39b54a] drop-shadow-[0_0_8px_rgba(57,181,74,0.8)] animate-pulse"></span>
                            <span id="proofTextBanner">INTERESSADOS</span>
                        </div>
                        
                        <a 
                            href="#" 
                            id="btnBannerLink" 
                            onClick={(e) => {
                                const currentHref = e.currentTarget.getAttribute('href');
                                if (!currentHref || currentHref === '#' || currentHref === '') {
                                    e.preventDefault();
                                    const w = window as any;
                                    if (w.CURRENT_EVENT_URL && w.CURRENT_EVENT_URL !== '#') {
                                        window.location.href = w.CURRENT_EVENT_URL;
                                    } else {
                                        window.location.href = '/agenda';
                                    }
                                }
                            }}
                            className="btn-ingresso-destaque w-full text-center py-4 font-oswald text-[14px] md:text-[16px] font-bold uppercase tracking-widest rounded-[10px] flex items-center justify-center gap-2"
                        >
                            <span>COMPRAR INGRESSO ANTECIPADO</span>
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#EC222C] via-[#C81143] to-[#F69315] text-white font-oswald text-[9px] font-bold uppercase tracking-wider leading-none border border-white/25">Em breve</span>
                            <span>&rarr;</span>
                        </a>
                    </div>

                    <div className="flex flex-col gap-2 font-oswald text-[9px] md:text-[10px] text-gray-500 uppercase tracking-widest leading-none">
                        <div className="flex items-center gap-1.5"><i className="ph ph-users text-[12px] md:text-[13px]" style={{ color: 'var(--evento-cor-atual)' }}></i> EVENTO EXCLUSIVO PARA HOMENS (CIS E TRANS) QUE SE RELACIONAM COM HOMENS.</div>
                        <div className="flex items-center gap-1.5"><i className="ph ph-info text-[12px] md:text-[13px]" style={{ color: 'var(--evento-cor-atual)' }}></i> O CLUBE PODE ABRIR OU FECHAR MAIS CEDO CONFORME A MOVIMENTAÇÃO E FERIADOS.</div>
                        <div className="flex items-center gap-1.5"><i className="ph ph-lock-key text-[12px] md:text-[13px]" style={{ color: 'var(--evento-cor-atual)' }}></i> ENTRADA INTRANSFERÍVEL • SEM ESTORNO DE PROMOÇÕES • VÁLIDO NA DATA DO EVENTO.</div>
                    </div>
                    </div>
                    </>
                )}
            </div>
        </div>

        {/* CLUBE DOS CUECAS CAROUSEL (SEXTA, SÁBADO E DOMINGO) */}
        <div className="w-full max-w-[1400px] mx-auto py-16 md:py-24 px-4 md:px-8 bg-black relative z-20" id="proximosEventos">
            <div className="text-center mb-10 md:mb-12 flex flex-col items-center">
                <h2 className="font-alfa text-4xl md:text-5xl text-[#d10a0a] uppercase tracking-[0.04em] leading-none">
                    CLUBE DOS CUECAS
                </h2>
                <p className="font-oswald text-xs md:text-sm uppercase tracking-[0.2em] text-gray-400 mt-3">
                    SEXTA, SÁBADO E DOMINGO NO CLUBE SOHO
                </p>
            </div>

            <div className="relative w-full">
                <div className="carousel-grid px-4 md:px-0 hide-scrollbar snap-x snap-mandatory pb-4 flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-5 overflow-x-auto w-full" id="carousel-container">
                    {/* Fetched via JS (4 boxes de Sexta, Sábado e Domingo). */}
                </div>
            </div>
        </div>

        {/* GRADE DE LINKS (ICONS) */}
        <div className="w-full max-w-[1400px] mx-auto text-center bg-black mb-16 md:mb-24 px-4 md:px-8 relative z-20">
            <div className={`grid gap-4 md:gap-5 w-full ${
              (config?.linksGridColsMobile === '2' ? 'grid-cols-2' : 
               config?.linksGridColsMobile === '3' ? 'grid-cols-3' : 
               config?.linksGridColsMobile === '4' ? 'grid-cols-4' : 'grid-cols-2')
            } ${
              (config?.linksGridColsDesktop === '3' ? 'md:grid-cols-3' : 
               config?.linksGridColsDesktop === '4' ? 'md:grid-cols-4' : 
               config?.linksGridColsDesktop === '5' ? 'md:grid-cols-5' : 
               config?.linksGridColsDesktop === '6' ? 'md:grid-cols-6' : 
               config?.linksGridColsDesktop === '8' ? 'md:grid-cols-8' : 'md:grid-cols-5')
            }`}>
               {gridLinks.map((item: any, i: number) => {
                   const titleLower = (item.title || '').toLowerCase();
                   const isLoja = titleLower === 'loja' || (item.link || '').toLowerCase() === '/loja';
                   const badgeText = isLoja ? '' : (item.badge || '');
                   const linkVal = String(item.link || '#').trim();
                   const isExternal = linkVal.startsWith('http://') || linkVal.startsWith('https://');
                   const isPlaceholder = !linkVal || linkVal === '#' || linkVal.startsWith('#');

                   return (
                       <a 
                           href={linkVal} 
                           key={i}
                           target={isExternal ? '_blank' : undefined}
                           rel={isExternal ? 'noopener noreferrer' : undefined}
                           onClick={isPlaceholder ? (e) => e.preventDefault() : undefined}
                           className="grid-link-box relative flex flex-col items-center justify-center gap-4 aspect-square transition-all duration-300 group p-4 w-full cursor-pointer"
                       >
                           {badgeText && (
                               <span className="grid-badge absolute top-2.5 right-2.5 bg-[#d10a0a] text-white font-oswald font-bold text-[9px] md:text-[10px] uppercase px-2 py-0.5 rounded-[6px] tracking-wider transition-colors">
                                   {badgeText}
                               </span>
                           )}
                           {renderIcon(item, "grid-icon text-[42px] md:text-[50px] transition-all duration-300 group-hover:scale-110")}
                           <span className="grid-title font-alfa text-[14px] md:text-[16px] uppercase tracking-widest leading-tight text-center transition-colors duration-300">{item.title}</span>
                        </a>
                   );
               })}
            </div>
        </div>

        {/* FUNCIONAMENTO */}
        <div className="w-full py-16 md:py-24 px-4 md:px-8 bg-black relative flex flex-col items-center border-t border-transparent z-20">
            <h2 className="font-alfa text-5xl md:text-6xl text-[#d10a0a] uppercase tracking-[0.04em] leading-none mb-4 text-center">{config?.operationTitle || 'FUNCIONAMENTO'}</h2>
            <p className="font-oswald text-xs md:text-sm uppercase tracking-[0.2em] text-gray-400 mb-1.5 text-center">
                ABERTO TODOS OS DIAS • SEGUNDA A DOMINGO A PARTIR DAS 15H
            </p>
            <p className="font-barlow text-xs md:text-sm text-gray-400/90 mb-10 md:mb-12 text-center max-w-2xl">
                Em feriados ou eventos especiais, os valores e horários podem mudar.
            </p>

            <div className="relative w-full max-w-[1440px] flex items-center justify-center">
                <button
                    type="button"
                    aria-label="Ver dias anteriores"
                    onClick={() => {
                        const el = document.getElementById('gradeScroll');
                        if (el) {
                            const card = el.querySelector('.dia-card') as HTMLElement | null;
                            const step = card ? card.offsetWidth + 16 : 280;
                            el.scrollBy({ left: -step, behavior: 'smooth' });
                        }
                    }}
                    className="absolute left-0 md:-left-2 z-30 w-10 h-10 md:w-11 md:h-11 rounded-full bg-black/85 border border-white/20 hover:border-[#EC222C] text-white hover:text-[#EC222C] flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.85)] backdrop-blur-md transition-all cursor-pointer"
                >
                    <i className="ph ph-caret-left text-xl"></i>
                </button>

                <div className="flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory hide-scrollbar w-full px-12 md:px-14 py-2 scroll-smooth" id="gradeScroll">
                    {opDaysEnriched.map((op: any, i: number) => {
                        const isWeekendClub = isClubeDosCuecasEvent(op.dayInt);
                        const isTodayCard = op.dayInt === new Date().getDay();
                        return (
                            <div
                                key={i}
                                className={`w-[76vw] sm:w-[44vw] md:w-[calc((100%-32px)/3)] lg:w-[calc((100%-64px)/5)] shrink-0 snap-start p-5 xl:p-6 text-center transition-all flex flex-col justify-between group dia-card relative overflow-hidden ${isTodayCard ? 'dia-hoje ring-1 ring-[#EC222C]/70 shadow-[0_0_28px_rgba(236,34,44,0.3)]' : ''}`}
                                data-dia={op.dayInt}
                            >
                                <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#EC222C] via-[#C81143] to-[#9E1644]" />
                                <div className="flex flex-col items-center h-full">
                                    <h3 className="font-alfa text-lg xl:text-xl tracking-[0.03em] bg-gradient-to-r from-[#EC222C] via-[#C81143] to-[#F69315] bg-clip-text text-transparent mb-1.5 whitespace-nowrap">
                                        {op.day}
                                    </h3>

                                    <div className="w-full mb-4 pb-3 border-b border-white/10">
                                        <div className="font-alfa text-base xl:text-lg text-white tracking-wide leading-none whitespace-nowrap">
                                            {op.openText}
                                        </div>
                                        <p className="font-barlow text-[11px] xl:text-xs text-gray-400 leading-snug mt-1.5">
                                            {op.dayInt === 5 || op.dayInt === 6
                                                ? 'Entrada permitida até as 23h'
                                                : op.dayInt === 3 || op.dayInt === 4
                                                ? 'Entrada permitida até as 22h'
                                                : 'Entrada permitida até as 21h'}
                                        </p>
                                    </div>

                                    <div className="w-full space-y-2">
                                        <div className="flex justify-between items-center gap-1.5 text-[11px] xl:text-xs font-oswald uppercase text-white">
                                            <span className="tracking-wider font-bold whitespace-nowrap">BALCÃO</span>
                                            <span className="font-alfa text-sm xl:text-base text-white whitespace-nowrap">{op.priceDoor}</span>
                                        </div>
                                        <div className="flex justify-between items-center gap-1.5 text-[11px] xl:text-xs font-oswald uppercase text-gray-400">
                                            <span className="inline-flex items-center gap-1 tracking-wider whitespace-nowrap">
                                                <span>ANTECIPADO</span>
                                                <span className="px-1.5 py-[1px] rounded-full bg-gradient-to-r from-[#EC222C] via-[#C81143] to-[#F69315] text-white text-[8px] font-bold uppercase tracking-wider leading-tight">Em breve</span>
                                            </span>
                                            <span className="font-alfa text-sm xl:text-base text-gray-300 whitespace-nowrap">{op.priceAdv}</span>
                                        </div>
                                    </div>

                                    {isWeekendClub && (
                                        <div className="mt-4 pt-3 border-t border-white/10 w-full flex justify-center">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 border border-[#C81143]/70 shadow-[0_0_12px_rgba(200,17,67,0.35)]">
                                                <img
                                                    src={BRAND_LOGOS.clubeDosCuecas}
                                                    alt="Clube dos Cuecas"
                                                    className="h-3.5 w-auto object-contain shrink-0"
                                                />
                                                <span className="font-oswald text-[9px] font-bold uppercase tracking-wider text-white whitespace-nowrap">
                                                    Clube dos Cuecas
                                                </span>
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <button
                    type="button"
                    aria-label="Ver próximos dias"
                    onClick={() => {
                        const el = document.getElementById('gradeScroll');
                        if (el) {
                            const card = el.querySelector('.dia-card') as HTMLElement | null;
                            const step = card ? card.offsetWidth + 16 : 280;
                            el.scrollBy({ left: step, behavior: 'smooth' });
                        }
                    }}
                    className="absolute right-0 md:-right-2 z-30 w-10 h-10 md:w-11 md:h-11 rounded-full bg-black/85 border border-white/20 hover:border-[#EC222C] text-white hover:text-[#EC222C] flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.85)] backdrop-blur-md transition-all cursor-pointer"
                >
                    <i className="ph ph-caret-right text-xl"></i>
                </button>
            </div>
        </div>

        {/* MASSAGEM BANNER -> /massagem */}
        <div className="w-full py-16 md:py-24 px-4 md:px-8 bg-black relative flex flex-col items-center border-t border-white/5 z-20" id="massagens">
            <div className="w-full max-w-[1400px] lg:pt-12">
                <div className="relative w-full group">
                    {/* Camada visual de fundo arredondada com degradê e foto do vestiário */}
                    <div
                        className="absolute inset-0 overflow-hidden rounded-2xl border border-[#EC222C]/60 shadow-[0_0_45px_rgba(200,17,67,0.35)] transition-all duration-300 group-hover:shadow-[0_0_60px_rgba(236,34,44,0.5)]"
                        style={{ background: 'linear-gradient(135deg, #49286E 0%, #9E1644 38%, #C81143 72%, #EC222C 100%)' }}
                    >
                        <img
                            src={IMAGES.spaces.vestiario}
                            alt="Vestiário e Espaço Bem-Estar Clube Soho"
                            className="absolute inset-0 w-full h-full object-cover object-center opacity-22 mix-blend-luminosity group-hover:scale-105 transition-transform duration-700"
                            loading="lazy"
                        />
                        <div
                            className="absolute inset-0 pointer-events-none"
                            style={{ background: 'linear-gradient(115deg, rgba(20,6,28,0.45) 0%, rgba(158,22,68,0.28) 45%, rgba(236,34,44,0.18) 100%)' }}
                        />
                        <div className="absolute -right-24 -top-24 w-80 h-80 rounded-full bg-[#F69315]/25 blur-3xl pointer-events-none" />
                        <div className="absolute -left-20 -bottom-24 w-80 h-80 rounded-full bg-[#49286E]/45 blur-3xl pointer-events-none" />
                    </div>

                    {/* Conteúdo em 3 colunas: Texto | Foto Pop-out Júnior Félix | Valor + Botão */}
                    <div className="relative z-10 px-8 sm:px-12 md:px-14 pt-8 pb-0 lg:py-0 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-4 min-h-[280px] md:min-h-[320px]">
                        <div className="lg:col-span-5 text-left lg:py-12">
                            <span className="inline-block font-oswald text-xs md:text-sm font-bold uppercase tracking-[0.25em] text-[#ffd6a5] mb-3 drop-shadow">
                                ATENDIMENTO PROFISSIONAL • CLUBE SOHO
                            </span>
                            <h2 className="font-alfa text-4xl sm:text-5xl md:text-6xl uppercase tracking-[0.03em] leading-[1.02] mb-4 text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]">
                                MASSAGEM
                            </h2>
                            <p className="font-barlow text-white/95 text-sm sm:text-base md:text-lg leading-relaxed max-w-xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
                                Aproveite o serviço de massagem no Clube Soho com <strong>Júnior Félix</strong>, massagista da casa. Massagem Relaxante, Desportiva, Esfoliante e Ventosaterapia com atendimento discreto e agendamento rápido pelo site.
                            </p>
                        </div>

                        {/* Massagista Júnior Félix maior, cropado na altura dos braços, alinhado à base e saltando no topo */}
                        <div className="lg:col-span-3 relative flex flex-col items-center justify-start self-end order-3 lg:order-2 h-[310px] sm:h-[350px] lg:h-[395px] lg:-mt-16 overflow-hidden">
                            <img
                                src="https://static.wixstatic.com/media/02c8e0_6bdf18d6672146a98e8437fd92a71f92~mv2.png"
                                alt="Júnior Félix — Massoterapeuta Clube Soho"
                                className="h-[415px] sm:h-[470px] lg:h-[530px] w-auto max-w-none object-contain object-top drop-shadow-[0_14px_28px_rgba(0,0,0,0.65)] pointer-events-none select-none transition-transform duration-500 group-hover:scale-[1.03]"
                                loading="lazy"
                            />
                            <a
                                href="https://www.instagram.com/juniorfelixmassoterapeuta"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white/90 hover:text-[#ffd6a5] hover:bg-black/75 hover:border-[#ffd6a5]/50 transition-all font-oswald text-[10px] sm:text-[11px] tracking-wider whitespace-nowrap shadow-md"
                            >
                                <i className="ph ph-instagram-logo text-xs"></i>
                                <span>@juniorfelixmassoterapeuta</span>
                            </a>
                        </div>

                        <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-5 lg:py-12 order-2 lg:order-3">
                            <div className="flex flex-col items-start lg:items-end text-left lg:text-right">
                                <span className="font-oswald text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-[#ffd6a5] drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
                                    SEGUNDA A QUINTA • A PARTIR DAS 15H
                                </span>
                                <div className="flex items-baseline gap-2.5 mt-1.5">
                                    <span className="font-oswald text-xs sm:text-sm uppercase tracking-[0.2em] text-white/85 drop-shadow">
                                        A PARTIR DE
                                    </span>
                                    <span className="font-alfa text-4xl sm:text-5xl text-white tracking-wide leading-none drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
                                        R$ 120
                                    </span>
                                </div>
                                <div className="w-20 h-[1px] bg-white/35 mt-4" />
                            </div>

                            <Link
                                to="/massagem"
                                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full font-oswald text-sm md:text-base font-bold uppercase tracking-widest text-[#9E1644] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.35)] hover:scale-[1.03] transition-transform"
                            >
                                <span>AGENDAR MASSAGEM</span>
                                <i className="ph ph-arrow-right text-lg"></i>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* DEPOIMENTOS */}
        <div className="w-full py-16 md:py-24 px-4 md:px-8 bg-black relative flex flex-col items-center border-t border-transparent z-20" id="depoimentosClientes">
            <div className="text-center mb-10 md:mb-12 px-4 max-w-3xl">
                <h2 className="font-alfa text-5xl md:text-6xl text-[#d10a0a] uppercase tracking-[0.04em] leading-none text-center">
                    {resolvedTestimonialsTitle}
                </h2>
            </div>

            <div className="relative group w-full max-w-[1400px] flex justify-center">
                <div
                    className={`grid grid-cols-1 md:grid-cols-2 ${testimonials.length === 4 || testimonials.length >= 8 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'} gap-4 md:gap-5 w-full px-4 md:px-0`}
                    id="depoimentosScroll"
                >
                    {testimonials.map((dep: any, i: number) => {
                        const starCount = Math.min(5, Math.max(1, Number(dep.stars) || 5));
                        const initial = (dep.name || 'C').trim().charAt(0).toUpperCase();
                        return (
                            <div key={dep.id || i} className="neon-box flex flex-col justify-between p-6 md:p-7 text-left transition-all relative h-full">
                                <div>
                                    <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-white/10">
                                        <div className="flex items-center gap-1" aria-label={`${starCount} de 5 estrelas`}>
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <i
                                                    key={s}
                                                    className={`ph-fill ph-star text-sm ${s <= starCount ? 'text-[#f59e0b]' : 'text-white/15'}`}
                                                ></i>
                                            ))}
                                        </div>
                                        <span className="font-oswald text-[10px] uppercase tracking-widest text-[#e6b8c7] flex items-center gap-1.5">
                                            <i className="ph-fill ph-seal-check text-[#EC222C] text-sm"></i>
                                            {dep.source || 'Google'}
                                        </span>
                                    </div>

                                    <p className="font-barlow text-gray-200 text-sm md:text-[15px] leading-relaxed mb-6">
                                        “{dep.text}”
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 pt-4 border-t border-white/10 mt-auto">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#EC222C]/40 via-[#C81143]/40 to-[#49286E]/60 border border-[#C81143]/60 flex items-center justify-center font-oswald font-bold text-white text-sm shrink-0">
                                        {initial}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="font-oswald font-bold text-white text-sm uppercase tracking-wider truncate">
                                            {dep.name}
                                        </div>
                                        <div className="font-barlow text-xs text-gray-400 truncate">
                                            {dep.role || 'Cliente Verificado'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="mt-10 md:mt-12">
                <a
                    href={LINKS.googleReviews}
                    target="_blank"
                    rel="noreferrer"
                    className="neon-btn-outline inline-flex items-center justify-center gap-2.5 px-7 py-3.5 font-oswald text-xs md:text-sm font-bold uppercase tracking-widest text-white"
                >
                    <i className="ph-fill ph-star text-[#f59e0b] text-base"></i>
                    <span>Deixe sua avaliação</span>
                    <i className="ph ph-arrow-up-right text-base"></i>
                </a>
            </div>
        </div>

        {/* NA MÍDIA (ESTÁTICO EM 2 LINHAS IGUAL À SEÇÃO DEPOIMENTOS) */}
        <div className="w-full py-16 md:py-24 px-4 md:px-8 bg-black relative flex flex-col items-center mb-10 z-20" id="noticiasSecrect">
            <div className="text-center mb-10 md:mb-12 px-4 max-w-3xl">
                <h2 className="font-alfa text-5xl md:text-6xl text-[#d10a0a] uppercase tracking-[0.04em] leading-none text-center">
                    {config?.mediaTitle || 'NA MÍDIA'}
                </h2>
            </div>

            <div className="relative group w-full max-w-[1400px] flex justify-center">
                {(() => {
                    const activeConfigMedia = (config?.mediaLinks && Array.isArray(config.mediaLinks))
                        ? config.mediaLinks.filter((m: any) => m.status !== 'Inativo')
                        : [];

                    const rawList = (clippingDocs.length > 0 && !isLegacyRgClippingList(clippingDocs))
                        ? clippingDocs
                        : (activeConfigMedia.length > 0 && !isLegacyRgClippingList(activeConfigMedia))
                            ? activeConfigMedia
                            : DEFAULT_CLIPPING_ITEMS;
                    
                    const mediaItems = rawList.slice(0, 6).map((m: any) => {
                        let portalName = (m.portal || m.source || 'Guia Gay Brasília').trim();
                        if (portalName.toLowerCase().includes('guia gay') && !portalName.toLowerCase().includes('brasília') && !portalName.toLowerCase().includes('brasilia')) {
                            portalName = 'Guia Gay Brasília';
                        }

                        return {
                            title: m.title,
                            url: m.url || m.link,
                            portal: portalName,
                            img: m.img || m.imageUrl || IMAGES.banner,
                            excerpt: m.desc || m.excerpt || '',
                            stars: Math.min(5, Math.max(1, Number(m.stars) || 5))
                        };
                    });

                    if (mediaItems.length === 0) {
                        return <p className="text-gray-500 font-barlow text-center w-full my-10">Nenhuma matéria publicada ainda.</p>;
                    }

                    return (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-5 w-full px-4 md:px-0">
                            {mediaItems.map((m: any, i: number) => (
                                <a 
                                    key={i} 
                                    href={m.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="neon-box relative w-full h-[220px] md:h-[240px] flex flex-col justify-between transition-all duration-300 overflow-hidden group/card"
                                >
                                    <div className="absolute inset-0 w-full h-full bg-[#02040a] overflow-hidden pointer-events-none">
                                        <img 
                                          src={m.img} 
                                          onError={(e: any) => {
                                            e.target.src = IMAGES.banner;
                                          }}
                                          className="w-full h-full object-cover opacity-40 group-hover/card:opacity-60 group-hover/card:scale-105 transition-all duration-700" 
                                          alt={m.title} 
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-[#02040a]/85 to-black/60"></div>
                                        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/45"></div>
                                    </div>

                                    <div className="relative z-10 p-5 md:p-6 flex flex-col justify-between h-full">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="inline-flex items-center gap-1.5 font-oswald text-[11px] md:text-[12px] font-black tracking-widest px-3 py-1.5 uppercase bg-[#d10a0a] text-white rounded-[6px]">
                                                <i className="ph ph-newspaper-clipping text-sm"></i>
                                                <span>{m.portal}</span>
                                            </div>
                                            <i className="ph ph-arrow-up-right text-gray-300 group-hover/card:text-[#c40909] text-lg transition-colors"></i>
                                        </div>

                                        <div className="my-auto pt-2">
                                            <h3 className="font-oswald font-bold text-[1.05rem] md:text-[1.2rem] text-white uppercase tracking-wide leading-snug line-clamp-2 group-hover/card:text-[#c40909] transition-colors duration-300">
                                                &ldquo;{m.title}&rdquo;
                                            </h3>
                                            {m.excerpt && (
                                              <p className="font-barlow italic text-gray-300 text-[12px] md:text-[13px] line-clamp-2 leading-relaxed mt-1.5 opacity-90">
                                                &ldquo;{m.excerpt}&rdquo;
                                              </p>
                                            )}
                                        </div>

                                        <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-oswald uppercase tracking-wider text-gray-400">
                                            <div className="flex items-center gap-1" title={`${m.stars} estrelas`}>
                                                {[1, 2, 3, 4, 5].map((starIdx) => (
                                                    <i 
                                                      key={starIdx} 
                                                      className={`ph-fill ph-star text-xs ${starIdx <= m.stars ? 'text-amber-400' : 'text-gray-600'}`}
                                                    ></i>
                                                ))}
                                            </div>
                                            <span className="text-[#c40909] font-bold flex items-center gap-1">
                                              Ver Matéria <i className="ph ph-caret-right"></i>
                                            </span>
                                        </div>
                                    </div>
                                </a>
                            ))}
                        </div>
                    );
                })()}
            </div>
        </div>

        <div className="w-full max-w-7xl mx-auto px-4 md:px-8">
            <PromoBannerRenderer page="inicio" position="bottom" />
        </div>

    </div>
  );
}
