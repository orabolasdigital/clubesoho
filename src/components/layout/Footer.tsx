import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useWhatsApp } from '../../hooks/useWhatsApp';
import { BRAND_LOGOS, LINKS, resolveHorizontalWhiteLogo } from '../../data/assets';
import { CLUBE_SOHO_COMPANY_INFO } from '../../data/companyInfo';
import { 
  ShieldCheck, 
  Spiral, 
  Shield, 
  WhatsappLogo, 
  InstagramLogo,
  XLogo,
  TiktokLogo,
  EnvelopeSimple, 
  MapPin, 
  Star 
} from '@phosphor-icons/react';

export function Footer() {
  const [config, setConfig] = useState<any>(null);
  const { config: wppConfig } = useWhatsApp();
  const centralNumber = (wppConfig?.centralNumber && !String(wppConfig.centralNumber).includes('92659') && !String(wppConfig.centralNumber).includes('96351'))
    ? wppConfig.centralNumber
    : '5561981630364';

  useEffect(() => {
    async function loadConfig() {
      try {
        const snap = await getDoc(doc(db, 'settings', 'home_config'));
        if (snap.exists()) {
          setConfig(snap.data());
        }
      } catch (e) {
        console.error("Erro ao carregar footer:", e);
      }
    }
    loadConfig();
  }, []);

  const logoUrl = resolveHorizontalWhiteLogo(config?.footerLogo);

  const hasLegacyDesc = !config?.footerText || config.footerText.includes('Referência internacional em São Paulo como bar naturista') || config.footerText.includes('Cruising Bar de São Paulo');
  const descText = hasLegacyDesc
    ? 'Clube Soho em Brasília - DF: sauna, cruising bar, karaokê, bingo recreativo, DJs, massagens e interativos todos os dias, só para homens 18+. Ambiente seguro, climatizado e com discrição absoluta.'
    : config.footerText;

  const address = (config?.footerAddress && !String(config.footerAddress).includes('Santa Isabel'))
    ? config.footerAddress
    : CLUBE_SOHO_COMPANY_INFO.enderecoMatriz;
  const email = (config?.footerEmail && !String(config.footerEmail).includes('upgradeclub') && !String(config.footerEmail).includes('contato@clubesoho'))
    ? config.footerEmail
    : 'sohoclube@gmail.com';
  const whatsappFormatted = '+55 61 98163-0364';
  const googleReviewUrl = LINKS.googleReviews;

  const handleOpenCookiePreferences = (e: React.MouseEvent) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('openCookiePreferences'));
  };

  const handleOpenWhatsAppWidget = (e: React.MouseEvent) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('openWhatsAppWidget'));
  };

  const schemaOrg = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Clube Soho",
    "image": BRAND_LOGOS.squareColor,
    "telephone": "+5561981630364",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "SCS QD 5 BLOCO A | LOJA 18 | ED NICOLAS CAMINHA",
      "addressLocality": "Brasília",
      "addressRegion": "DF",
      "postalCode": "70305-919",
      "addressCountry": "BR"
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Sunday", "Monday", "Tuesday"],
        "opens": "15:00",
        "closes": "22:00"
      },
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Wednesday", "Thursday", "Friday"],
        "opens": "15:00",
        "closes": "00:00"
      },
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Saturday"],
        "opens": "15:00",
        "closes": "02:00"
      }
    ],
    "sameAs": [
      LINKS.instagram,
      LINKS.x,
      LINKS.tiktok
    ]
  };

  return (
    <footer className="rg-footer relative text-gray-300 font-barlow border-t border-white/10 pb-20 md:pb-0 overflow-hidden">
      <script type="application/ld+json">
        {JSON.stringify(schemaOrg)}
      </script>

      {/* Linha de brilho neon superior Clube Soho (Roxo -> Rosa Queimado -> Vermelho Fogo) */}
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#49286E] via-[#C81143] to-[#EC222C] opacity-95 shadow-[0_0_18px_rgba(236,34,44,0.65)]" />

      {/* Container Principal dos Módulos */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8 items-stretch">
          
          {/* ================= MÓDULO 1: MARCA, DESCRIÇÃO, CNPJ E PRIVACIDADE (COL 1-4) ================= */}
          <div className="lg:col-span-4 flex flex-col justify-between h-full">
            <div className="space-y-4">
              <Link to="/" aria-label="Página Inicial Clube Soho" className="inline-block">
                <img 
                  src={logoUrl} 
                  alt="Clube Soho Logo" 
                  className="h-12 md:h-14 object-contain" 
                  loading="lazy" 
                  decoding="async" 
                />
              </Link>

              <p className="text-gray-400 text-xs md:text-sm leading-relaxed pr-2">
                {descText}
              </p>
            </div>

            {/* Box Privacidade & LGPD no lado esquerdo perfeitamente alinhado na base */}
            <div className="mt-auto pt-4">
              <div className="p-3.5 rounded-lg bg-white/[0.02] border border-white/10 w-full">
                <div className="flex items-center gap-2 text-[#d10a0a] text-xs font-semibold mb-1">
                  <Shield size={16} weight="regular" className="shrink-0 text-[#d10a0a]" />
                  <span>Privacidade &amp; LGPD</span>
                </div>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Seus dados cadastrais e de acesso são tratados exclusivamente sob sigilo comercial e discrição.
                </p>
              </div>
            </div>
          </div>

          {/* ================= MÓDULO CENTRAL: NAVEGAÇÃO + SERVIÇOS + REDES SOCIAIS (COL 5-9) ================= */}
          <div className="lg:col-span-5 flex flex-col justify-between h-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Sub-coluna NAVEGAÇÃO */}
              <div className="flex flex-col">
                <h4 className="font-oswald text-xs md:text-sm uppercase font-bold text-white tracking-widest mb-4">
                  NAVEGAÇÃO
                </h4>
                <ul className="space-y-2 text-xs md:text-sm">
                  <li>
                    <Link to="/sobre" className="flex items-center text-gray-400 hover:text-[#d10a0a] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#d10a0a] transition-colors font-mono">&gt;</span>
                      <span>O Clube</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/agenda" className="flex items-center text-gray-400 hover:text-[#d10a0a] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#d10a0a] transition-colors font-mono">&gt;</span>
                      <span>Agenda</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/galeria" className="flex items-center text-gray-400 hover:text-[#d10a0a] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#d10a0a] transition-colors font-mono">&gt;</span>
                      <span>Galeria</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/regras" className="flex items-center text-gray-400 hover:text-[#d10a0a] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#d10a0a] transition-colors font-mono">&gt;</span>
                      <span>Regras</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/promocoes" className="flex items-center text-[#d10a0a] font-bold hover:brightness-125 transition-colors group">
                      <span className="text-[#d10a0a] mr-1.5 font-mono">&gt;</span>
                      <span>Promoções</span>
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Sub-coluna SERVIÇOS */}
              <div className="flex flex-col">
                <h4 className="font-oswald text-xs md:text-sm uppercase font-bold text-white tracking-widest mb-4">
                  SERVIÇOS
                </h4>
                <ul className="space-y-2 text-xs md:text-sm">
                  <li>
                    <Link to="/cardapio" className="flex items-center text-gray-400 hover:text-[#d10a0a] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#d10a0a] transition-colors font-mono">&gt;</span>
                      <span>Cardápio</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/massagem" className="flex items-center text-gray-400 hover:text-[#d10a0a] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#d10a0a] transition-colors font-mono">&gt;</span>
                      <span>Massagem</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/locacao" className="flex items-center text-gray-400 hover:text-[#d10a0a] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#d10a0a] transition-colors font-mono">&gt;</span>
                      <span>Locação</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/interativos" className="flex items-center text-gray-400 hover:text-[#d10a0a] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#d10a0a] transition-colors font-mono">&gt;</span>
                      <span>Interativos</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/loja" className="flex items-center text-gray-400 hover:text-[#d10a0a] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#d10a0a] transition-colors font-mono">&gt;</span>
                      <span>Loja</span>
                    </Link>
                  </li>
                </ul>
              </div>

            </div>

            {/* Badges de Redes Sociais na Coluna do Meio (Instagram, Twitter/X e TikTok) */}
            <div className="flex flex-wrap gap-2 pt-4 mt-auto border-t border-white/10">
              <a 
                href={LINKS.instagram} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="neon-btn-outline flex items-center gap-1.5 px-3.5 py-1.5 text-xs text-white font-medium"
                aria-label="Instagram do Clube Soho"
              >
                <InstagramLogo size={15} weight="regular" className="text-[#EC222C] shrink-0" />
                <span>Instagram</span>
              </a>
              <a 
                href={LINKS.x} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="neon-btn-outline flex items-center gap-1.5 px-3.5 py-1.5 text-xs text-white font-medium"
                aria-label="Twitter / X do Clube Soho"
              >
                <XLogo size={15} weight="regular" className="text-[#EC222C] shrink-0" />
                <span>Twitter / X</span>
              </a>
              <a 
                href={LINKS.tiktok} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="neon-btn-outline flex items-center gap-1.5 px-3.5 py-1.5 text-xs text-white font-medium"
                aria-label="TikTok do Clube Soho"
              >
                <TiktokLogo size={15} weight="regular" className="text-[#EC222C] shrink-0" />
                <span>TikTok</span>
              </a>
            </div>
          </div>

          {/* ================= MÓDULO 3: CANAIS DE ATENDIMENTO (COL 10-12) ================= */}
          <div className="lg:col-span-3 flex flex-col justify-between h-full space-y-3.5">
            <h4 className="font-oswald text-xs md:text-sm uppercase font-bold text-white tracking-widest mb-1">
              CANAIS DE ATENDIMENTO
            </h4>

            {/* 1. Número de WhatsApp */}
            <button
              type="button"
              onClick={handleOpenWhatsAppWidget}
              className="flex items-start gap-3 text-left group cursor-pointer focus:outline-none"
              title="Abrir atendimento no WhatsApp"
              aria-label="Abrir formulário de atendimento no WhatsApp"
            >
              <div className="w-8 h-8 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0 mt-0.5 group-hover:border-[#C81143]/70 transition-colors">
                <WhatsappLogo size={18} weight="regular" className="text-[#EC222C] group-hover:scale-110 transition-transform" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider leading-tight group-hover:text-gray-400 transition-colors">
                  WHATSAPP
                </span>
                <span className="text-white text-xs md:text-sm font-semibold group-hover:text-[#d10a0a] transition-colors">
                  {whatsappFormatted}
                </span>
              </div>
            </button>

            {/* 2. E-mail */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <EnvelopeSimple size={18} weight="regular" className="text-[#d10a0a]" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider leading-tight">
                  E-MAIL
                </span>
                <a 
                  href={`mailto:${email}`} 
                  className="text-white text-xs md:text-sm font-semibold hover:text-[#d10a0a] transition-colors lowercase"
                >
                  {email}
                </a>
              </div>
            </div>

            {/* 3. Endereço */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <MapPin size={18} weight="regular" className="text-[#d10a0a]" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider leading-tight">
                  ENDEREÇO
                </span>
                <span className="text-gray-300 text-xs leading-relaxed">
                  SCS Qd. 5, Bloco A, Loja 18
                  <br />
                  Ed. Nicolas Caminha — Brasília/DF
                </span>
              </div>
            </div>

            {/* 4. Avaliação */}
            <div className="flex items-start gap-3 pt-0.5">
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <Star size={18} weight="regular" className="text-[#d10a0a]" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider leading-tight">
                  AVALIAÇÃO
                </span>
                <a 
                  href={googleReviewUrl} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="text-white text-xs md:text-sm font-semibold hover:text-[#d10a0a] transition-colors"
                >
                  Deixe sua avaliação
                </a>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* ================= BARRA DE COPYRIGHT E TERMOS (INTERMEDIÁRIA) ================= */}
      <div className="border-t border-white/10 py-4 px-4 bg-[#090509]/80">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-gray-400 font-barlow text-center md:text-left">
          <div>
            <span>© {new Date().getFullYear()} CLUBE SOHO — {CLUBE_SOHO_COMPANY_INFO.razaoSocial} | CNPJ: {CLUBE_SOHO_COMPANY_INFO.cnpj} • Brasília, DF (+18).</span>
          </div>
          <div className="flex items-center gap-3 text-gray-400 text-xs flex-wrap justify-center">
            <button 
              type="button"
              onClick={handleOpenCookiePreferences}
              className="hover:text-white transition-colors cursor-pointer underline underline-offset-2"
            >
              Preferências de cookies
            </button>
            <span className="text-gray-600">•</span>
            <Link to="/privacidade" className="hover:text-white transition-colors">
              Privacidade &amp; LGPD
            </Link>
            <span className="text-gray-600">•</span>
            <Link to="/politicas" className="hover:text-white transition-colors">
              Políticas do Clube
            </Link>
          </div>
        </div>
      </div>

      {/* ================= BARRA FINAL: PROTEÇÃO ANTICÓPIA E DESENVOLVEDOR (LINHA ÚNICA) ================= */}
      <div className="border-t border-white/5 py-3 px-4 bg-[#020309]/85">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-2 lg:gap-4 text-gray-400 text-[10px] sm:text-[11px] font-barlow tracking-normal">
          <div className="flex items-center gap-1.5 min-w-0 whitespace-nowrap">
            <ShieldCheck size={14} weight="bold" className="text-emerald-400 shrink-0" />
            <span className="whitespace-nowrap">Site protegido contra cópia e uso indevido (Lei Federal nº 9.610/98).</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0 whitespace-nowrap">
            <Spiral size={14} weight="bold" className="text-sky-400 shrink-0" />
            <span className="whitespace-nowrap">
              Desenvolvido por{' '}
              <a 
                href="https://www.orabolasdigital.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-gray-300 hover:text-[#d10a0a] underline underline-offset-2 transition-colors inline font-medium"
              >
                @orabolasdigital
              </a>{' '}
              • Propriedade intelectual protegida.
            </span>
          </div>
        </div>
      </div>

    </footer>
  );
}
