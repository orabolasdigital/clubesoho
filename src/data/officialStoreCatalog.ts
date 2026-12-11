import { collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export interface StoreExampleProduct {
  id: string;
  codigo: string;
  nome: string;
  descricao: string;
  categoria: string;
  grupo: string;
  embalagem: string;
  especificacao: string;
  variacoes: string;
  tipo_produto: string;
  custo: number;
  venda: number;
  estoqueAtual: number;
  estoqueMinimo: number;
  estoqueMaximo: number;
  tributacao: string;
  ativo: boolean;
  status: string;
  imagem: string;
  image: string;
  images: string[];
  hideFromPDV: boolean;
  showOnSite: boolean;
  isExampleSeed?: boolean;
}

export const STORE_EXAMPLE_PRODUCTS: StoreExampleProduct[] = [
  {
    id: 'soho_loja_jock_azul',
    codigo: '9101',
    nome: 'Jockstrap Neon Azul Soho',
    descricao:
      'Jockstrap masculino em tecido respirável azul vibrante com elástico anatômico reforçado. Conforto, sustentação e sensualidade para curtir o Clube dos Cuecas e as festas do Soho.',
    categoria: 'Jockstraps',
    grupo: '/loja',
    embalagem: 'Microfibra Elástica Azul',
    especificacao: 'Microfibra Elástica Azul',
    variacoes: 'P, M, G, GG',
    tipo_produto: 'Underwear',
    custo: 42,
    venda: 89.9,
    estoqueAtual: 0,
    estoqueMinimo: 4,
    estoqueMaximo: 40,
    tributacao: 'Isento',
    ativo: true,
    status: 'ativo',
    imagem: 'https://static.wixstatic.com/media/02c8e0_1139bba132de4c408465a3ce41c883cc~mv2.jpg',
    image: 'https://static.wixstatic.com/media/02c8e0_1139bba132de4c408465a3ce41c883cc~mv2.jpg',
    images: [
      'https://static.wixstatic.com/media/02c8e0_1139bba132de4c408465a3ce41c883cc~mv2.jpg',
      'https://static.wixstatic.com/media/02c8e0_5e660b2ff23c4a52a796dc1c46575327~mv2.jpg',
    ],
    hideFromPDV: false,
    showOnSite: true,
  },
  {
    id: 'soho_loja_cueca_renda',
    codigo: '9102',
    nome: 'Cueca Renda Sensual Soho',
    descricao:
      'Cueca masculina em renda vazada macia com transparência na medida certa e modelagem anatômica que valoriza o corpo com muito estilo e ousadia.',
    categoria: 'Cuecas',
    grupo: '/loja',
    embalagem: 'Renda Anatômica Premium',
    especificacao: 'Renda Anatômica Premium',
    variacoes: 'P, M, G, GG',
    tipo_produto: 'Underwear',
    custo: 38,
    venda: 79.9,
    estoqueAtual: 0,
    estoqueMinimo: 4,
    estoqueMaximo: 35,
    tributacao: 'Isento',
    ativo: true,
    status: 'ativo',
    imagem: 'https://static.wixstatic.com/media/02c8e0_c9b8c693dec4409db69f2d6cb0f07784~mv2.jpg',
    image: 'https://static.wixstatic.com/media/02c8e0_c9b8c693dec4409db69f2d6cb0f07784~mv2.jpg',
    images: [
      'https://static.wixstatic.com/media/02c8e0_c9b8c693dec4409db69f2d6cb0f07784~mv2.jpg',
      'https://static.wixstatic.com/media/02c8e0_9d9282cdcd834b5183f690596a15e78a~mv2.jpg',
    ],
    hideFromPDV: false,
    showOnSite: true,
  },
  {
    id: 'soho_loja_cueca_vermelha',
    codigo: '9103',
    nome: 'Cueca Soho Red Fire',
    descricao:
      'Cueca slip vermelha de corte esportivo e cós macio de alta elasticidade. Peça marcante inspirada na identidade neon do Clube Soho para se destacar na pista.',
    categoria: 'Cuecas',
    grupo: '/loja',
    embalagem: 'Algodão com Elastano Vermelho',
    especificacao: 'Algodão com Elastano Vermelho',
    variacoes: 'P, M, G, GG',
    tipo_produto: 'Underwear',
    custo: 34,
    venda: 69.9,
    estoqueAtual: 0,
    estoqueMinimo: 5,
    estoqueMaximo: 45,
    tributacao: 'Isento',
    ativo: true,
    status: 'ativo',
    imagem: 'https://static.wixstatic.com/media/02c8e0_557d5c23f9c54d519b3e43556a647a02~mv2.jpg',
    image: 'https://static.wixstatic.com/media/02c8e0_557d5c23f9c54d519b3e43556a647a02~mv2.jpg',
    images: [
      'https://static.wixstatic.com/media/02c8e0_557d5c23f9c54d519b3e43556a647a02~mv2.jpg',
      'https://static.wixstatic.com/media/02c8e0_0851872d6f8040b5b2b11ca8724b4bce~mv2.jpg',
    ],
    hideFromPDV: false,
    showOnSite: true,
  },
  {
    id: 'soho_loja_jock_slip_vermelha',
    codigo: '9104',
    nome: 'Jock Slip Vermelha Club',
    descricao:
      'Modelo híbrido jock slip vermelho com frente confortável e tiras traseiras que realçam a silhueta. Ideal para noites quentes, sauna e festas temáticas.',
    categoria: 'Jockstraps',
    grupo: '/loja',
    embalagem: 'Jock Slip Elastano Vermelho',
    especificacao: 'Jock Slip Elastano Vermelho',
    variacoes: 'P, M, G, GG',
    tipo_produto: 'Underwear',
    custo: 40,
    venda: 84.9,
    estoqueAtual: 0,
    estoqueMinimo: 4,
    estoqueMaximo: 40,
    tributacao: 'Isento',
    ativo: true,
    status: 'ativo',
    imagem: 'https://static.wixstatic.com/media/02c8e0_fa5fe3bb88824a2e8f2e69a2f93452f4~mv2.jpg',
    image: 'https://static.wixstatic.com/media/02c8e0_fa5fe3bb88824a2e8f2e69a2f93452f4~mv2.jpg',
    images: [
      'https://static.wixstatic.com/media/02c8e0_fa5fe3bb88824a2e8f2e69a2f93452f4~mv2.jpg',
      'https://static.wixstatic.com/media/02c8e0_2f249b6aa8664f898db7b51d63b03ded~mv2.jpg',
    ],
    hideFromPDV: false,
    showOnSite: true,
  },
  {
    id: 'soho_loja_jock_slip_marinho',
    codigo: '9105',
    nome: 'Jock Slip Marinho Soho',
    descricao:
      'Jock slip azul marinho com acabamento esportivo, toque suave e ajuste firme ao corpo. Perfeito para unir conforto e visual sedutor no Clube Soho.',
    categoria: 'Jockstraps',
    grupo: '/loja',
    embalagem: 'Jock Slip Azul Marinho',
    especificacao: 'Jock Slip Azul Marinho',
    variacoes: 'P, M, G, GG',
    tipo_produto: 'Underwear',
    custo: 40,
    venda: 84.9,
    estoqueAtual: 0,
    estoqueMinimo: 4,
    estoqueMaximo: 40,
    tributacao: 'Isento',
    ativo: true,
    status: 'ativo',
    imagem: 'https://static.wixstatic.com/media/02c8e0_2828bae58c344241b3aadf83ccb96785~mv2.jpg',
    image: 'https://static.wixstatic.com/media/02c8e0_2828bae58c344241b3aadf83ccb96785~mv2.jpg',
    images: [
      'https://static.wixstatic.com/media/02c8e0_2828bae58c344241b3aadf83ccb96785~mv2.jpg',
      'https://static.wixstatic.com/media/02c8e0_aefeaca79f3941918fc80ddf84f2f34b~mv2.jpg',
    ],
    hideFromPDV: false,
    showOnSite: true,
  },
  {
    id: 'soho_loja_harness_elastico',
    codigo: '9106',
    nome: 'Harness Elástico Club Soho',
    descricao:
      'Harness masculino confeccionado em faixas elásticas largas de alta resistência com ajuste anatômico no tórax e ombros. Acessório fetichista perfeito para baladas e festas de cueca.',
    categoria: 'Acessórios & Fetiche',
    grupo: '/loja',
    embalagem: 'Elástico Reforçado Ajustável',
    especificacao: 'Elástico Reforçado Ajustável',
    variacoes: 'Único Ajustável',
    tipo_produto: 'Acessório',
    custo: 62,
    venda: 129.9,
    estoqueAtual: 0,
    estoqueMinimo: 3,
    estoqueMaximo: 30,
    tributacao: 'Isento',
    ativo: true,
    status: 'ativo',
    imagem: 'https://static.wixstatic.com/media/02c8e0_fa579b46abf44a31840aa0de8dbed025~mv2.jpg',
    image: 'https://static.wixstatic.com/media/02c8e0_fa579b46abf44a31840aa0de8dbed025~mv2.jpg',
    images: [
      'https://static.wixstatic.com/media/02c8e0_fa579b46abf44a31840aa0de8dbed025~mv2.jpg',
      'https://static.wixstatic.com/media/02c8e0_297a3d16b9a64f0aaa379dcb79f9c9e1~mv2.jpg',
    ],
    hideFromPDV: false,
    showOnSite: true,
  },
];

export function belongsToStoreGroup(p: any): boolean {
  if (!p || !p.nome || p.deletedPlaceholder) return false;
  const groups = String(p.grupo || '')
    .split(',')
    .map((g) => g.trim().toLowerCase());
  const catLower = String(p.categoria || '').trim().toLowerCase();
  return groups.includes('/loja') || catLower === 'loja';
}

export function isStoreProductRecord(p: any): boolean {
  if (!belongsToStoreGroup(p)) return false;
  if (p.ativo === false || p.oculto === true || p.status === 'inativo' || p.showOnSite === false) {
    return false;
  }
  return true;
}

async function isCurrentUserAdmin(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  if (user.email === 'ocristianogarcia@gmail.com') return true;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export async function seedStoreExampleProductsIfNeeded(): Promise<boolean> {
  try {
    const adminOk = await isCurrentUserAdmin();
    if (!adminOk) return false;

    const [cfgSnap, pdvSnap, lojaSnap] = await Promise.all([
      getDoc(doc(db, 'system_settings', 'store-config')),
      getDocs(collection(db, 'pdv_produtos')),
      getDocs(collection(db, 'loja')),
    ]);

    const cfgData = cfgSnap.exists() ? cfgSnap.data() : {};
    if (cfgData?.examplesSeeded === true) {
      return false;
    }

    const hasPdvStoreItems = pdvSnap.docs.some((d) => belongsToStoreGroup({ id: d.id, ...d.data() }));
    const hasLojaDocs = lojaSnap.docs.some(
      (d) =>
        d.id !== '_schema_init' &&
        d.id !== '_init' &&
        !d.data()?.deletedPlaceholder &&
        Boolean(d.data()?.nome)
    );

    if (hasPdvStoreItems || hasLojaDocs) {
      await setDoc(doc(db, 'system_settings', 'store-config'), { examplesSeeded: true }, { merge: true });
      return false;
    }

    const now = Date.now();
    for (const prod of STORE_EXAMPLE_PRODUCTS) {
      const { id, ...fields } = prod;
      const payload = {
        ...fields,
        createdAt: now,
        updatedAt: now,
      };
      await Promise.all([
        setDoc(doc(db, 'pdv_produtos', id), payload, { merge: true }),
        setDoc(doc(db, 'loja', id), payload, { merge: true }),
      ]);
    }

    await setDoc(
      doc(db, 'system_settings', 'store-config'),
      { active: true, examplesSeeded: true, updatedAt: now },
      { merge: true }
    );

    return true;
  } catch (err) {
    console.warn('Não foi possível gravar os produtos da loja automaticamente:', err);
    return false;
  }
}
