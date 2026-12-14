import React, { useState, useEffect } from 'react';
import { BeerBottle, Brandy, Drop, Lightning, Martini, Wine, Bell, ListDashes, Fire, Sparkle } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { DEFAULT_MENU_DATA } from '../data/defaultMenu';
import { OFFICIAL_MASSAGES } from '../data/officialSchedule';
import { PromoBannerRenderer } from '../components/PromoBannerRenderer';
import { SEO } from '../components/seo/SEO';

export function Cardapio() {
  const [menuCategories, setMenuCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const snap = await getDocs(collection(db, 'pdv_produtos'));
        let allProds = snap.docs.map(d => ({ id: d.id, ...d.data() } as any));
        
        // Filter out those not meant to be in cardapio
        // Only keep items matching the allowed categories or having the group /cardápio
        const allowedCats = [
          'Drinks Clássicos',
          'Drinks Sofisticados',
          'Drinks Autorais',
          'Aperitivos',
          'Bebidas',
          'Cervejas & Outros',
          'Doses',
          'Gins',
          'Licores',
          'Whiskys',
          'Snacks',
          'Massagens',
          'Massagem',
        ];
        
        let menuProds = allProds.filter(p => {
           if (p.hideFromSite || p.ativo === false || p.oculto === true || p.status === 'inativo' || p.showOnSite === false) return false;
           
           if (allowedCats.includes(p.categoria)) return true;
           if (p.grupo?.includes('/cardápio') && !p.grupo?.includes('/combos') && !p.grupo?.includes('/toys') && p.categoria !== 'Toys' && p.categoria !== 'Loja' && p.categoria !== 'Combos') return true;
           return false;
        });

        // Group them
        const grouped: Record<string, any[]> = {};
        const findMassageImage = (name: string) => {
           const low = String(name || '').toLowerCase();
           if (low.includes('esfoliante')) return OFFICIAL_MASSAGES.find((m) => m.id === 'massagem-esfoliante-40')?.image;
           if (low.includes('desportiva')) return OFFICIAL_MASSAGES.find((m) => m.id === 'massagem-desportiva-30')?.image;
           if (low.includes('relaxante') && low.includes('ventosa')) return OFFICIAL_MASSAGES.find((m) => m.id === 'massagem-relaxante-ventosas-40')?.image;
           if (low.includes('ventosa')) return OFFICIAL_MASSAGES.find((m) => m.id === 'massagem-ventosas-2-grupos')?.image;
           if (low.includes('relaxante')) return OFFICIAL_MASSAGES.find((m) => m.id === 'massagem-relaxante-30')?.image;
           return '';
        };

        menuProds.forEach(p => {
           const cName = p.categoria || 'Outros';
           if (!grouped[cName]) grouped[cName] = [];
           const isMassage = cName.toLowerCase().includes('massag');
           const priceVal = isMassage ? Math.max(120, Number(p.venda || 120)) : Number(p.venda || 0);
           const baseDesc = String(p.descricao || '').trim();
           const finalDesc = isMassage && !baseDesc.toLowerCase().includes('massoterapeuta')
             ? (baseDesc ? `${baseDesc} • Consulte o massoterapeuta.` : 'Consulte o massoterapeuta.')
             : baseDesc;
           grouped[cName].push({
               name: p.nome,
               price: isMassage
                 ? `A partir de R$ ${priceVal.toFixed(2).replace('.', ',')}`
                 : `R$ ${priceVal.toFixed(2).replace('.', ',')}`,
               desc: finalDesc,
               image: p.imagem || p.image || (isMassage ? findMassageImage(p.nome) : '')
           });
        });

        // Garante exibição da tabela oficial de massagens mesmo se não estiver cadastrada separadamente
        if (!grouped['Massagens'] && !grouped['Massagem']) {
          grouped['Massagens'] = OFFICIAL_MASSAGES.map((m) => ({
            name: m.name,
            price: `A partir de R$ ${Math.max(120, m.price).toFixed(2).replace('.', ',')}`,
            desc: `${m.description} • Consulte o massoterapeuta.`,
            image: m.image,
          }));
        }

        const formattedCategories = Object.keys(grouped).map(k => ({
           id: k.toLowerCase().replace(/\s+/g, '-'),
           title: k,
           icon: getIconForCat(k),
           items: grouped[k]
        }));
        
        if (formattedCategories.length > 0) {
            // Sort by predefined order
            const orderMap: Record<string, number> = {
               'Drinks Clássicos': 1,
               'Drinks Sofisticados': 2,
               'Drinks Autorais': 3,
               'Aperitivos': 4,
               'Bebidas': 5,
               'Cervejas & Outros': 6,
               'Doses': 7,
               'Gins': 8,
               'Licores': 9,
               'Whiskys': 10,
               'Snacks': 11,
               'Massagens': 12,
               'Massagem': 12,
            };
            formattedCategories.sort((a, b) => (orderMap[a.title] || 99) - (orderMap[b.title] || 99));
            setMenuCategories(formattedCategories);
        } else {
           setMenuCategories(DEFAULT_MENU_DATA);
        }
      } catch (error) {
        console.error("Error fetching menu:", error);
        setMenuCategories(DEFAULT_MENU_DATA);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  
  const getIconForCat = (catStr: string) => {
     const c = catStr.toLowerCase();
     if (c.includes('cerveja')) return 'BeerBottle';
     if (c.includes('autorais') || c.includes('licor') || c.includes('vinho')) return 'Wine';
     if (c.includes('drink') || c.includes('coquet')) return 'Martini';
     if (c.includes('aperitiv') || c.includes('snack')) return 'Fire';
     if (c.includes('bebida') || c.includes('água') || c.includes('agua') || c.includes('suco') || c.includes('refri')) return 'Drop';
     if (c.includes('energético') || c.includes('energetico')) return 'Lightning';
     if (c.includes('dose') || c.includes('gin') || c.includes('whisky') || c.includes('shot')) return 'Brandy';
     if (c.includes('massag')) return 'Sparkle';
     if (c.includes('servi')) return 'Bell';
     return 'Bell';
  };

  const ICONS_MAP: Record<string, React.ElementType> = {
    BeerBottle: BeerBottle,
    Wine: Wine,
    Lightning: Lightning,
    Drop: Drop,
    Fire: Fire,
    Martini: Martini,
    Brandy: Brandy,
    Bell: Bell,
    ListDashes: ListDashes,
    Sparkle: Sparkle
  };

  const renderPrice = (p: string | number) => {
    if (!p) return "";
    const str = String(p).trim();
    return str.startsWith('R$') ? str : `R$ ${str}`;
  };

  return (
    <div className="w-full flex-grow flex flex-col items-center">
      <SEO 
         title="Cardápio & Massagens | Clube Soho" 
         description="Conheça o cardápio completo de cervejas, drinks, doses, bebidas e a tabela oficial de massagens do Clube Soho em Brasília." 
      />

      <header className="mb-6 md:mb-10 mt-16 md:mt-20 flex flex-col items-center text-center px-4 w-full pt-6">
        <h1 className="font-alfa bg-gradient-to-r from-[#EC222C] via-[#C81143] to-[#F69315] bg-clip-text text-transparent uppercase text-3xl md:text-5xl lg:text-[56px] tracking-wide text-glow leading-tight mb-3">
          Cardápio & Massagens
        </h1>
        <p className="font-oswald text-gray-400 text-xs md:text-sm uppercase tracking-[0.2em]">
          CERVEJAS, DRINKS, DOSES, BEBIDAS E TABELA DE MASSAGENS • CLUBE SOHO
        </p>
      </header>

      <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 pb-16 flex flex-col items-center">
         <PromoBannerRenderer page="cardapio" position="top" />
            
         {loading ? (
          <div className="w-full text-center py-24 text-[#EC222C] font-oswald uppercase tracking-widest text-lg animate-pulse flex items-center justify-center gap-3">
             <div className="w-5 h-5 border-2 border-[#EC222C] border-t-transparent rounded-full animate-spin"></div>
             Carregando cardápio...
          </div>
        ) : (
          <div className="columns-1 md:columns-2 gap-8 md:gap-12 w-full max-w-7xl mt-4 md:mt-8">
            {menuCategories.map((cat, idx) => {
              const IconComponent = ICONS_MAP[cat.icon] || Martini;
              return (
                <div key={idx} className="w-full break-inside-avoid mb-8 md:mb-10">
                  <div className="flex justify-start items-center gap-3 mb-4 border-b border-white/10 pb-3">
                     <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#EC222C]/20 via-[#C81143]/20 to-[#49286E]/30 border border-[#C81143]/45 flex items-center justify-center shrink-0">
                       <IconComponent size={24} weight="duotone" className="text-[#EC222C]" />
                     </div>
                     <h2 className="font-oswald md:font-alfa font-bold text-xl md:text-2xl text-white uppercase tracking-wider">{cat.title}</h2>
                  </div>
                  <div className="flex flex-col gap-2 bg-[#0c070b] border border-white/10 rounded-2xl overflow-hidden p-2">
                    {cat.items && cat.items.map((item: any, itemIdx: number) => (
                      <div key={itemIdx} className="group flex items-start gap-3.5 p-3.5 md:p-4 rounded-xl hover:bg-white/5 transition-all duration-200">
                        {item.image && (
                          <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border border-[#C81143]/40 bg-black shrink-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0 flex flex-col">
                          <div className="w-full flex justify-between items-baseline gap-3">
                            <h3 className="font-oswald text-base md:text-lg text-white uppercase tracking-wide group-hover:text-[#EC222C] transition-colors font-bold">
                              {item.name}
                            </h3>
                            <div className="flex-grow border-b border-dashed border-white/15 relative -top-1 opacity-40"></div>
                            <span className="font-oswald text-base md:text-lg text-[#EC222C] font-bold whitespace-nowrap">
                              {renderPrice(item.price)}
                            </span>
                          </div>
                          {item.desc && (
                            <p className="font-barlow text-gray-300 text-sm md:text-base mt-1.5 leading-relaxed">
                              {item.desc}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <PromoBannerRenderer page="cardapio" position="bottom" />
      </div>
    </div>
  );
}

export const Menu = Cardapio;
