export interface OfficialGalleryItem {
  image: string;
  label: string;
  link?: string;
}

export interface OfficialGalleryCategory {
  title: string;
  items: OfficialGalleryItem[];
}

export const OFFICIAL_GALLERY_CATEGORIES: OfficialGalleryCategory[] = [
  {
    title: 'Fachada, Prédio & Entrada',
    items: [
      {
        image: 'https://static.wixstatic.com/media/02c8e0_920333e9155c46859e2ca2530f4373fb~mv2.png',
        label: 'Clube Soho — Fachada Principal',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_123b9da21a514d8b830a5073a4a8c268~mv2.jpg',
        label: 'Localização — Ed. Nicolas Caminha (SCS Qd 5)',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_218c8097b3a54bb78184539dce439c1e~mv2.jpg',
        label: 'Acesso ao Prédio — Setor Comercial Sul',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_b1eef2b19a0648ea81fb944cd47eb6e1~mv2.jpg',
        label: 'Entrada Discreta — Loja 18',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_a7ae167c21404a96ad5f7137d033b86c~mv2.jpg',
        label: 'Prédio e Entorno — Brasília DF',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_101d7656d17447b48fa86f448c86c89e~mv2.jpg',
        label: 'Entrada do Clube',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_13bf296f35a0412c8890c8a90c04ad88~mv2.jpg',
        label: 'Recepção Clube Soho 1',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_475e765f6759443d957b273bc296e714~mv2.jpg',
        label: 'Recepção Clube Soho 2',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_6af41b3e4b914a2582bd12baf0c09e47~mv2.jpg',
        label: 'Recepção Clube Soho 3',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_03da4b8222904c8fbc608bbf861ea9dd~mv2.jpg',
        label: 'Recepção Clube Soho 4',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_d037d7737bae4b4b8cfae3fc8860960c~mv2.jpg',
        label: 'Recepção Clube Soho 5',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_61aae15f3bae4a6283ad4083798dd0ff~mv2.jpg',
        label: 'Recepção Clube Soho 6',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_4ab156b301434adcbcda8f5eb4618920~mv2.jpg',
        label: 'Recepção Clube Soho 7',
      },
    ],
  },
  {
    title: 'Bar & Área Social',
    items: [
      {
        image: 'https://static.wixstatic.com/media/02c8e0_f3e6990e6f6a467492de2636e942a4df~mv2.jpg',
        label: 'Bar Principal',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_598461ac03fd47a0ac56f6885468a89a~mv2.jpg',
        label: 'Bar & Área Social',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_0e33b56e4a34448aa14c443394f9918b~mv2.jpg',
        label: 'Área Social 1',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_460a9b63b68f4828910bbc8ae888a122~mv2.jpg',
        label: 'Área Social 2',
      },
    ],
  },
  {
    title: 'Lounge Privê & Boutique Sex Shop',
    items: [
      {
        image: 'https://static.wixstatic.com/media/02c8e0_1d05953a9013479f9955feb60a3e0ff0~mv2.jpg',
        label: 'Lounge Privê 1',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_b77eaab5a18c45d4a4674da8c1d336a0~mv2.jpg',
        label: 'Lounge Privê 2',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_9f844136287c4cfc8d39c65463ee902d~mv2.jpg',
        label: 'Lounge Privê 3',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_6086ffb47cce42189d866a79abbc2051~mv2.jpg',
        label: 'Lounge Privê 4',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_0e051285c7584fe4b8f4549e653033bc~mv2.jpg',
        label: 'Boutique Sex Shop 1',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_cc85d20bb82a4a0f9133f13386e24aa9~mv2.jpg',
        label: 'Boutique Sex Shop 2',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_1472f0bf189343918c29db40f6ca9c2d~mv2.jpg',
        label: 'Boutique Sex Shop 3',
      },
    ],
  },
  {
    title: 'Saunas & Sala de Massagem',
    items: [
      {
        image: 'https://static.wixstatic.com/media/02c8e0_d33212751696481c8799745d56313db1~mv2.jpg',
        label: 'Sauna Seca',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_8e6915207e8b4599b10e868970ca2812~mv2.jpg',
        label: 'Sauna a Vapor (Molhada)',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_818ef746528c480face6535e160f9c9f~mv2.jpg',
        label: 'Sala de Massagem 1',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_43121842199447349dfb2e0b9f958617~mv2.jpg',
        label: 'Sala de Massagem 2',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_fe78e1183c24411a8934874f872711b1~mv2.jpg',
        label: 'Sala de Massagem 3',
      },
    ],
  },
  {
    title: 'Dark Room, Labirinto, Cabines & Slings',
    items: [
      {
        image: 'https://static.wixstatic.com/media/02c8e0_4bf1e8b5448a4b5e941539840ede0c44~mv2.jpg',
        label: 'Área de Sling',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_842844cbb0d340cc94569e97907162af~mv2.jpg',
        label: 'Glory Holes',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_055b43fa8ea24c1a91a252c3e2341fcf~mv2.jpg',
        label: 'Labirinto Dark Room 1',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_cf45977f00da4353a3e84aa3853114d6~mv2.jpg',
        label: 'Labirinto Dark Room 2',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_be6dc8f01d9c45739f1491103c45c2ee~mv2.jpg',
        label: 'Labirinto Dark Room 3',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_e7d68545291643939349e917d50dbfb8~mv2.jpg',
        label: 'Labirinto Dark Room 4',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_6045a1f09276431fbe57d76c8ee3de73~mv2.jpg',
        label: 'Labirinto Dark Room 5',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_4f7791a55f444d6790fb736ba0905944~mv2.jpg',
        label: 'Cabines Privadas 1',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_91a06dff2fd744ad960a36f03ac5cdff~mv2.jpg',
        label: 'Cabines Privadas 2',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_bc4213bd3c324f39a11e2a975e5dd1d3~mv2.jpg',
        label: 'Cabines Privadas 3',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_7a97b0cadd6c490199da86f839632b9e~mv2.jpg',
        label: 'Corredores Neon 1',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_6944eb44905842669547af2b9b695517~mv2.jpg',
        label: 'Corredores Neon 2',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_4f8f3919309d4ddca54b5c99d0c2ea62~mv2.jpg',
        label: 'Corredores Neon 3',
      },
    ],
  },
  {
    title: 'Vestiário, Armários & Banheiro',
    items: [
      {
        image: 'https://static.wixstatic.com/media/02c8e0_aa5981c769a64c3ab1a0b04c937634bf~mv2.jpg',
        label: 'Vestiário 1',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_2c15606b801f4b4ca268c82fa6b3bc35~mv2.jpg',
        label: 'Vestiário 2',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_6b2fe08240b5430180c902ae450c5051~mv2.jpg',
        label: 'Vestiário 3',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_553878b7b9e14480908b89c1699952b0~mv2.jpg',
        label: 'Vestiário 4',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_65a1ae9b0964400fa4dccb04bae8444a~mv2.jpg',
        label: 'Vestiário 5',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_db1c05392e1345e8bdf12a0112291efb~mv2.jpg',
        label: 'Vestiário 6',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_4e4524c4a68444bea1285f644900ebce~mv2.jpg',
        label: 'Vestiário 7',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_568e58d494854782a799add0f80b0c23~mv2.jpg',
        label: 'Vestiário 8',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_98b43b39647540d19583ab204095ba9c~mv2.jpg',
        label: 'Armários Individuais 1',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_838586e4d9ec476aa9da8e768dd0fdab~mv2.jpg',
        label: 'Armários Individuais 2',
      },
      {
        image: 'https://static.wixstatic.com/media/02c8e0_cee94f275d6b440386f10b6981735646~mv2.jpg',
        label: 'Banheiro & Duchas Higiênicas',
      },
    ],
  },
];

const SOCIAL_EXCLUDE_TERMS = [
  'xvideos',
  'x vídeos',
  'x videos',
  'twitter',
  'instagram',
  'facebook',
  'do x',
  'rg no x',
  'x e ',
];

const LEGACY_GALLERY_MARKERS = [
  '/images/@rgbarclub-',
  '/drive/Gallery/',
  '02c8e0_569ca6e10a9a426e9514fc8035ce7fae',
  '02c8e0_315abb343fa74b1dae3922ea8364d6af',
  '02c8e0_fb337c9f2d8b43b1a06fddf27a3f6fc6',
  '02c8e0_0e82c4232b4d48bc998c61ba880452a1',
  '02c8e0_b4dc28b2a5c44268b8099fa9708a3363',
  '02c8e0_69764b0a2b7a431c880d6ed9dabf3a8f',
  '02c8e0_4cf552f4e8f74c7ba14305d9258b8261',
  '02c8e0_b492c3b4949345cc86a7195f6092d712',
];

const EXCLUDED_PROJECT_RENDER_MARKERS = [
  '02c8e0_927c42526b9f4afb931e2ce4beba362a',
  '02c8e0_8b5bf178df854fa1b06695e1cf62d81c',
  '02c8e0_836171c62a974187b59c314335fb4380',
  '02c8e0_77de3403cb18417c85d88c8b932a7a5f',
  '02c8e0_8a1e71a1469f47ce9b47de9a71abe688',
  '02c8e0_65727fcf2ef1462b88f26c21b0c75be1',
  '02c8e0_7d43fe23ba5743b09988674f7d4f2461',
  '02c8e0_95505434932e41cfa362c5a975ca6a5b',
  '02c8e0_76eb4f4da94a446e9829c9e38421f8d2',
  '02c8e0_923c49e4d12543618d27f0b460c5a6b6',
  '02c8e0_7926827a1bfd44208b3c9effbdd49766',
  '02c8e0_6dae71d62c704db294388f46178c011e',
  '02c8e0_fbcfb9472cc84a7397eba7b3e17a6cac',
];

function isProjectRenderItem(item: any): boolean {
  const labelLow = String(item?.label || '').toLowerCase();
  const imgStr = String(item?.image || '');
  if (labelLow.includes('projeto novo bar') || labelLow.includes('concepção')) return true;
  return EXCLUDED_PROJECT_RENDER_MARKERS.some((marker) => imgStr.includes(marker));
}

export function filterPhotoGalleryCategories<T extends { title: string; items: any[] }>(
  categories: T[]
): T[] {
  return (categories || [])
    .filter((cat) => {
      const titleLow = String(cat?.title || '').toLowerCase();
      if (titleLow.includes('projeto novo bar') || titleLow.includes('concepção')) return false;
      return !SOCIAL_EXCLUDE_TERMS.some((term) => titleLow.includes(term));
    })
    .map((cat) => ({
      ...cat,
      items: Array.isArray(cat.items) ? cat.items.filter((item) => !isProjectRenderItem(item)) : [],
    }))
    .filter((cat) => cat.items.length > 0);
}

export function isLegacyGalleryData(categories?: OfficialGalleryCategory[] | null): boolean {
  if (!Array.isArray(categories) || categories.length === 0) return true;
  const photoCategories = filterPhotoGalleryCategories(categories);
  const photoItems = photoCategories.flatMap((c) =>
    (c.items || []).filter((i) => i && i.image && !i.link)
  );
  if (photoItems.length === 0) return true;
  return photoItems.some((item) =>
    LEGACY_GALLERY_MARKERS.some((marker) => String(item.image).includes(marker))
  );
}

export function resolveOfficialGalleryCategories(
  rawCategories?: OfficialGalleryCategory[] | null
): OfficialGalleryCategory[] {
  if (isLegacyGalleryData(rawCategories)) {
    return OFFICIAL_GALLERY_CATEGORIES;
  }
  return filterPhotoGalleryCategories(rawCategories || []);
}
