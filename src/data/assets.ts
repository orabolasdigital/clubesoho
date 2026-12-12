export const LINKS = {
  whatsapp: 'https://wa.me/5561981630364',
  comunidade: '',
  agenda: '/agenda',
  x: 'https://x.com/clubesoho',
  instagram: 'https://www.instagram.com/clube_soho/',
  tiktok: 'https://www.tiktok.com/@clube.soho',
  googleReviews:
    'https://www.google.com/search?q=CLUBE+SOHO+BRASILIA&sca_esv=d4c68f29c2eeed15&rlz=1C1ONGR_enBR1143BR1143&sxsrf=AKL5yDjXqqMWZ4UGpDZh4sC4nsy0By4wTA%3A1797013180963&ei=vD4ca62QOu_O1sQP2LDR-Qw&biw=2560&bih=1271&uact=5&oq=CLUBE+SOHO+BRASILIA&gs_lp=Egxnd3Mtd2l6LXNlcnAiE0NMVUJFIFNPSE8gQlJBU0lMSUEyBBAjGCcyDRAuGIAEGBMYxwEYrwEyCBAAGBYYHhgTMggQABgWGB4YEzIFEAAY7wVInSJQAFi9G3AAeAGQAQCYAXygAcUQqgEEMC4xObgBA8gBAPgBAZgCE6ACshHCAgoQLhiABBiKBRhDwgINEAAYgAQYigUYQxixA8ICFhAuGIAEGIoFGEMYsQMYgwEYxwEY0QPCAgoQABiABBiKBRhDwgILEAAYgAQYsQMYgwHCAggQLhiABBixA8ICDhAAGIAEGIoFGLEDGIMBwgINEAAYgAQYFBiHAhi0B8ICChAAGIAEGBQYhwLCAggQABiABBixA8ICEBAuGIAEGIoFGEMYxwEYrwHCAhQQLhiABBixAxiDARjHARivARiOBcICDhAuGIAEGLEDGIMBGLQHwgIOEC4YgAQYxwEYrwEYjgXCAhAQABiABBiKBRhDGLEDGIMBwgINEAAYgAQYFBiHAhixA8ICBRAAGIAEwgIcEC4YgAQYFBiHAhjHARivARiYBRieBRiZBRiOBcICBhAAGBYYHsICCBAAGIAEGKIEwgILEC4YgAQYxwEYrwGYAwCSBwQwLjE5oAe0sgGyBwQwLjE5uAeyEcIHCDAuMTAuOC4xyAdGgAgB&sclient=gws-wiz-serp#lrd=0x935a3be9776c4559:0xc552f439cdf54e56,3,,,,',
  email: 'mailto:sohoclube@gmail.com',
};

export const BRAND_LOGOS = {
  // Logo principal para fundos escuros
  horizontalWhite: 'https://static.wixstatic.com/media/02c8e0_e200cc549b5544b18c489de012e9bb65~mv2.png',
  // Logo secundário para fundos claros
  horizontalDark: 'https://static.wixstatic.com/media/02c8e0_17884b410e694846b144d941354e4b2f~mv2.png',
  // Favicon / Marca quadrada principal
  squareWhite: 'https://static.wixstatic.com/media/02c8e0_827767fb2fad49289a2f2533ed345909~mv2.png',
  squareColor: 'https://static.wixstatic.com/media/02c8e0_827767fb2fad49289a2f2533ed345909~mv2.png',
  // Selo oficial Clube dos Cuecas (Sexta, Sábado e Domingo)
  clubeDosCuecas: 'https://static.wixstatic.com/media/02c8e0_4cef96398e024abf88b9ec94b48c972e~mv2.png',
} as const;

const LEGACY_LOGO_MARKERS = [
  '02c8e0_c9a924fb8b264b11acdba8b2e5c5cde2',
  '02c8e0_c9f64999485248aba58a64d3019b14cf',
  '02c8e0_8339ee70c1ac42998413ce3e243ac3fb',
  '02c8e0_dc0421d360a244349b499fcc0defc992',
  '02c8e0_2aa672de0b0742d78cb4e3ec27c9787c',
  '02c8e0_5ae9bb780eba446bb4f91e6dcd1f550b',
  '@rgbarclub-geral-logo',
  '@rgbarclub-geral-favicon',
  'wix_1781725028931_dv8245',
];

export function isLegacyLogoUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  return LEGACY_LOGO_MARKERS.some((marker) => trimmed.includes(marker));
}

export function resolveHorizontalWhiteLogo(url?: string | null): string {
  return isLegacyLogoUrl(url) ? BRAND_LOGOS.horizontalWhite : String(url).trim();
}

export function resolveHorizontalDarkLogo(url?: string | null): string {
  return isLegacyLogoUrl(url) ? BRAND_LOGOS.horizontalDark : String(url).trim();
}

export function resolveSquareWhiteLogo(url?: string | null): string {
  return isLegacyLogoUrl(url) ? BRAND_LOGOS.squareWhite : String(url).trim();
}

export function resolveAgeGateLogo(url?: string | null): string {
  if (isLegacyLogoUrl(url)) return BRAND_LOGOS.squareColor;
  return String(url).trim();
}

export const IMAGES = {
  logo: BRAND_LOGOS.horizontalWhite,
  logoDark: BRAND_LOGOS.horizontalDark,
  favicon: BRAND_LOGOS.squareColor,
  clubeDosCuecas: BRAND_LOGOS.clubeDosCuecas,
  banner: 'https://static.wixstatic.com/media/02c8e0_920333e9155c46859e2ca2530f4373fb~mv2.png',
  assistant: {
    name: 'Caio Silva',
    photo: 'https://static.wixstatic.com/media/02c8e0_70ed8f55491446e784ba12a1836efa22~mv2.jpg',
  },
  team: {
    caio: 'https://static.wixstatic.com/media/02c8e0_70ed8f55491446e784ba12a1836efa22~mv2.jpg',
    evaldo: 'https://static.wixstatic.com/media/02c8e0_ee1479c8a4ef4aa4bf4ddc7fcd4b6073~mv2.png',
    sergio: 'https://static.wixstatic.com/media/02c8e0_1d05ee161ca749fbb45166d4b0c54f9a~mv2.png',
    uel: 'https://static.wixstatic.com/media/02c8e0_70ed8f55491446e784ba12a1836efa22~mv2.jpg',
  },
  spaces: {
    fachada: 'https://static.wixstatic.com/media/02c8e0_920333e9155c46859e2ca2530f4373fb~mv2.png',
    entrada: 'https://static.wixstatic.com/media/02c8e0_101d7656d17447b48fa86f448c86c89e~mv2.jpg',
    bar: 'https://static.wixstatic.com/media/02c8e0_f3e6990e6f6a467492de2636e942a4df~mv2.jpg',
    cruising: 'https://static.wixstatic.com/media/02c8e0_055b43fa8ea24c1a91a252c3e2341fcf~mv2.jpg',
    slings: 'https://static.wixstatic.com/media/02c8e0_4bf1e8b5448a4b5e941539840ede0c44~mv2.jpg',
    sauna: 'https://static.wixstatic.com/media/02c8e0_d33212751696481c8799745d56313db1~mv2.jpg',
    lounge: 'https://static.wixstatic.com/media/02c8e0_1d05953a9013479f9955feb60a3e0ff0~mv2.jpg',
    vestiario: 'https://static.wixstatic.com/media/02c8e0_db1c05392e1345e8bdf12a0112291efb~mv2.jpg',
    massagem: 'https://static.wixstatic.com/media/02c8e0_818ef746528c480face6535e160f9c9f~mv2.jpg',
  },
};

export const DJ_MEDIA_ASSETS = {
  nicolas: {
    name: 'DJ Nicolas Magalhães',
    handle: '@djnicolasmagalhaes',
    primary: 'https://static.wixstatic.com/media/02c8e0_8dc67fd755744513bb43e1f9b947cd22~mv2.png',
    secondary: 'https://static.wixstatic.com/media/02c8e0_590231b5092f48bcae99e2424f9ff078~mv2.png',
  },
  bach: {
    name: 'DJ Felipe Bach',
    handle: '@felipebach',
    primary: 'https://static.wixstatic.com/media/02c8e0_527eeecc1c1f4fdeb4a1dd1f5763b9a9~mv2.png',
    secondary: 'https://static.wixstatic.com/media/02c8e0_69ed612693974e09b2bb95ca374fc9a9~mv2.png',
  },
  guto: {
    name: 'DJ Gutto Dancer',
    handle: '@djguto_dance',
    primary: 'https://static.wixstatic.com/media/02c8e0_9b2ac3ace94f45c888341defecb0a564~mv2.png',
    secondary: 'https://static.wixstatic.com/media/02c8e0_d92ffc418de2445f8544b7001b087396~mv2.png',
  },
  juniork: {
    name: 'DJ Junior K',
    handle: '@dj_juniork',
    primary: 'https://static.wixstatic.com/media/02c8e0_1a29a19a26b14fc58319f207f8cb9257~mv2.png',
    secondary: 'https://static.wixstatic.com/media/02c8e0_7ba74e9a205b4a9790e3a9265f6f42ed~mv2.png',
  },
  robi: {
    name: 'DJ Robi Santos',
    handle: '@djrobibsb',
    primary: 'https://static.wixstatic.com/media/02c8e0_c1abd2219059409e9da1c66ea18e68e9~mv2.png',
    secondary: 'https://static.wixstatic.com/media/02c8e0_0c3f6396f07241179b817d05a20ddb25~mv2.png',
  },
  petson: {
    name: 'DJ Petter Rogs',
    handle: '@petter.rogs',
    primary: 'https://static.wixstatic.com/media/02c8e0_8dc67fd755744513bb43e1f9b947cd22~mv2.png',
    secondary: 'https://static.wixstatic.com/media/02c8e0_ffed194113e149389dae05090771b05f~mv2.png',
  },
  petter: {
    name: 'DJ Petter',
    handle: '@petter.rogs',
    primary: 'https://static.wixstatic.com/media/02c8e0_8dc67fd755744513bb43e1f9b947cd22~mv2.png',
    secondary: 'https://static.wixstatic.com/media/02c8e0_ffed194113e149389dae05090771b05f~mv2.png',
  },
  lucas: {
    name: 'DJ Lucas',
    handle: '@dj.lucasantun',
    primary: 'https://static.wixstatic.com/media/02c8e0_f8304536dc18426c98d6bccd7aa39145~mv2.png',
    secondary: 'https://static.wixstatic.com/media/02c8e0_f8304536dc18426c98d6bccd7aa39145~mv2.png',
  },
  itallo: {
    name: 'DJ Itállo',
    handle: '@itallodawson',
    primary: 'https://static.wixstatic.com/media/02c8e0_c02177584abd4c41b58421ab3e98a0c9~mv2.png',
    secondary: 'https://static.wixstatic.com/media/02c8e0_c02177584abd4c41b58421ab3e98a0c9~mv2.png',
  },
  ventture: {
    name: 'DJ Ventture',
    handle: '@djventureof',
    primary: 'https://static.wixstatic.com/media/02c8e0_32f82ed4836b4ab481b3e6cc76e9b3e8~mv2.png',
    secondary: 'https://static.wixstatic.com/media/02c8e0_32f82ed4836b4ab481b3e6cc76e9b3e8~mv2.png',
  },
} as const;

export const VIDEOS = {
  institutional:
    'https://video.wixstatic.com/video/02c8e0_1ff5d9e270444dc5af7de891b48d1b13/720p/mp4/file.mp4',
};
