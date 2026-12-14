import React from 'react';
import {
  SquaresFour,
  BeerBottle,
  Brandy,
  Martini,
  Wine,
  Fire,
  Flask,
  Cookie,
  Link as LinkIcon,
  Heart,
  TShirt,
  Drop,
  ForkKnife,
  Sparkle,
  Cheers,
  HandHeart,
  Coffee,
  Lightning,
  Storefront,
  Tag,
} from '@phosphor-icons/react';
import { CupSoda } from 'lucide-react';

export const PDV_CANONICAL_CATEGORY_ORDER: string[] = [
  'Cervejas & Outros',
  'Bebidas',
  'Doses',
  'Drinks Clássicos',
  'Drinks Sofisticados',
  'Drinks Autorais',
  'Licores',
  'Snacks',
  'Fetiche & Acessórios',
  'Sex Shop & Toys',
  'Underwear & Moda',
  'Cosméticos & Géis',
  'Aperitivos',
  'Gins',
  'Whiskys',
  'Massagens',
];

function normCat(catName: string): string {
  return String(catName || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function getPDVCategoryOrderIndex(catName: string): number {
  const n = normCat(catName);
  if (n === 'todos') return 0;
  if (n.includes('cerveja')) return 1;
  if (n === 'bebidas' || n === 'bebida' || n.includes('refri') || n.includes('suco') || n.includes('agua') || n.includes('energ')) return 2;
  if (n === 'doses' || n === 'dose') return 3;
  if (n.includes('classic') || (n.includes('drink') && n.includes('class'))) return 4;
  if (n.includes('sofistic')) return 5;
  if (n.includes('autora') || n === 'drinks' || n === 'coqueteis' || n === 'coquetel') return 6;
  if (n.includes('licor')) return 7;
  if (n.includes('snack')) return 8;
  if (n.includes('fetiche') || n.includes('acessorio')) return 9;
  if (n.includes('sex shop') || n.includes('sexy shop') || n.includes('toy')) return 10;
  if (n.includes('underwear') || n.includes('moda') || n.includes('camiseta')) return 11;
  if (n.includes('cosmetico') || n.includes('geis')) return 12;
  if (n.includes('aperitiv')) return 13;
  if (n.includes('gin')) return 14;
  if (n.includes('whisky') || n.includes('whiskey')) return 15;
  if (n.includes('massag')) return 16;
  if (n.includes('combo')) return 17;
  if (n.includes('servi')) return 18;
  if (n.includes('loja')) return 19;
  return 99;
}

export function sortPDVCategories(categories: string[]): string[] {
  const uniqueMap = new Map<string, string>();
  for (const raw of categories) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) continue;
    const key = normCat(trimmed);
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, trimmed);
    }
  }
  return Array.from(uniqueMap.values()).sort((a, b) => {
    const idxA = getPDVCategoryOrderIndex(a);
    const idxB = getPDVCategoryOrderIndex(b);
    if (idxA !== idxB) return idxA - idxB;
    return a.localeCompare(b, 'pt-BR', { sensitivity: 'base' });
  });
}

export function getPDVCategoryIcon(catName: string): React.ElementType {
  const n = normCat(catName);
  if (n === 'todos') return SquaresFour;
  if (n.includes('cerveja')) return BeerBottle;
  if (n === 'bebidas' || n === 'bebida' || n.includes('refri')) return CupSoda;
  if (n.includes('agua') || n.includes('suco')) return Drop;
  if (n.includes('energ')) return Lightning;
  if (n === 'doses' || n === 'dose' || n.includes('cachaca') || n.includes('shot')) return Brandy;
  if (n.includes('classic') || n.includes('coquet')) return Martini;
  if (n.includes('sofistic')) return Wine;
  if (n.includes('autora')) return Fire;
  if (n.includes('drink')) return Martini;
  if (n.includes('licor')) return Flask;
  if (n.includes('snack')) return Cookie;
  if (n.includes('fetiche') || n.includes('acessorio')) return LinkIcon;
  if (n.includes('sex shop') || n.includes('sexy shop') || n.includes('toy')) return Heart;
  if (n.includes('underwear') || n.includes('moda') || n.includes('camiseta')) return TShirt;
  if (n.includes('cosmetico') || n.includes('geis')) return Drop;
  if (n.includes('aperitiv')) return ForkKnife;
  if (n.includes('gin')) return Sparkle;
  if (n.includes('whisky') || n.includes('whiskey')) return Cheers;
  if (n.includes('massag')) return HandHeart;
  if (n.includes('combo')) return Cheers;
  if (n.includes('servi')) return Coffee;
  if (n.includes('loja')) return Storefront;
  return Tag;
}

export function getPDVCategoryShortLabel(catName: string): string {
  const n = normCat(catName);
  if (n === 'todos') return 'Todos';
  if (n.includes('cerveja')) return 'Cervejas';
  if (n === 'bebidas' || n === 'bebida') return 'Bebidas';
  if (n === 'doses' || n === 'dose') return 'Doses';
  if (n.includes('classic')) return 'D. Clássicos';
  if (n.includes('sofistic')) return 'D. Sofist.';
  if (n.includes('autora')) return 'D. Autorais';
  if (n.includes('licor')) return 'Licores';
  if (n.includes('snack')) return 'Snacks';
  if (n.includes('fetiche')) return 'Fetiche';
  if (n.includes('sex shop') || n.includes('sexy shop') || n.includes('toy')) return 'Sex Shop';
  if (n.includes('underwear')) return 'Underwear';
  if (n.includes('cosmetico') || n.includes('geis')) return 'Cosméticos';
  if (n.includes('aperitiv')) return 'Aperitivos';
  if (n.includes('gin')) return 'Gins';
  if (n.includes('whisky') || n.includes('whiskey')) return 'Whiskys';
  if (n.includes('massag')) return 'Massagens';
  return catName;
}
