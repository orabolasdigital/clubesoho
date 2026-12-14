import React, { useEffect, useMemo, useState } from 'react';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { StoreCheckoutModal } from '../components/StoreCheckoutModal';
import { PromoBannerRenderer } from '../components/PromoBannerRenderer';
import { SEO } from '../components/seo/SEO';
import {
  STORE_EXAMPLE_PRODUCTS,
  belongsToStoreGroup,
  isStoreProductRecord,
  resolveStoreProductImage,
  seedStoreExampleProductsIfNeeded
} from '../data/officialStoreCatalog';
import {
  ShoppingBag,
  ShoppingCart,
  MagnifyingGlass,
  Plus,
  Minus,
  Trash,
  X,
  Package,
  ArrowRight,
  Check,
  Storefront,
  WhatsappLogo
} from '@phosphor-icons/react';
import { useWhatsApp } from '../hooks/useWhatsApp';

interface StoreCatalogProduct {
  id: string;
  nome: string;
  descricao?: string;
  categoria?: string;
  embalagem?: string;
  especificacao?: string;
  variacoes?: string;
  venda: number;
  imagem?: string;
  image?: string;
  imagemPDV?: string;
  images?: string[];
  estoqueAtual?: number;
  tipo_produto?: string;
  grupo?: string;
  ativo?: boolean;
  oculto?: boolean;
  status?: string;
  showOnSite?: boolean;
  deletedPlaceholder?: boolean;
}

interface CartItem {
  cartKey: string;
  id: string;
  name: string;
  title: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  image: string;
}

export function Loja() {
  const { config: wppConfig } = useWhatsApp();
  const wppNum = (wppConfig?.centralNumber || '5561981630364').replace(/\D/g, '');
  const [loading, setLoading] = useState(true);
  const [storeConfig, setStoreConfig] = useState<any>(null);
  const [shippingConfig, setShippingConfig] = useState<any>(null);
  const [products, setProducts] = useState<StoreCatalogProduct[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchStoreData();
  }, []);

  const fetchStoreData = async () => {
    try {
      const [configSnap, shippingSnap, produtosSnap, lojaSnap] = await Promise.all([
        getDoc(doc(db, 'system_settings', 'store-config')),
        getDoc(doc(db, 'system_settings', 'store_shipping')),
        getDocs(collection(db, 'pdv_produtos')),
        getDocs(collection(db, 'loja'))
      ]);

      const configData = configSnap.exists() ? configSnap.data() : {};
      if (configSnap.exists()) {
        setStoreConfig(configData);
      }

      if (shippingSnap.exists() && shippingSnap.data().shipping) {
        setShippingConfig(shippingSnap.data().shipping);
      }

      const lojaMap = new Map<string, StoreCatalogProduct & { updatedAt?: number }>();
      lojaSnap.docs.forEach(d => {
        if (d.id === '_schema_init' || d.id === '_init') return;
        const raw = d.data() as any;
        if (!raw || raw.deletedPlaceholder || !raw.nome) return;
        lojaMap.set(d.id, {
          id: d.id,
          ...raw,
          grupo: raw.grupo || '/loja',
          ativo: raw.ativo ?? true,
          showOnSite: raw.showOnSite ?? true
        });
      });

      const mergedMap = new Map<string, StoreCatalogProduct & { updatedAt?: number }>();
      lojaMap.forEach((item, id) => {
        mergedMap.set(id, item);
      });

      produtosSnap.docs.forEach(d => {
        const item = { id: d.id, ...(d.data() as any) } as StoreCatalogProduct & { updatedAt?: number };
        if (!belongsToStoreGroup(item) && !lojaMap.has(d.id)) return;
        if (item.deletedPlaceholder) {
          mergedMap.delete(d.id);
          return;
        }
        const existingLoja = mergedMap.get(d.id);
        if (!existingLoja || Number(item.updatedAt || 0) >= Number(existingLoja.updatedAt || 0)) {
          mergedMap.set(d.id, item);
        }
      });

      let loadedProducts: StoreCatalogProduct[];
      if (mergedMap.size === 0) {
        if (configData?.examplesSeeded !== true) {
          void seedStoreExampleProductsIfNeeded();
        }
        loadedProducts = STORE_EXAMPLE_PRODUCTS as StoreCatalogProduct[];
      } else {
        loadedProducts = Array.from(mergedMap.values())
          .filter(p => isStoreProductRecord(p))
          .sort((a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR'));
      }

      setProducts(loadedProducts);

      const initialVariants: Record<string, string> = {};
      loadedProducts.forEach(p => {
        const opts = parseVariants(p.variacoes);
        if (opts.length > 0) {
          initialVariants[p.id] = opts[0];
        }
      });
      setSelectedVariants(initialVariants);
    } catch (err) {
      console.error('Erro ao carregar loja:', err);
    } finally {
      setLoading(false);
    }
  };

  const parseVariants = (raw?: string): string[] => {
    if (!raw || typeof raw !== 'string') return [];
    return raw
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
  };

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(
        products
          .map(p => (p.categoria || '').trim())
          .filter(c => c && c.toLowerCase() !== 'loja')
      )
    );
    return cats.length > 0 ? ['Todos', ...cats] : [];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter(p => {
      if (selectedCategory !== 'Todos' && (p.categoria || '').trim() !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        (p.nome || '').toLowerCase().includes(q) ||
        (p.descricao || '').toLowerCase().includes(q) ||
        (p.categoria || '').toLowerCase().includes(q)
      );
    });
  }, [products, selectedCategory, searchTerm]);

  const handleAddToCart = (product: StoreCatalogProduct, openCartDrawer = false) => {
    const variants = parseVariants(product.variacoes);
    const chosenVariant = variants.length > 0
      ? selectedVariants[product.id] || variants[0]
      : (product.embalagem || product.especificacao || 'Padrão');

    const cartKey = `${product.id}__${chosenVariant}`;
    const img = resolveStoreProductImage(product);
    const displayName = variants.length > 0 ? `${product.nome} (${chosenVariant})` : product.nome;

    setCart(prev => {
      const existing = prev.find(item => item.cartKey === cartKey);
      if (existing) {
        return prev.map(item =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: product.id,
          name: displayName,
          title: displayName,
          price: Number(product.venda || 0),
          quantity: 1,
          size: chosenVariant,
          color: '',
          image: img
        }
      ];
    });

    setAddedFeedbackId(product.id);
    setTimeout(() => {
      setAddedFeedbackId(curr => (curr === product.id ? null : curr));
    }, 1500);

    if (openCartDrawer) {
      setIsCartOpen(true);
    }
  };

  const updateCartQuantity = (cartKey: string, delta: number) => {
    setCart(prev =>
      prev
        .map(item =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart(prev => prev.filter(item => item.cartKey !== cartKey));
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (loading) {
    return (
      <div className="w-full flex-grow flex items-center justify-center bg-rg-black text-[#EC222C] font-alfa text-xl uppercase animate-pulse pt-32 pb-32">
        Carregando Loja...
      </div>
    );
  }

  return (
    <div className="w-full flex-grow flex flex-col items-center bg-rg-black min-h-[75vh] loja-primary-font pt-24 md:pt-28">
      <SEO
        title={storeConfig?.seoTitle || 'Loja | Clube Soho'}
        description={storeConfig?.seoDescription || 'Produtos exclusivos disponíveis na loja do Clube Soho em Brasília.'}
        keywords={storeConfig?.seoKeywords || 'loja clube soho, produtos clube soho, sex shop brasília'}
        noindex={storeConfig?.seoNoindex}
        ogTitle={storeConfig?.ogTitle || 'Loja | Clube Soho'}
        ogDescription={storeConfig?.ogDescription}
        image={storeConfig?.seoImage}
      />

      <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-8">
        <PromoBannerRenderer page="loja" position="top" />
      </div>

      {/* ÁREA PRINCIPAL DOS PRODUTOS */}
      <section className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 pt-6 pb-24 flex-grow">
        {/* AVISO DE COMPRA ONLINE + RETIRADA NA LOJA */}
        <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-[#1f060e] via-[#12060c] to-[#0a060d] border border-[#EC222C]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#EC222C]/20 border border-[#EC222C]/50 flex items-center justify-center shrink-0">
              <Storefront size={22} weight="fill" className="text-[#F69315]" />
            </div>
            <div>
              <h1 className="font-alfa text-base md:text-lg text-white uppercase tracking-wide leading-tight">
                Compre Online e Retire na Loja
              </h1>
              <p className="font-barlow text-xs md:text-sm text-gray-300">
                Escolha seus produtos, pague online com Pix ou Cartão e retire diretamente no balcão do Clube Soho.
              </p>
            </div>
          </div>
          {cartCount > 0 && (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="shrink-0 bg-[#d10a0a] hover:bg-[#b00808] text-white font-oswald text-xs uppercase tracking-widest font-bold px-4 py-2.5 rounded-[10px] transition-colors flex items-center gap-2 cursor-pointer"
            >
              <ShoppingCart size={16} weight="fill" />
              <span>Carrinho ({cartCount})</span>
            </button>
          )}
        </div>

        {products.length === 0 ? (
          <div className="w-full min-h-[36vh]" />
        ) : (
          <div className="space-y-6">
            {/* FILTROS & BUSCA QUANDO HÁ PRODUTOS */}
            {(categories.length > 0 || products.length >= 4) && (
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-white/10 pb-5">
                {categories.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {categories.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 rounded-lg font-oswald text-xs uppercase tracking-widest transition-all cursor-pointer border ${
                          selectedCategory === cat
                            ? 'bg-[#d10a0a] border-[#d10a0a] text-white font-bold'
                            : 'bg-[#02040a] border-white/15 text-gray-300 hover:border-white/40 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div />
                )}

                {products.length >= 4 && (
                  <div className="relative w-full md:w-72">
                    <MagnifyingGlass size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      placeholder="Buscar produto..."
                      className="w-full bg-[#02040a] border border-white/15 focus:border-[#d10a0a] rounded-lg pl-10 pr-8 py-2.5 text-sm text-white placeholder-gray-500 outline-none font-barlow"
                    />
                    {searchTerm && (
                      <button
                        type="button"
                        onClick={() => setSearchTerm('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-xs font-bold cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* GRID DE BOXES DE PRODUTOS */}
            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center text-gray-400 font-barlow">
                Nenhum produto encontrado para este filtro.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
                {filteredProducts.map(product => {
                  const imgUrl = resolveStoreProductImage(product);
                  const secondaryImgUrl = Array.isArray(product.images) && product.images.length > 1
                    ? product.images.find((u) => u && u !== imgUrl && !u.includes('02c8e0_827767fb2fad49289a2f2533ed345909')) || ''
                    : '';
                  const variants = parseVariants(product.variacoes);
                  const isOutOfStock = product.estoqueAtual !== undefined && Number(product.estoqueAtual) <= 0;
                  const chosenVariant = variants.length > 0
                    ? selectedVariants[product.id] || variants[0]
                    : (product.embalagem || product.especificacao || 'Padrão');
                  const encomendaMsg = `Olá! Tenho interesse no item "${product.nome}"${chosenVariant ? ` (Opção: ${chosenVariant})` : ''} da Loja do Clube Soho.`;
                  const encomendaUrl = `https://wa.me/${wppNum}?text=${encodeURIComponent(encomendaMsg)}`;
                  const spec = product.embalagem || product.especificacao || '';
                  const showSpec = spec && spec.toLowerCase() !== 'unidade' && spec.toLowerCase() !== (product.categoria || '').toLowerCase();
                  const isAdded = addedFeedbackId === product.id;

                  return (
                    <article
                      key={product.id}
                      className="bg-[#02040a] border border-white/15 hover:border-[#C81143]/70 rounded-[14px] overflow-hidden flex flex-col justify-between transition-all duration-300 group shadow-lg"
                    >
                      {/* IMAGEM DO PRODUTO */}
                      <div>
                        <div className="relative aspect-square w-full bg-[#0d0d12] overflow-hidden border-b border-white/10">
                          {imgUrl ? (
                            <>
                              <img
                                src={imgUrl}
                                alt={product.nome}
                                loading="lazy"
                                className={`w-full h-full object-cover transition-all duration-500 ${secondaryImgUrl ? 'group-hover:opacity-0' : 'group-hover:scale-105'}`}
                                referrerPolicy="no-referrer"
                              />
                              {secondaryImgUrl && (
                                <img
                                  src={secondaryImgUrl}
                                  alt={`${product.nome} - detalhe`}
                                  loading="lazy"
                                  className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                                  referrerPolicy="no-referrer"
                                />
                              )}
                            </>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-600">
                              <Package size={42} weight="duotone" />
                            </div>
                          )}

                          {product.categoria && product.categoria.toLowerCase() !== 'loja' && (
                            <span className="absolute top-2.5 left-2.5 bg-black/80 backdrop-blur-sm border border-white/15 text-gray-100 font-oswald text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-md max-w-[78%] truncate">
                              {product.categoria}
                            </span>
                          )}

                          {isOutOfStock && (
                            <span className="absolute top-2.5 right-2.5 bg-zinc-900/95 border border-white/20 text-zinc-300 font-oswald text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                              Esgotado
                            </span>
                          )}
                        </div>

                        {/* DETALHES DO PRODUTO */}
                        <div className="p-3.5 space-y-2 text-left">
                          <h2 className="font-alfa font-normal text-sm md:text-[15px] text-white uppercase tracking-wide leading-snug line-clamp-2 min-h-[2.4rem]">
                            {product.nome}
                          </h2>

                          {showSpec && (
                            <p className="font-oswald text-[10px] uppercase tracking-wider text-gray-400">
                              {spec}
                            </p>
                          )}

                          {product.descricao && (
                            <p className="font-barlow text-xs text-gray-400 leading-relaxed line-clamp-2">
                              {product.descricao}
                            </p>
                          )}

                          {variants.length > 0 && (
                            <div className="pt-1 space-y-1">
                              <span className="block font-oswald text-[9px] uppercase tracking-widest text-gray-400">
                                Opção:
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {variants.map(opt => {
                                  const activeOpt = (selectedVariants[product.id] || variants[0]) === opt;
                                  return (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() =>
                                        setSelectedVariants(prev => ({ ...prev, [product.id]: opt }))
                                      }
                                      className={`px-2 py-0.5 rounded text-[10px] font-oswald uppercase tracking-wider border transition-colors cursor-pointer ${
                                        activeOpt
                                          ? 'bg-[#d10a0a] border-[#d10a0a] text-white font-bold'
                                          : 'bg-black/60 border-white/15 text-gray-300 hover:border-white/40'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* PREÇO + COMPRA ONLINE + RETIRADA NA LOJA */}
                      <div className="px-3.5 pb-3.5 pt-2.5 border-t border-white/10 flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-oswald text-lg md:text-xl font-bold text-white">
                            R$ {Number(product.venda || 0).toFixed(2).replace('.', ',')}
                          </span>
                          <span className="inline-flex items-center gap-1 font-oswald text-[9px] uppercase tracking-wider text-emerald-400">
                            <Storefront size={12} weight="fill" />
                            <span>Retira na loja</span>
                          </span>
                        </div>

                        {isOutOfStock ? (
                          <a
                            href={encomendaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2.5 px-3 rounded-[10px] font-oswald text-[11px] uppercase tracking-wider font-bold bg-zinc-900 border border-white/15 hover:border-[#EC222C] text-white transition-all flex items-center justify-center gap-1.5"
                          >
                            <WhatsappLogo size={14} weight="fill" color="#FFFFFF" />
                            <span>Encomendar</span>
                          </a>
                        ) : (
                          <div className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleAddToCart(product, true)}
                              className="w-full py-2.5 px-3 rounded-[10px] font-oswald text-[11px] uppercase tracking-wider font-bold bg-[#d10a0a] hover:bg-[#b00808] text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <ShoppingBag size={14} weight="fill" />
                              <span>Comprar Online</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleAddToCart(product, false)}
                              className={`w-full py-2 px-3 rounded-[10px] font-oswald text-[10px] uppercase tracking-wider font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                isAdded
                                  ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                                  : 'bg-black/60 border-white/15 hover:border-white/40 text-gray-200 hover:text-white'
                              }`}
                            >
                              {isAdded ? (
                                <>
                                  <Check size={13} weight="bold" />
                                  <span>Adicionado!</span>
                                </>
                              ) : (
                                <>
                                  <ShoppingCart size={13} weight="bold" />
                                  <span>+ Carrinho</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* BARRA FLUTUANTE DO CARRINHO */}
      {cartCount > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl">
          <div className="bg-[#050812] border border-[#d10a0a] rounded-xl px-5 py-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.9)] flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-lg bg-[#d10a0a] text-white flex items-center justify-center shrink-0">
                <ShoppingCart size={20} weight="fill" />
              </div>
              <div>
                <div className="font-oswald text-xs uppercase tracking-widest text-gray-300">
                  {cartCount} {cartCount === 1 ? 'item no carrinho' : 'itens no carrinho'}
                </div>
                <div className="font-oswald text-lg font-bold text-white">
                  R$ {cartTotal.toFixed(2).replace('.', ',')}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="bg-[#d10a0a] hover:bg-[#b00808] text-white font-oswald text-xs uppercase tracking-widest font-bold px-5 py-3 rounded-[10px] transition-colors flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>Ver Carrinho</span>
              <ArrowRight size={15} weight="bold" />
            </button>
          </div>
        </div>
      )}

      {/* GAVETA DO CARRINHO */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-[#050812] border-l border-white/15 h-full flex flex-col text-white">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingCart size={20} className="text-[#d10a0a]" weight="fill" />
                <h3 className="font-alfa font-normal text-lg uppercase tracking-wider">Seu Carrinho</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center text-gray-400 font-barlow py-12">
                  Seu carrinho está vazio.
                </div>
              ) : (
                cart.map(item => (
                  <div
                    key={item.cartKey}
                    className="bg-black/60 border border-white/10 rounded-xl p-3.5 flex items-center gap-3.5"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg border border-white/10 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg border border-white/10 bg-zinc-900 flex items-center justify-center text-gray-600 shrink-0">
                        <Package size={24} />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <h4 className="font-alfa font-normal text-sm text-white uppercase truncate">
                        {item.name}
                      </h4>
                      <div className="font-oswald text-sm text-[#d10a0a] font-bold mt-0.5">
                        R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                      </div>

                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartKey, -1)}
                          className="w-7 h-7 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="font-mono text-xs px-1">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartKey, 1)}
                          className="w-7 h-7 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartKey)}
                      className="text-gray-500 hover:text-red-400 p-1.5 cursor-pointer"
                      title="Remover"
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-white/10 space-y-4 bg-black/60">
                <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-barlow">
                  <Storefront size={16} weight="fill" className="shrink-0" />
                  <span>Pague online e retire seu pedido diretamente no balcão do Clube Soho.</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-oswald text-xs uppercase tracking-widest text-gray-400">
                    Total
                  </span>
                  <span className="font-oswald text-2xl font-bold text-white">
                    R$ {cartTotal.toFixed(2).replace('.', ',')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="w-full bg-[#d10a0a] hover:bg-[#b00808] text-white font-oswald text-sm uppercase tracking-widest font-bold py-3.5 px-6 rounded-[10px] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Pagar Online e Retirar na Loja</span>
                  <ArrowRight size={16} weight="bold" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT */}
      {isCheckoutOpen && (
        <StoreCheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          cartItems={cart}
          shippingConfig={shippingConfig}
          onClearCart={() => {
            setCart([]);
            setIsCheckoutOpen(false);
          }}
        />
      )}
    </div>
  );
}
