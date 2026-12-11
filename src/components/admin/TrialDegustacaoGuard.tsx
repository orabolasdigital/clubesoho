import React, { useEffect, useMemo, useState } from "react";
import { Crown, LockKey, SignOut, Timer, WhatsappLogo } from "@phosphor-icons/react";

const DAILY_TRIAL_LIMIT_SECONDS = 10 * 60; // 10 minutos por dia
const CONTRACT_WHATSAPP_NUMBER = "5511980295452";
const TRIAL_OWNERS = ["sergio", "evaldo"];

const normalizeKey = (val?: string | null) =>
  String(val || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const getTodayDateKey = (): string => {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === "year")?.value || "2026";
    const m = parts.find((p) => p.type === "month")?.value || "01";
    const d = parts.find((p) => p.type === "day")?.value || "01";
    return `${y}-${m}-${d}`;
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
};

const formatClock = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

interface TrialDegustacaoGuardProps {
  username?: string | null;
  displayName?: string | null;
  onLogout?: () => void;
}

export function TrialDegustacaoGuard({
  username,
  displayName,
  onLogout,
}: TrialDegustacaoGuardProps) {
  const activeIdentifier = useMemo(() => {
    const rawUser =
      username ||
      (typeof window !== "undefined" ? sessionStorage.getItem("adminUsername") : "") ||
      "";
    const rawName =
      displayName ||
      (typeof window !== "undefined" ? sessionStorage.getItem("adminDisplayName") : "") ||
      "";
    const uKey = normalizeKey(rawUser);
    const nKey = normalizeKey(rawName);

    if (
      uKey === "suporte" ||
      uKey === "orabolasdigital" ||
      nKey === "suporte" ||
      nKey === "orabolasdigital"
    ) {
      return null;
    }

    const matched = TRIAL_OWNERS.find((owner) => uKey === owner || nKey === owner);
    return matched || null;
  }, [username, displayName]);

  const [todayKey, setTodayKey] = useState<string>(getTodayDateKey);
  const storageKey = activeIdentifier ? `soho_trial_degustacao_${activeIdentifier}_${todayKey}` : "";

  const [usedSeconds, setUsedSeconds] = useState<number>(() => {
    if (!activeIdentifier || typeof window === "undefined") return 0;
    try {
      const saved = parseInt(localStorage.getItem(`soho_trial_degustacao_${activeIdentifier}_${getTodayDateKey()}`) || "0", 10);
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if (!activeIdentifier) {
      setUsedSeconds(0);
      return;
    }

    const key = `soho_trial_degustacao_${activeIdentifier}_${todayKey}`;
    try {
      const saved = parseInt(localStorage.getItem(key) || "0", 10);
      setUsedSeconds(Number.isFinite(saved) && saved >= 0 ? saved : 0);
    } catch {
      setUsedSeconds(0);
    }

    const interval = window.setInterval(() => {
      const currentDay = getTodayDateKey();
      if (currentDay !== todayKey) {
        setTodayKey(currentDay);
        setUsedSeconds(0);
        return;
      }

      setUsedSeconds((prev) => {
        const next = Math.min(DAILY_TRIAL_LIMIT_SECONDS, prev + 1);
        try {
          localStorage.setItem(key, String(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeIdentifier, todayKey]);

  if (!activeIdentifier) {
    return null;
  }

  const remainingSeconds = Math.max(0, DAILY_TRIAL_LIMIT_SECONDS - usedSeconds);
  const isExpired = remainingSeconds <= 0;
  const ownerDisplay = activeIdentifier === "evaldo" ? "Evaldo" : "Sérgio";
  const whatsappUrl = `https://wa.me/${CONTRACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Olá! Sou ${ownerDisplay} do Clube Soho. Acabei de testar a degustação do Painel de Controles e Balcão PDV e quero contratar o acesso completo!`
  )}`;

  const handleExit = () => {
    if (onLogout) {
      onLogout();
      return;
    }
    try {
      sessionStorage.removeItem("adminAuth");
      sessionStorage.removeItem("adminUsername");
      sessionStorage.removeItem("adminDisplayName");
      sessionStorage.removeItem("adminPassword");
      sessionStorage.removeItem("adminPdvFlow");
      window.dispatchEvent(new Event("adminAuthChange"));
    } catch {
      // ignore
    }
    window.location.href = "/painel";
  };

  return (
    <>
      {/* Indicador discreto do tempo de degustação restante */}
      {!isExpired && (
        <div
          className="fixed bottom-4 left-4 z-[99990] flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#0d080c]/95 border border-[#EC222C]/50 shadow-[0_8px_28px_rgba(0,0,0,0.65)] backdrop-blur-md select-none"
          title="Acesso em modo degustação (10 minutos por dia)"
        >
          <Timer size={18} weight="bold" data-icon-keep="true" className="text-[#F69315] no-icon-grad shrink-0" />
          <div className="flex items-center gap-2 text-xs font-oswald uppercase tracking-wider">
            <span className="text-gray-300">Degustação:</span>
            <span
              className={`font-mono font-bold text-sm ${
                remainingSeconds <= 120 ? "text-[#EC222C] animate-pulse" : "text-white"
              }`}
            >
              {formatClock(remainingSeconds)}
            </span>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 px-2.5 py-1 rounded bg-gradient-to-r from-[#F69315] via-[#EC222C] to-[#C81143] text-white font-oswald font-bold text-[10px] uppercase tracking-widest hover:brightness-110 transition-all no-neon"
          >
            Contrate
          </a>
        </div>
      )}

      {/* Popup bloqueante após 10 minutos diários */}
      {isExpired && (
        <div className="fixed inset-0 z-[999999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-lg rounded-lg bg-[#0b070a] border border-[#EC222C]/60 shadow-[0_0_50px_rgba(236,34,44,0.28)] overflow-hidden">
            {/* Barra superior degradê */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#F69315] via-[#EC222C] to-[#C81143]" />

            <div className="p-7 sm:p-9 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-[#F69315]/20 via-[#EC222C]/20 to-[#C81143]/25 border border-[#EC222C]/50 flex items-center justify-center mb-5">
                <Crown size={34} weight="fill" data-icon-keep="true" className="text-[#F69315] no-icon-grad" />
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#EC222C]/15 border border-[#EC222C]/40 text-[#F69315] font-oswald text-[11px] font-bold uppercase tracking-[0.2em] mb-3">
                <LockKey size={13} weight="bold" data-icon-keep="true" className="text-[#F69315] no-icon-grad" />
                Modo Degustação Diário
              </span>

              <h2 className="font-oswald md:font-alfa font-bold text-2xl sm:text-3xl uppercase tracking-wide bg-gradient-to-r from-[#F69315] via-[#EC222C] to-[#C81143] bg-clip-text text-transparent mb-3">
                Contrate o Acesso Completo
              </h2>

              <p className="font-barlow text-gray-300 text-sm sm:text-base leading-relaxed max-w-md mb-6">
                Olá, <strong className="text-white">{ownerDisplay}</strong>! Seu tempo diário de{" "}
                <strong className="text-white">10 minutos de degustação</strong> do Painel de Controles e Balcão PDV foi concluído por hoje.
                Para liberar o acesso ilimitado e ativar o sistema completo para o Clube Soho, fale agora conosco.
              </p>

              <div className="w-full flex flex-col gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-6 rounded-lg bg-[#25D366] hover:bg-[#20bd5c] text-white font-oswald font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2.5 shadow-[0_6px_24px_rgba(37,211,102,0.35)] transition-all cursor-pointer no-neon"
                >
                  <WhatsappLogo size={22} weight="fill" color="#FFFFFF" data-icon-keep="true" className="text-white no-icon-grad shrink-0" />
                  <span>Contrate Agora pelo WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={handleExit}
                  className="w-full py-3 px-6 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-gray-300 hover:text-white font-oswald font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer no-neon"
                >
                  <SignOut size={16} weight="bold" data-icon-keep="true" className="text-gray-300 no-icon-grad" />
                  <span>Sair da Conta</span>
                </button>
              </div>

              <p className="font-barlow text-[11px] text-gray-500 mt-5">
                Um novo período de degustação de 10 minutos é liberado automaticamente amanhã.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
