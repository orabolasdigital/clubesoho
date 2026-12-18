import React, { useEffect, useMemo, useState } from 'react';
import {
  BRAND_LOGOS,
  DJ_MEDIA_ASSETS,
  IMAGES,
  VIDEOS,
  isLegacyLogoUrl,
} from '../../data/assets';
import { OFFICIAL_GALLERY_CATEGORIES } from '../../data/officialGallery';
import { STORE_PRODUCT_IMAGE_MAP } from '../../data/officialStoreCatalog';
import { adminDelete, adminList, adminSave } from '../../utils/adminApi';
import { AdminHeader } from './ui/AdminHeader';

export type MediaKind = 'image' | 'video' | 'media';

interface UnifiedMediaItem {
  id: string;
  driveDocId?: string;
  name: string;
  url: string;
  kind: MediaKind;
  category: string;
  source: 'project' | 'firestore' | 'drive';
  usedIn: string[];
  createdAt?: string;
}

const DRIVE_CATEGORIES = [
  'Marca',
  'Espaços',
  'Galeria',
  'Eventos',
  'DJs & Interativos',
  'Loja',
  'Vídeos',
  'Banners',
  'Guias',
  'Massagem & Serviços',
  'Outros',
] as const;

const FOREIGN_OR_UNUSED_URL_MARKERS = [
  'rgbarclub',
  'rgbar',
  'xvideos',
  'scatbook',
  'aistudio',
  'screencapture-orabolasdigital',
  'clubesogo2025',
  'wix_1781725028931',
  '02c8e0_8dc67fd755744513bb43e1f9b947cd22', // DJ Petter removido
  '02c8e0_ffed194113e149389dae05090771b05f', // DJ Petter removido
  '/products/cervejas_',
  '/products/coqueteis_',
  '/products/doses_',
  '/products/drinks_',
  '/products/energeticos_',
  '/products/refrigerantes_',
  '/products/servicos_',
  '/products/sucos_e_aguas_',
  '/products/toys_',
];

const MASSAGISTA_CUTOUT_URL =
  'https://static.wixstatic.com/media/02c8e0_6bdf18d6672146a98e8437fd92a71f92~mv2.png';

function normalizeMediaUrl(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '';
  return raw.trim();
}

function isBlockedOrForeignMediaUrl(raw?: string | null): boolean {
  const url = normalizeMediaUrl(raw);
  if (!url) return true;
  if (url.startsWith('data:') || url.startsWith('blob:')) return true;
  if (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('/')) {
    return true;
  }
  if (isLegacyLogoUrl(url)) return true;
  const lower = url.toLowerCase();
  return FOREIGN_OR_UNUSED_URL_MARKERS.some((marker) => lower.includes(marker));
}

function detectMediaKind(url: string, explicitType?: string): MediaKind {
  const t = String(explicitType || '').toLowerCase();
  if (t === 'video') return 'video';
  if (t === 'image' || t === 'imagem') return 'image';

  const lower = url.toLowerCase();
  if (
    lower.includes('.mp4') ||
    lower.includes('.webm') ||
    lower.includes('.mov') ||
    lower.includes('.m3u8') ||
    lower.includes('video.wixstatic.com') ||
    lower.includes('youtube.com') ||
    lower.includes('youtu.be') ||
    lower.includes('vimeo.com')
  ) {
    return 'video';
  }
  if (
    lower.includes('.png') ||
    lower.includes('.jpg') ||
    lower.includes('.jpeg') ||
    lower.includes('.webp') ||
    lower.includes('.gif') ||
    lower.includes('.svg') ||
    lower.includes('.avif') ||
    lower.includes('static.wixstatic.com/media')
  ) {
    return 'image';
  }
  return 'media';
}

function formatSlugLabel(slug: string): string {
  return slug
    .replace(/^soho_loja_/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function buildStaticProjectMedia(): UnifiedMediaItem[] {
  const items: UnifiedMediaItem[] = [];
  const push = (
    name: string,
    url: string,
    category: string,
    usedInLabel: string,
    kind?: MediaKind
  ) => {
    const clean = normalizeMediaUrl(url);
    if (!clean || isBlockedOrForeignMediaUrl(clean)) return;
    items.push({
      id: `static_${items.length}_${clean}`,
      name,
      url: clean,
      kind: kind || detectMediaKind(clean),
      category,
      source: 'project',
      usedIn: [usedInLabel],
    });
  };

  // Marca & Identidade Visual
  push('Logo Horizontal Branca (Fundos Escuros)', BRAND_LOGOS.horizontalWhite, 'Marca', 'Header / Rodapé');
  push('Logo Horizontal Escura (Fundos Claros)', BRAND_LOGOS.horizontalDark, 'Marca', 'Materiais Claros');
  push('Logo Quadrada / Favicon Oficial', BRAND_LOGOS.squareColor, 'Marca', 'Favicon / Age Gate');
  push('Selo Oficial Clube dos Cuecas', BRAND_LOGOS.clubeDosCuecas, 'Marca', 'Eventos Sex–Dom');

  // Vídeos Oficiais
  push('Vídeo Institucional Clube Soho', VIDEOS.institutional, 'Vídeos', 'Início / Sobre', 'video');

  // Espaços & Equipe
  const spaceLabels: Record<string, string> = {
    fachada: 'Fachada Principal',
    entrada: 'Entrada do Clube',
    bar: 'Bar Principal',
    cruising: 'Área Cruising / Darkroom',
    slings: 'Sala de Slings',
    sauna: 'Sauna',
    lounge: 'Lounge Privê',
    vestiario: 'Vestiário / Banner Massagem',
    massagem: 'Sala de Massagem',
  };
  Object.entries(IMAGES.spaces).forEach(([key, url]) => {
    push(spaceLabels[key] || `Espaço — ${key}`, url, 'Espaços', 'Início / Espaços');
  });
  push('Massoterapeuta Júnior Félix (Recorte PNG)', MASSAGISTA_CUTOUT_URL, 'Massagem & Serviços', 'Banner Massagem');
  push('Equipe — Sérgio', IMAGES.team.sergio, 'Espaços', 'Página Sobre');
  push('Equipe — Evaldo', IMAGES.team.evaldo, 'Espaços', 'Página Sobre');
  push('Equipe — Caio Silva', IMAGES.team.caio, 'Espaços', 'Atendimento / Sobre');

  // Galeria Oficial
  OFFICIAL_GALLERY_CATEGORIES.forEach((cat) => {
    cat.items.forEach((item) => {
      push(item.label, item.image, 'Galeria', `Galeria (${cat.title})`);
    });
  });

  // DJs & Interativos Oficiais (excluindo DJs removidos)
  const activeDjKeys: Array<keyof typeof DJ_MEDIA_ASSETS> = [
    'nicolas',
    'bach',
    'guto',
    'juniork',
    'robi',
    'lucas',
    'itallo',
    'ventture',
  ];
  activeDjKeys.forEach((key) => {
    const dj = DJ_MEDIA_ASSETS[key];
    if (!dj) return;
    push(`${dj.name} (Recorte Transparente)`, dj.primary, 'DJs & Interativos', 'Hero / Clube dos Cuecas / Casting');
    if (dj.secondary && dj.secondary !== dj.primary) {
      push(`${dj.name} (Foto Editorial)`, dj.secondary, 'DJs & Interativos', 'Guias / Casting');
    }
  });

  // Eventos Especiais Locais
  push('After de Natal (Banner Fundo)', '/events/after-de-natal.jpg', 'Eventos', 'Agenda / Evento Especial');
  push('Welcome 2027 (Banner Fundo)', '/events/welcome-2027.jpg', 'Eventos', 'Agenda / Evento Especial');

  // Loja Oficial (28 produtos ativos)
  Object.entries(STORE_PRODUCT_IMAGE_MAP).forEach(([prodId, url]) => {
    push(`Loja — ${formatSlugLabel(prodId)}`, url, 'Loja', 'Loja Oficial');
  });

  return items;
}

export function AdminMediaLibrary({ onBack }: { onBack: () => void }) {
  const [items, setItems] = useState<UnifiedMediaItem[]>([]);
  const [legacyDriveDocs, setLegacyDriveDocs] = useState<Array<{ id: string; name: string; url: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cleaning, setCleaning] = useState(false);

  // Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | MediaKind>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');

  // Formulário para adicionar/editar link
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDriveId, setEditingDriveId] = useState<string | null>(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkName, setLinkName] = useState('');
  const [linkCategory, setLinkCategory] = useState<string>('Outros');
  const [linkKind, setLinkKind] = useState<'auto' | MediaKind>('auto');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const loadAllMedia = async () => {
    setLoading(true);
    try {
      const staticItems = buildStaticProjectMedia();
      const mapByUrl = new Map<string, UnifiedMediaItem>();

      const mergeItem = (item: UnifiedMediaItem) => {
        const key = normalizeMediaUrl(item.url);
        if (!key || isBlockedOrForeignMediaUrl(key)) return;
        const existing = mapByUrl.get(key);
        if (existing) {
          item.usedIn.forEach((u) => {
            if (!existing.usedIn.includes(u)) existing.usedIn.push(u);
          });
          if (item.driveDocId && !existing.driveDocId) {
            existing.driveDocId = item.driveDocId;
          }
          if (item.source === 'drive' && existing.source === 'project' && item.name) {
            existing.name = item.name;
          }
          return;
        }
        mapByUrl.set(key, { ...item, url: key });
      };

      staticItems.forEach(mergeItem);

      const [driveDocs, eventsDocs, interativosDocs, guidesDocs, productsDocs] = await Promise.all([
        adminList('drive_files').catch(() => []),
        adminList('events').catch(() => []),
        adminList('interativos').catch(() => []),
        adminList('guides').catch(() => []),
        adminList('pdv_produtos').catch(() => []),
      ]);

      // Eventos ativos no Firestore
      (eventsDocs || []).forEach((ev: any) => {
        if (ev?.imageUrl) {
          mergeItem({
            id: `ev_${ev.id}`,
            name: `Evento — ${ev.title || ev.id}`,
            url: ev.imageUrl,
            kind: detectMediaKind(ev.imageUrl),
            category: 'Eventos',
            source: 'firestore',
            usedIn: ['Eventos (Firestore)'],
          });
        }
        if (ev?.socialShareImage) {
          mergeItem({
            id: `ev_og_${ev.id}`,
            name: `Evento (Share) — ${ev.title || ev.id}`,
            url: ev.socialShareImage,
            kind: detectMediaKind(ev.socialShareImage),
            category: 'Eventos',
            source: 'firestore',
            usedIn: ['Compartilhamento Social'],
          });
        }
      });

      // Interativos & DJs ativos no Firestore
      (interativosDocs || []).forEach((person: any) => {
        const photo = person?.fotoUrl || person?.imageUrl || person?.photoUrl;
        if (photo) {
          mergeItem({
            id: `int_${person.id}`,
            name: `${person.nome || person.name || 'Interativo/DJ'}`,
            url: photo,
            kind: detectMediaKind(photo),
            category: 'DJs & Interativos',
            source: 'firestore',
            usedIn: ['Interativos & DJs'],
          });
        }
      });

      // Guias no Firestore
      (guidesDocs || []).forEach((guide: any) => {
        if (guide?.imageUrl) {
          mergeItem({
            id: `guide_${guide.id}`,
            name: `Guia — ${guide.title || guide.id}`,
            url: guide.imageUrl,
            kind: detectMediaKind(guide.imageUrl),
            category: 'Guias',
            source: 'firestore',
            usedIn: ['Guias / Blog'],
          });
        }
      });

      // Produtos da Loja no Firestore
      (productsDocs || []).forEach((prod: any) => {
        const img = prod?.imagem || prod?.image || (Array.isArray(prod?.images) ? prod.images[0] : '');
        if (img && (prod?.showOnSite || String(prod?.grupo || '').toLowerCase().includes('loja'))) {
          mergeItem({
            id: `prod_${prod.id}`,
            name: `Loja — ${prod.nome || prod.name || prod.id}`,
            url: img,
            kind: detectMediaKind(img),
            category: 'Loja',
            source: 'firestore',
            usedIn: ['Loja (Firestore)'],
          });
        }
      });

      // Links salvos manualmente na coleção drive_files (identifica inválidos/estrangeiros para limpeza)
      const invalidDocs: Array<{ id: string; name: string; url: string }> = [];
      (driveDocs || []).forEach((d: any) => {
        const url = normalizeMediaUrl(d?.url);
        if (!url || isBlockedOrForeignMediaUrl(url)) {
          if (d?.id) {
            invalidDocs.push({
              id: d.id,
              name: d.name || 'Link inválido / de outro projeto',
              url: url || '(vazio)',
            });
          }
          return;
        }
        mergeItem({
          id: `drive_${d.id}`,
          driveDocId: d.id,
          name: d.name || 'Mídia cadastrada no Drive',
          url,
          kind: detectMediaKind(url, d.type),
          category: d.category || d.folder || 'Outros',
          source: 'drive',
          usedIn: ['Link Cadastrado no Drive'],
          createdAt: typeof d.createdAt === 'string' ? d.createdAt : undefined,
        });
      });

      setLegacyDriveDocs(invalidDocs);
      setItems(Array.from(mapByUrl.values()));
    } catch (e) {
      console.error('Erro ao carregar central de links do Drive:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllMedia();
  }, []);

  const resetForm = () => {
    setEditingDriveId(null);
    setLinkUrl('');
    setLinkName('');
    setLinkCategory('Outros');
    setLinkKind('auto');
    setShowAddForm(false);
  };

  const handleSaveLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = normalizeMediaUrl(linkUrl);
    if (!cleanUrl) {
      alert('Cole um link válido (https://... ou /...) para cadastrar.');
      return;
    }
    if (isBlockedOrForeignMediaUrl(cleanUrl)) {
      alert(
        'Este link pertence a um projeto antigo/externo bloqueado ou não é uma URL válida de mídia do Clube Soho.'
      );
      return;
    }

    setSaving(true);
    try {
      const detectedKind: MediaKind =
        linkKind === 'auto' ? detectMediaKind(cleanUrl) : linkKind;
      const docId = editingDriveId || `link_${Date.now()}`;
      const payload = {
        name: linkName.trim() || cleanUrl.split('/').pop()?.split('?')[0] || 'Mídia Clube Soho',
        url: cleanUrl,
        type: detectedKind,
        category: linkCategory,
        folder: linkCategory,
        createdAt: new Date().toISOString(),
      };
      const res = await adminSave('drive_files', docId, payload);
      if (!res.success) {
        if (!String(res.error || '').includes('TRIAL_READONLY_BLOCKED')) {
          alert(res.error || 'Erro ao salvar link no Drive.');
        }
        return;
      }
      resetForm();
      await loadAllMedia();
    } finally {
      setSaving(false);
    }
  };

  const handleEditDriveItem = (item: UnifiedMediaItem) => {
    setEditingDriveId(item.driveDocId || null);
    setLinkUrl(item.url);
    setLinkName(item.name);
    setLinkCategory(
      DRIVE_CATEGORIES.includes(item.category as any) ? item.category : 'Outros'
    );
    setLinkKind(item.kind);
    setShowAddForm(true);
  };

  const handleDeleteDriveItem = async (item: UnifiedMediaItem) => {
    if (!item.driveDocId) {
      alert('Este link faz parte dos arquivos ativos do projeto e só deixa de aparecer quando removido da página de origem.');
      return;
    }
    if (!confirm(`Remover o link "${item.name}" do Drive?`)) return;
    const res = await adminDelete('drive_files', item.driveDocId);
    if (res.success) {
      await loadAllMedia();
    } else if (!String(res.error || '').includes('TRIAL_READONLY_BLOCKED')) {
      alert(res.error || 'Erro ao remover link.');
    }
  };

  const handleCleanForeignLinks = async () => {
    if (legacyDriveDocs.length === 0) return;
    if (
      !confirm(
        `Remover ${legacyDriveDocs.length} link(s) obsoleto(s) ou de outros projetos salvos no banco do Drive?`
      )
    ) {
      return;
    }
    setCleaning(true);
    try {
      for (const docItem of legacyDriveDocs) {
        await adminDelete('drive_files', docItem.id);
      }
      await loadAllMedia();
    } finally {
      setCleaning(false);
    }
  };

  const handleCopyUrl = async (url: string) => {
    const fullUrl =
      url.startsWith('/') && typeof window !== 'undefined'
        ? `${window.location.origin}${url}`
        : url;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 1800);
    } catch {
      alert(`Link: ${fullUrl}`);
    }
  };

  const categoriesAvailable = useMemo(() => {
    const set = new Set<string>(['Todas']);
    items.forEach((it) => set.add(it.category || 'Outros'));
    return Array.from(set);
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((it) => {
      if (typeFilter !== 'all' && it.kind !== typeFilter) return false;
      if (categoryFilter !== 'Todas' && it.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        it.name.toLowerCase().includes(q) ||
        it.url.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q) ||
        it.usedIn.some((u) => u.toLowerCase().includes(q))
      );
    });
  }, [items, typeFilter, categoryFilter, searchTerm]);

  const stats = useMemo(() => {
    const imagesCount = items.filter((i) => i.kind === 'image').length;
    const videosCount = items.filter((i) => i.kind === 'video').length;
    const otherCount = items.length - imagesCount - videosCount;
    return { total: items.length, imagesCount, videosCount, otherCount };
  }, [items]);

  const previewKind =
    linkKind === 'auto' ? detectMediaKind(normalizeMediaUrl(linkUrl)) : linkKind;

  return (
    <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-6 md:p-8 space-y-6">
      <AdminHeader title="Drive — Central de Links de Mídia" onBack={onBack}>
        <div className="flex gap-3 items-center flex-wrap">
          {legacyDriveDocs.length > 0 && (
            <button
              type="button"
              onClick={handleCleanForeignLinks}
              disabled={cleaning}
              className="px-4 py-2 rounded-lg bg-amber-500/15 border border-amber-500/50 text-amber-300 hover:bg-amber-500/25 font-oswald text-xs uppercase tracking-widest flex items-center gap-2 transition-colors cursor-pointer"
            >
              <i className={`ph ${cleaning ? 'ph-spinner animate-spin' : 'ph-broom'} text-base`}></i>
              Limpar {legacyDriveDocs.length} Link(s) Obsoleto(s)
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (showAddForm) {
                resetForm();
              } else {
                setShowAddForm(true);
              }
            }}
            className="px-5 py-2.5 rounded-lg bg-[#d10a0a] hover:bg-[#b00808] text-white font-oswald text-xs uppercase tracking-widest flex items-center gap-2 transition-colors cursor-pointer"
          >
            <i className={`ph ${showAddForm ? 'ph-x' : 'ph-link-simple-horizontal'} text-base`}></i>
            {showAddForm ? 'Fechar Formulário' : 'Adicionar Link de Mídia'}
          </button>
        </div>
      </AdminHeader>

      {/* Aviso explicativo — Apenas links, sem upload de arquivos */}
      <div className="bg-black/40 border border-white/10 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#EC222C]/15 border border-[#EC222C]/40 flex items-center justify-center shrink-0">
            <i className="ph-fill ph-link text-[#F69315] text-xl"></i>
          </div>
          <div>
            <p className="font-oswald text-sm uppercase tracking-wider text-white">
              Drive 100% baseado em Links Oficiais do Clube Soho
            </p>
            <p className="font-barlow text-xs text-gray-400 mt-0.5">
              Apenas links de imagens, vídeos e mídias em uso no Clube Soho são exibidos aqui. Links sem uso ou de outros projetos são automaticamente filtrados.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <span className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-oswald uppercase tracking-wider text-white">
            Total: <strong className="text-[#F69315]">{stats.total}</strong>
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-oswald uppercase tracking-wider text-gray-300">
            Fotos: <strong className="text-white">{stats.imagesCount}</strong>
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-oswald uppercase tracking-wider text-gray-300">
            Vídeos: <strong className="text-white">{stats.videosCount}</strong>
          </span>
        </div>
      </div>

      {/* Formulário para subir apenas links */}
      {showAddForm && (
        <form
          onSubmit={handleSaveLink}
          className="bg-black/50 border border-[#EC222C]/40 rounded-xl p-5 space-y-4"
        >
          <h3 className="font-oswald text-base uppercase tracking-widest text-white flex items-center gap-2">
            <i className="ph-fill ph-plus-circle text-[#F69315]"></i>
            {editingDriveId ? 'Editar Link Salvo' : 'Cadastrar Novo Link (Imagem, Vídeo ou Mídia)'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-[11px] font-oswald uppercase tracking-wider text-gray-400 mb-1">
                URL da Mídia (obrigatório)
              </label>
              <input
                type="text"
                required
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://... ou /events/banner.jpg"
                className="w-full bg-black/70 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm font-mono focus:border-[#EC222C] outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-oswald uppercase tracking-wider text-gray-400 mb-1">
                Título / Identificação
              </label>
              <input
                type="text"
                value={linkName}
                onChange={(e) => setLinkName(e.target.value)}
                placeholder="Ex: Banner Especial Sábado"
                className="w-full bg-black/70 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm focus:border-[#EC222C] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-oswald uppercase tracking-wider text-gray-400 mb-1">
                  Categoria
                </label>
                <select
                  value={linkCategory}
                  onChange={(e) => setLinkCategory(e.target.value)}
                  className="w-full bg-black/70 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm"
                >
                  {DRIVE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-oswald uppercase tracking-wider text-gray-400 mb-1">
                  Tipo de Mídia
                </label>
                <select
                  value={linkKind}
                  onChange={(e) => setLinkKind(e.target.value as any)}
                  className="w-full bg-black/70 border border-white/15 rounded-lg px-3 py-2.5 text-white text-sm"
                >
                  <option value="auto">Detectar automático</option>
                  <option value="image">Imagem</option>
                  <option value="video">Vídeo</option>
                  <option value="media">Outra Mídia</option>
                </select>
              </div>
            </div>
          </div>

          {/* Pré-visualização instantânea */}
          {normalizeMediaUrl(linkUrl) && !isBlockedOrForeignMediaUrl(linkUrl) && (
            <div className="bg-black/60 border border-white/10 rounded-lg p-3 flex items-center gap-4">
              <div className="w-24 h-20 rounded bg-[#111] flex items-center justify-center overflow-hidden shrink-0">
                {previewKind === 'video' ? (
                  <video src={linkUrl} className="w-full h-full object-cover" muted />
                ) : (
                  <img src={linkUrl} alt="Prévia" className="w-full h-full object-contain" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-oswald uppercase tracking-wider text-emerald-400">
                  Pré-visualização ({previewKind === 'video' ? 'Vídeo' : previewKind === 'image' ? 'Imagem' : 'Mídia'})
                </p>
                <p className="text-xs text-gray-400 font-mono truncate">{linkUrl}</p>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-gray-300 font-oswald text-xs uppercase tracking-widest cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 rounded-lg bg-[#d10a0a] hover:bg-[#b00808] text-white font-oswald text-xs uppercase tracking-widest font-bold cursor-pointer"
            >
              {saving ? 'Salvando...' : editingDriveId ? 'Atualizar Link' : 'Salvar Link no Drive'}
            </button>
          </div>
        </form>
      )}

      {/* Barra de Busca e Filtros */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-lg">
          <i className="ph ph-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"></i>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome, categoria ou URL..."
            className="w-full bg-black/60 border border-white/15 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:border-[#EC222C] outline-none"
          />
        </div>

        <div className="flex gap-2 flex-wrap items-center">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'image', label: 'Fotos' },
              { id: 'video', label: 'Vídeos' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeFilter(t.id)}
              className={`px-3.5 py-2 rounded-lg font-oswald text-xs uppercase tracking-widest border cursor-pointer transition-colors ${
                typeFilter === t.id
                  ? 'bg-[#EC222C] border-[#EC222C] text-white'
                  : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chips de Categoria */}
      <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
        {categoriesAvailable.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-md font-oswald text-[11px] uppercase tracking-wider border shrink-0 cursor-pointer transition-colors ${
              categoryFilter === cat
                ? 'bg-[#EC222C]/25 border-[#EC222C] text-white'
                : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grade de Mídias */}
      {loading ? (
        <div className="text-center py-14 text-[#EC222C] font-oswald tracking-widest uppercase animate-pulse">
          Mapeando links ativos de fotos e vídeos do Clube Soho...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-14 border border-white/10 bg-black/40 rounded-xl">
          <i className="ph ph-link-break text-4xl text-gray-600 mb-2"></i>
          <p className="font-oswald text-gray-400 uppercase tracking-widest text-sm">
            Nenhum link encontrado para os filtros selecionados.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="border border-white/10 hover:border-[#EC222C]/50 bg-[#050507] rounded-xl overflow-hidden flex flex-col transition-all group"
            >
              <div className="h-44 w-full bg-[#110a0f] relative flex items-center justify-center p-2 overflow-hidden">
                {item.kind === 'video' ? (
                  <video
                    src={item.url}
                    className="max-w-full max-h-full object-contain rounded"
                    controls
                    preload="metadata"
                  />
                ) : (
                  <img
                    src={item.url}
                    alt={item.name}
                    loading="lazy"
                    className="max-w-full max-h-full object-contain rounded"
                  />
                )}

                <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 border border-white/15 text-[10px] font-oswald uppercase tracking-wider text-white">
                  {item.kind === 'video' ? 'VÍDEO' : item.kind === 'image' ? 'FOTO' : 'MÍDIA'}
                </span>
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-[#EC222C]/25 border border-[#EC222C]/50 text-[10px] font-oswald uppercase tracking-wider text-[#F69315]">
                  {item.category}
                </span>
              </div>

              <div className="p-3.5 border-t border-white/10 flex flex-col flex-1 gap-2 bg-[#0b070a]">
                <h4
                  className="font-oswald uppercase tracking-wider text-xs text-white truncate"
                  title={item.name}
                >
                  {item.name}
                </h4>

                <p
                  className="text-[11px] text-gray-400 font-mono truncate bg-black/50 px-2 py-1 rounded border border-white/5"
                  title={item.url}
                >
                  {item.url}
                </p>

                <div className="flex flex-wrap gap-1">
                  {item.usedIn.slice(0, 2).map((u, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-barlow px-2 py-0.5 rounded bg-white/5 text-gray-300 border border-white/10 truncate max-w-full"
                    >
                      {u}
                    </span>
                  ))}
                </div>

                <div className="mt-auto pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(item.url)}
                    className="flex-1 py-1.5 px-2.5 rounded-lg bg-white/5 hover:bg-[#EC222C] text-white font-oswald text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <i className={`ph ${copiedUrl === item.url ? 'ph-check' : 'ph-copy'} text-sm`}></i>
                    {copiedUrl === item.url ? 'Copiado!' : 'Copiar Link'}
                  </button>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Abrir link em nova aba"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition-colors"
                  >
                    <i className="ph ph-arrow-square-out text-base"></i>
                  </a>

                  {item.driveDocId && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleEditDriveItem(item)}
                        title="Editar link salvo"
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-blue-500/30 text-gray-300 hover:text-white transition-colors cursor-pointer"
                      >
                        <i className="ph ph-pencil-simple text-base"></i>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDriveItem(item)}
                        title="Remover link do Drive"
                        className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500 text-red-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <i className="ph ph-trash text-base"></i>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
