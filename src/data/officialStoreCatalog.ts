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

const LEGACY_WIX_LOGO_MARKER = '02c8e0_827767fb2fad49289a2f2533ed345909';

const DEFAULT_STORE_IMAGE =
  'https://static.wixstatic.com/media/02c8e0_827767fb2fad49289a2f2533ed345909~mv2.png';

export const STORE_PRODUCT_IMAGE_MAP: Record<string, string> = {
  soho_loja_spray_devorous_morango: '/products/loja/spray_devorous_morango.jpg',
  soho_loja_anel_estimulador_vibro: '/products/loja/anel_estimulador_vibro.jpg',
  soho_loja_gel_horas_bolas: '/products/loja/gel_horas_bolas.jpg',
  soho_loja_gel_espada_sao_jorge: '/products/loja/gel_espada_sao_jorge.jpg',
  soho_loja_gel_lamb_morango_choc: '/products/loja/gel_lamb_morango_choc.jpg',
  soho_loja_gel_berinjelo: '/products/loja/gel_berinjelo.jpg',
  soho_loja_gel_volumao: '/products/loja/gel_volumao.jpg',
  soho_loja_gel_lamb_menta: '/products/loja/gel_lamb_menta.jpg',
  soho_loja_gel_lamb_morango_leite: '/products/loja/gel_lamb_morango_leite.jpg',
  soho_loja_cuecas: '/products/loja/cuecas.jpg',
  soho_loja_cuecas_jockstrap: '/products/loja/cuecas_jockstrap.jpg',
  soho_loja_cueca_fio_dental: '/products/loja/cueca_fio_dental.jpg',
  soho_loja_cueca_metal: '/products/loja/cueca_metal.jpg',
  soho_loja_harness_reforcada: '/products/loja/harness_reforcada.jpg',
  soho_loja_harness_color: '/products/loja/harness_color.jpg',
  soho_loja_sungas: '/products/loja/sungas.jpg',
  soho_loja_camiseta_regata: '/products/loja/camiseta_regata.jpg',
  soho_loja_algema: '/products/loja/algema.jpg',
  soho_loja_kit_chicote: '/products/loja/kit_chicote.jpg',
  soho_loja_anel_peniano: '/products/loja/anel_peniano.jpg',
  soho_loja_lubrificante_ky_sache: '/products/loja/lubrificante_ky_sache.jpg',
  soho_loja_egg_masturbador: '/products/loja/egg_masturbador.jpg',
  soho_loja_chibata: '/products/loja/chibata.jpg',
  soho_loja_coleira: '/products/loja/coleira.jpg',
  soho_loja_leque_p: '/products/loja/leque_p.jpg',
  soho_loja_leque_g: '/products/loja/leque_g.jpg',
  soho_loja_protese_vibro_25_5cm: '/products/loja/protese_vibro_25_5cm.jpg',
  soho_loja_protese_ventosa_24cm: '/products/loja/protese_ventosa_24cm.jpg',
};

function normalizeText(value: unknown): string {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function isStoreCategory(category?: string): boolean {
  const n = normalizeText(category);
  if (!n) return false;
  return (
    n === 'loja' ||
    n.includes('fetiche') ||
    n.includes('acessorio') ||
    n.includes('sex shop') ||
    n.includes('sexy shop') ||
    n.includes('toy') ||
    n.includes('brinquedo') ||
    n.includes('dominacao') ||
    n.includes('underwear') ||
    n.includes('moda') ||
    n.includes('vestuario') ||
    n.includes('dress') ||
    n.includes('cosmetico') ||
    n.includes('geis')
  );
}

function makeStoreProduct(
  idx: number,
  id: string,
  nome: string,
  venda: number,
  categoria: string,
  descricao: string,
  variacoes: string = '',
  imagem?: string
): StoreExampleProduct {
  const finalImg = imagem || STORE_PRODUCT_IMAGE_MAP[id] || DEFAULT_STORE_IMAGE;
  return {
    id,
    codigo: String(9100 + idx),
    nome,
    descricao,
    categoria,
    grupo: '/loja, PDV',
    embalagem: 'Unidade',
    especificacao: categoria,
    variacoes,
    tipo_produto: categoria,
    custo: Math.round(venda * 0.5 * 100) / 100,
    venda,
    estoqueAtual: 10,
    estoqueMinimo: 2,
    estoqueMaximo: 50,
    tributacao: 'Isento',
    ativo: true,
    status: 'ativo',
    imagem: finalImg,
    image: finalImg,
    images: [finalImg],
    hideFromPDV: false,
    showOnSite: true,
  };
}

export const STORE_EXAMPLE_PRODUCTS: StoreExampleProduct[] = [
  makeStoreProduct(1, 'soho_loja_spray_devorous_morango', 'Spray Devorous Lapilove Morango 20ml', 30, 'Cosméticos & Géis', 'Spray aromatizante íntimo sabor morango 20ml para momentos mais sensuais.'),
  makeStoreProduct(2, 'soho_loja_anel_estimulador_vibro', 'Anel Estimulador com Vibro', 25, 'Sex Shop & Toys', 'Anel peniano estimulador com vibração para intensificar o prazer.'),
  makeStoreProduct(3, 'soho_loja_gel_horas_bolas', 'Gel Umec. Horas Bolas 15g - Hot Flowers', 25, 'Cosméticos & Géis', 'Gel umectante íntimo Hot Flowers 15g para maior conforto e deslize.'),
  makeStoreProduct(4, 'soho_loja_gel_espada_sao_jorge', 'Gel Corporal Espada de São Jorge 15g - Hot Flowers', 25, 'Cosméticos & Géis', 'Gel corporal estimulante Hot Flowers 15g com sensação envolvente.'),
  makeStoreProduct(5, 'soho_loja_gel_lamb_morango_choc', 'Gel Lamb Morango c/ Chocolate 15g - La Pimienta', 25, 'Cosméticos & Géis', 'Gel beijável La Pimienta 15g sabor morango com chocolate.'),
  makeStoreProduct(6, 'soho_loja_gel_berinjelo', 'Gel Corporal Berinjelo 15g - Hot Flowers', 25, 'Cosméticos & Géis', 'Gel corporal aromático Hot Flowers 15g para massagens e preliminares.'),
  makeStoreProduct(7, 'soho_loja_gel_volumao', 'Gel Volumão 25g - Hot Flowers', 45, 'Cosméticos & Géis', 'Gel masculino estimulante Hot Flowers 25g com efeito potencializador.'),
  makeStoreProduct(8, 'soho_loja_gel_lamb_menta', 'Gel Lamb Menta 15g - La Pimienta', 25, 'Cosméticos & Géis', 'Gel beijável refrescante La Pimienta 15g sabor menta.'),
  makeStoreProduct(9, 'soho_loja_gel_lamb_morango_leite', 'Gel Lamb Morango c/ Leite Cond. 15g - La Pimienta', 25, 'Cosméticos & Géis', 'Gel beijável La Pimienta 15g sabor morango com leite condensado.'),
  makeStoreProduct(10, 'soho_loja_cuecas', 'Cuecas', 40, 'Underwear & Moda', 'Cueca masculina confortável e estilosa disponível na loja do Clube Soho.', 'P, M, G, GG'),
  makeStoreProduct(11, 'soho_loja_cuecas_jockstrap', 'Cuecas Jocks Strap', 40, 'Underwear & Moda', 'Jockstrap masculino com elástico anatômico ideal para as festas do Clube Soho.', 'P, M, G, GG'),
  makeStoreProduct(12, 'soho_loja_cueca_fio_dental', 'Cueca Fio Dental', 45, 'Underwear & Moda', 'Cueca fio dental masculina ousada e confortável.', 'P, M, G, GG'),
  makeStoreProduct(13, 'soho_loja_cueca_metal', 'Cueca Metal', 45, 'Underwear & Moda', 'Cueca masculina com acabamento metalizado e modelagem anatômica.', 'P, M, G, GG'),
  makeStoreProduct(14, 'soho_loja_harness_reforcada', 'Harnes Reforçada', 95, 'Fetiche & Acessórios', 'Harness masculino reforçado com ajuste firme para compor looks fetiche.'),
  makeStoreProduct(15, 'soho_loja_harness_color', 'Harnes Color', 69, 'Fetiche & Acessórios', 'Harness colorido masculino estiloso e ajustável para festas e baladas.'),
  makeStoreProduct(16, 'soho_loja_sungas', 'Sungas', 70, 'Underwear & Moda', 'Sunga masculina de tecido leve e ajuste confortável.', 'P, M, G, GG'),
  makeStoreProduct(17, 'soho_loja_camiseta_regata', 'Camiseta Regata', 69, 'Underwear & Moda', 'Camiseta regata estilosa do Clube Soho com caimento leve.', 'P, M, G, GG'),
  makeStoreProduct(18, 'soho_loja_algema', 'Algema', 20, 'Fetiche & Acessórios', 'Algema fetiche prática e resistente para jogos de dominação.'),
  makeStoreProduct(19, 'soho_loja_kit_chicote', 'Kit Chicote', 50, 'Fetiche & Acessórios', 'Kit chicote fetiche para experiências sensoriais intensas.'),
  makeStoreProduct(20, 'soho_loja_anel_peniano', 'Anel Peniano', 10, 'Sex Shop & Toys', 'Anel peniano flexível e confortável para prolongar o prazer.'),
  makeStoreProduct(21, 'soho_loja_lubrificante_ky_sache', 'Lubrificante KY Sachê', 5, 'Cosméticos & Géis', 'Lubrificante íntimo à base de água em sachê prático de uso individual.'),
  makeStoreProduct(22, 'soho_loja_egg_masturbador', 'Egg Masturbador', 20, 'Sex Shop & Toys', 'Masturbador masculino compacto em formato egg com textura interna estimulante.'),
  makeStoreProduct(23, 'soho_loja_chibata', 'Chibata', 35, 'Fetiche & Acessórios', 'Chibata fetiche com pegada firme para jogos sensoriais.'),
  makeStoreProduct(24, 'soho_loja_coleira', 'Coleira', 35, 'Fetiche & Acessórios', 'Coleira ajustável estilo fetiche para compor o visual.'),
  makeStoreProduct(25, 'soho_loja_leque_p', 'Leque P', 35, 'Fetiche & Acessórios', 'Leque tamanho P prático e estiloso para curtir a pista.'),
  makeStoreProduct(26, 'soho_loja_leque_g', 'Leque G', 50, 'Fetiche & Acessórios', 'Leque tamanho G de abertura marcante para as noites de festa.'),
  makeStoreProduct(27, 'soho_loja_protese_vibro_25_5cm', 'Prótese com Vibro 25,5cm', 170, 'Sex Shop & Toys', 'Prótese estimuladora de 25,5cm com vibração em material macio.'),
  makeStoreProduct(28, 'soho_loja_protese_ventosa_24cm', 'Prótese com Ventosa 24cm', 170, 'Sex Shop & Toys', 'Prótese de 24cm com base de ventosa para fixação firme.'),
];

const STORE_IMAGE_BY_NORMALIZED_NAME: Record<string, string> = Object.fromEntries(
  STORE_EXAMPLE_PRODUCTS.map((p) => [normalizeText(p.nome), p.imagem])
);

export function resolveStoreProductImage(p: any): string {
  if (!p) return DEFAULT_STORE_IMAGE;

  const candidates = [
    p.imagem,
    p.image,
    Array.isArray(p.images) ? p.images[0] : '',
    p.imageUrl,
  ]
    .map((v) => String(v || '').trim())
    .filter(Boolean);

  for (const url of candidates) {
    if (!url.includes(LEGACY_WIX_LOGO_MARKER)) {
      return url;
    }
  }

  const idKey = String(p.id || '').trim();
  if (idKey && STORE_PRODUCT_IMAGE_MAP[idKey]) {
    return STORE_PRODUCT_IMAGE_MAP[idKey];
  }

  const nameNorm = normalizeText(p.nome || p.name);
  if (nameNorm && STORE_IMAGE_BY_NORMALIZED_NAME[nameNorm]) {
    return STORE_IMAGE_BY_NORMALIZED_NAME[nameNorm];
  }

  return candidates[0] || DEFAULT_STORE_IMAGE;
}

export function belongsToStoreGroup(p: any): boolean {
  if (!p) return false;
  const groups = String(p.grupo || '')
    .split(',')
    .map((g) => g.trim().toLowerCase());
  const cat = p.categoria || p.category || '';
  return (
    groups.includes('/loja') ||
    groups.includes('loja') ||
    isStoreCategory(cat) ||
    String(p.id || '').startsWith('soho_loja_')
  );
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
