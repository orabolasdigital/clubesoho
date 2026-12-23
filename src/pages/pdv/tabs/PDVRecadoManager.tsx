import React, { useEffect, useMemo, useState } from 'react';
import {
  BellRinging,
  CalendarBlank,
  CheckCircle,
  Clock,
  FloppyDisk,
  Power,
  Sparkle,
  Warning,
  ArrowLeft,
} from '@phosphor-icons/react';
import { adminGet, adminSave } from '../../../utils/adminApi';
import { MaintenanceNoticeBox } from '../../../components/home/MaintenanceNoticeBox';

export interface RecadoConfig {
  enabled: boolean;
  theme: 'amber' | 'red';
  mode: 'always' | 'days_of_week' | 'dates';
  activatedAt: string;
  startsAt: string;
  expiresAt: string;
  durationHours: number;
  badgeDate: string;
  badgeStatus: string;
  title: string;
  highlightWord: string;
  subtitle: string;
  message: string;
  agendaButtonText: string;
  agendaUrl: string;
  whatsappButtonText: string;
  whatsappNumber: string;
  footerLine1: string;
  footerLine2: string;
  bgImage: string;
}

const DEFAULT_RECADO: RecadoConfig = {
  enabled: false,
  theme: 'amber',
  mode: 'always',
  activatedAt: '',
  startsAt: '',
  expiresAt: '',
  durationHours: 24,
  badgeDate: 'COMUNICADO • CLUBE SOHO',
  badgeStatus: 'AVISO IMPORTANTE',
  title: 'CLUBE EM',
  highlightWord: 'COMUNICADO',
  subtitle: 'PROGRAMAÇÃO ESPECIAL',
  message:
    'Informamos uma atualização temporária na nossa programação. Acompanhe os horários e novidades pelos nossos canais oficiais.',
  agendaButtonText: 'VER PRÓXIMA AGENDA →',
  agendaUrl: '/agenda',
  whatsappButtonText: 'CANAL / WHATSAPP OFICIAL',
  whatsappNumber: '+5561981630364',
  footerLine1: 'CLUBE SOHO BRASÍLIA • SCS QD 5 BL A LJ 18',
  footerLine2: 'ACOMPANHE AS ATUALIZAÇÕES PELO WHATSAPP OFICIAL',
  bgImage: '',
};

interface RecadoPreset {
  id: string;
  label: string;
  description: string;
  defaultHours: number;
  data: Partial<RecadoConfig>;
}

const RECADO_PRESETS: RecadoPreset[] = [
  {
    id: 'manutencao',
    label: 'Manutenção do Espaço',
    description: 'Pausa rápida para melhorias e manutenção estrutural.',
    defaultHours: 24,
    data: {
      theme: 'amber',
      badgeDate: 'COMUNICADO • MANUTENÇÃO',
      badgeStatus: 'CLUBE EM MANUTENÇÃO',
      title: 'ESPAÇO EM',
      highlightWord: 'MANUTENÇÃO',
      subtitle: 'MELHORIAS PARA VOCÊ',
      message:
        'Estamos realizando uma manutenção programada na estrutura do Clube Soho para entregar ainda mais conforto e qualidade. Em breve retomaremos a programação normal.',
      agendaButtonText: 'VER PRÓXIMA AGENDA →',
      agendaUrl: '/agenda',
      whatsappButtonText: 'CANAL / WHATSAPP OFICIAL',
      footerLine1: 'MANUTENÇÃO PREVENTIVA • CLUBE SOHO BRASÍLIA',
      footerLine2: 'ACOMPANHE A RETOMADA NO WHATSAPP OFICIAL',
    },
  },
  {
    id: 'recesso',
    label: 'Recesso de Fim de Ano',
    description: 'Aviso de recesso com datas de pausa e retorno.',
    defaultHours: 24 * 7,
    data: {
      theme: 'amber',
      badgeDate: 'COMUNICADO • 24/12 E 31/12',
      badgeStatus: 'CLUBE EM RECESSO',
      title: 'CLUBE EM',
      highlightWord: 'RECESSO',
      subtitle: 'PAUSA DE FIM DE ANO',
      message:
        'Estaremos em recesso temporário neste período de festas. Retornaremos em breve com a programação completa e notificaremos a todos pelos nossos canais oficiais.',
      agendaButtonText: 'VER PRÓXIMA AGENDA →',
      agendaUrl: '/agenda',
      whatsappButtonText: 'CANAL / WHATSAPP OFICIAL',
      footerLine1: 'PROGRAMAÇÃO ESPECIAL DE FIM DE ANO',
      footerLine2: 'ACOMPANHE A RETOMADA NOS CANAIS OFICIAIS',
    },
  },
  {
    id: 'ferias',
    label: 'Férias Coletivas',
    description: 'Comunicado de férias com previsão de retorno.',
    defaultHours: 24 * 15,
    data: {
      theme: 'amber',
      badgeDate: 'COMUNICADO • FÉRIAS',
      badgeStatus: 'PAUSA PROGRAMADA',
      title: 'ESTAMOS DE',
      highlightWord: 'FÉRIAS',
      subtitle: 'RETORNO EM BREVE',
      message:
        'Nossa equipe está em período de férias coletivas para recarregar as energias e preparar novidades. Voltamos em breve com a agenda normal.',
      agendaButtonText: 'VER PRÓXIMA AGENDA →',
      agendaUrl: '/agenda',
      whatsappButtonText: 'CANAL / WHATSAPP OFICIAL',
      footerLine1: 'FÉRIAS COLETIVAS • CLUBE SOHO BRASÍLIA',
      footerLine2: 'AGUARDAMOS VOCÊ NA REABERTURA!',
    },
  },
  {
    id: 'fechamento',
    label: 'Fechamento Temporário',
    description: 'Aviso urgente de fechamento hoje ou por alguns dias.',
    defaultHours: 24,
    data: {
      theme: 'red',
      badgeDate: 'COMUNICADO URGENTE',
      badgeStatus: 'FECHADO TEMPORARIAMENTE',
      title: 'FECHAMENTO',
      highlightWord: 'TEMPORÁRIO',
      subtitle: 'SEM EVENTOS NO MOMENTO',
      message:
        'Por motivos operacionais, o Clube Soho estará temporariamente fechado neste período. Assim que normalizarmos o atendimento, avisaremos pelos nossos canais oficiais.',
      agendaButtonText: 'VER PRÓXIMA AGENDA →',
      agendaUrl: '/agenda',
      whatsappButtonText: 'CANAL / WHATSAPP OFICIAL',
      footerLine1: 'ATENDIMENTO TEMPORARIAMENTE SUSPENSO',
      footerLine2: 'INFORMAÇÕES ATUALIZADAS NO WHATSAPP OFICIAL',
    },
  },
  {
    id: 'horario_especial',
    label: 'Horário Especial / Feriado',
    description: 'Aviso de alteração pontual de horário ou valores.',
    defaultHours: 12,
    data: {
      theme: 'amber',
      badgeDate: 'COMUNICADO • FERIADO',
      badgeStatus: 'HORÁRIO ESPECIAL',
      title: 'FUNCIONAMENTO',
      highlightWord: 'ESPECIAL',
      subtitle: 'CONFIRA OS HORÁRIOS DE HOJE',
      message:
        'Neste feriado teremos horário e programação diferenciados no Clube Soho. Confira os detalhes da agenda ou tire suas dúvidas pelo WhatsApp oficial.',
      agendaButtonText: 'VER PROGRAMAÇÃO →',
      agendaUrl: '/agenda',
      whatsappButtonText: 'TIRAR DÚVIDAS NO WHATSAPP',
      footerLine1: 'HORÁRIO ESPECIAL DE FERIADO • CLUBE SOHO',
      footerLine2: 'VEM CURTIR COM A GENTE!',
    },
  },
];

const QUICK_DURATIONS = [
  { label: '2 horas', hours: 2 },
  { label: '6 horas', hours: 6 },
  { label: '12 horas', hours: 12 },
  { label: '1 dia (24h)', hours: 24 },
  { label: '3 dias', hours: 72 },
  { label: '1 semana', hours: 168 },
  { label: '15 dias', hours: 360 },
  { label: '1 mês', hours: 720 },
];

function toDatetimeLocalValue(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocalValue(val: string): string {
  if (!val) return '';
  const d = new Date(val);
  if (isNaN(d.getTime())) return '';
  return d.toISOString();
}

export function PDVRecadoManager({
  theme = 'dark',
  onBack,
  title = 'Recado / Comunicado na Página Inicial',
}: {
  theme?: 'dark' | 'light';
  onBack?: () => void;
  title?: string;
}) {
  const isLight = theme === 'light';
  const [config, setConfig] = useState<RecadoConfig>(DEFAULT_RECADO);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const homeData = await adminGet('site-content', 'home');
        if (!active) return;
        const m = homeData?.maintenanceNotice;
        if (m && typeof m === 'object') {
          setConfig({
            ...DEFAULT_RECADO,
            ...m,
            theme: m.theme === 'red' ? 'red' : 'amber',
            mode: 'always',
            startsAt: m.startsAt || m.activatedAt || '',
            expiresAt:
              m.expiresAt ||
              (m.activatedAt && m.durationHours
                ? new Date(
                    new Date(m.activatedAt).getTime() + Number(m.durationHours) * 3600 * 1000
                  ).toISOString()
                : ''),
          });
        }
      } catch (e) {
        console.error('Erro ao carregar recado/comunicado:', e);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const applyDurationFromNow = (hours: number) => {
    const now = new Date();
    const end = new Date(now.getTime() + hours * 60 * 60 * 1000);
    setConfig((prev) => ({
      ...prev,
      durationHours: hours,
      activatedAt: now.toISOString(),
      startsAt: now.toISOString(),
      expiresAt: end.toISOString(),
    }));
  };

  const applyPreset = (preset: RecadoPreset) => {
    const now = new Date();
    const end = new Date(now.getTime() + preset.defaultHours * 60 * 60 * 1000);
    setConfig((prev) => ({
      ...prev,
      ...preset.data,
      durationHours: preset.defaultHours,
      activatedAt: now.toISOString(),
      startsAt: now.toISOString(),
      expiresAt: end.toISOString(),
    }));
  };

  const statusInfo = useMemo(() => {
    if (!config.enabled) {
      return {
        live: false,
        label: 'DESATIVADO — EXIBINDO EVENTO DO DIA',
        detail: 'Ative o botão para substituir o Evento do Dia na Página Inicial por este comunicado.',
      };
    }
    const nowMs = Date.now();
    const startMs = config.startsAt ? new Date(config.startsAt).getTime() : 0;
    const endMs = config.expiresAt ? new Date(config.expiresAt).getTime() : 0;

    if (startMs && !isNaN(startMs) && nowMs < startMs) {
      return {
        live: false,
        label: 'AGENDADO',
        detail: `Entrará no ar em ${new Date(startMs).toLocaleString('pt-BR')}.`,
      };
    }
    if (endMs && !isNaN(endMs) && nowMs > endMs) {
      return {
        live: false,
        label: 'PRAZO ENCERRADO — VOLTOU AO EVENTO DO DIA',
        detail: `Expirou em ${new Date(endMs).toLocaleString('pt-BR')}. Defina um novo prazo para reativar.`,
      };
    }
    return {
      live: true,
      label: 'ATIVO NA PÁGINA INICIAL',
      detail: endMs
        ? `Exibindo até ${new Date(endMs).toLocaleString('pt-BR')} — depois volta automaticamente ao Evento do Dia.`
        : 'Exibindo continuamente até ser desativado.',
    };
  }, [config.enabled, config.startsAt, config.expiresAt]);

  const handleSave = async (overrideEnabled?: boolean) => {
    setSaving(true);
    setSavedFeedback(false);
    try {
      const nextEnabled = overrideEnabled !== undefined ? overrideEnabled : config.enabled;
      const nowIso = new Date().toISOString();
      let startsAt = config.startsAt;
      let expiresAt = config.expiresAt;

      if (nextEnabled) {
        if (!startsAt) startsAt = nowIso;
        if (!expiresAt || new Date(expiresAt).getTime() <= Date.now()) {
          const hrs = Number(config.durationHours) || 24;
          expiresAt = new Date(Date.now() + hrs * 3600 * 1000).toISOString();
          startsAt = nowIso;
        }
      }

      const payload: RecadoConfig = {
        ...config,
        enabled: nextEnabled,
        mode: 'always',
        activatedAt: startsAt || nowIso,
        startsAt,
        expiresAt,
      };

      const res = await adminSave('site-content', 'home', {
        maintenanceNotice: payload,
      });
      if (!res.success) {
        if (!String(res.error || '').includes('TRIAL_READONLY_BLOCKED')) {
          alert(res.error || 'Erro ao salvar comunicado.');
        }
        return;
      }
      setConfig(payload);
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const cardClass = isLight
    ? 'bg-white border border-slate-200 rounded-xl p-5 text-slate-800'
    : 'bg-[#0A0A0A] border border-white/10 rounded-xl p-5 text-white';

  const inputClass = isLight
    ? 'w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:border-[#EC222C] outline-none'
    : 'w-full bg-black/60 border border-white/15 rounded-lg px-3 py-2 text-sm text-white focus:border-[#EC222C] outline-none';

  const labelClass = isLight
    ? 'block text-[11px] font-oswald uppercase tracking-wider text-slate-600 mb-1'
    : 'block text-[11px] font-oswald uppercase tracking-wider text-gray-400 mb-1';

  if (loading) {
    return (
      <div className="py-12 text-center font-oswald uppercase tracking-widest text-[#EC222C] animate-pulse">
        Carregando configurações de Recado / Comunicado...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className={`${cardClass} flex flex-col md:flex-row md:items-center justify-between gap-4`}>
        <div className="flex items-start gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="mt-0.5 p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white cursor-pointer"
              title="Voltar"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div>
            <h2 className="font-oswald md:font-alfa text-xl md:text-2xl uppercase tracking-wider flex items-center gap-2">
              <BellRinging size={22} weight="fill" className="text-[#F69315]" />
              <span>{title}</span>
            </h2>
            <p className={`text-xs font-barlow mt-1 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
              Quando ativado, substitui a seção <strong>Evento do Dia</strong> na página inicial pelo banner de aviso abaixo. Ao encerrar o prazo, o Evento do Dia volta automaticamente.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {savedFeedback && (
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-oswald uppercase tracking-wider">
              <CheckCircle size={16} weight="fill" /> Salvo!
            </span>
          )}
          <button
            type="button"
            onClick={() => handleSave(!config.enabled)}
            disabled={saving}
            className={`px-4 py-2.5 rounded-lg font-oswald text-xs uppercase tracking-widest font-bold flex items-center gap-2 cursor-pointer transition-all border ${
              config.enabled
                ? 'bg-emerald-600/20 border-emerald-500/60 text-emerald-300 hover:bg-red-600/20 hover:border-red-500 hover:text-red-300'
                : 'bg-white/5 border-white/20 text-gray-300 hover:bg-amber-500 hover:text-black hover:border-amber-400'
            }`}
          >
            <Power size={16} weight="bold" />
            {config.enabled ? 'Desativar Recado' : 'Ativar na Home Agora'}
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="px-5 py-2.5 rounded-lg bg-[#d10a0a] hover:bg-[#b00808] text-white font-oswald text-xs uppercase tracking-widest font-bold flex items-center gap-2 cursor-pointer"
          >
            <FloppyDisk size={16} weight="bold" />
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </div>

      {/* Barra de Status Atual */}
      <div
        className={`rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          statusInfo.live
            ? 'bg-amber-500/10 border-amber-500/50 text-amber-200'
            : isLight
            ? 'bg-slate-100 border-slate-200 text-slate-700'
            : 'bg-white/5 border-white/10 text-gray-300'
        }`}
      >
        <div className="flex items-center gap-3">
          <Warning
            size={22}
            weight="fill"
            className={statusInfo.live ? 'text-amber-400 shrink-0' : 'text-gray-400 shrink-0'}
          />
          <div>
            <p className="font-oswald text-xs uppercase tracking-widest font-bold">{statusInfo.label}</p>
            <p className="font-barlow text-xs opacity-85">{statusInfo.detail}</p>
          </div>
        </div>
      </div>

      {/* Modelos Pré-Prontos em 1 clique */}
      <div className={cardClass}>
        <h3 className="font-oswald text-sm uppercase tracking-widest flex items-center gap-2 mb-3">
          <Sparkle size={16} weight="fill" className="text-[#F69315]" />
          Modelos Pré-Prontos (clique para preencher)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {RECADO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                isLight
                  ? 'bg-slate-50 border-slate-200 hover:border-[#EC222C] hover:bg-red-50/40'
                  : 'bg-black/50 border-white/10 hover:border-[#F69315]/70 hover:bg-[#F69315]/10'
              }`}
            >
              <p className="font-oswald text-xs uppercase tracking-wider font-bold text-[#F69315]">
                {preset.label}
              </p>
              <p className={`font-barlow text-[11px] mt-1 leading-snug ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
                {preset.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Período de Exibição */}
      <div className={cardClass}>
        <h3 className="font-oswald text-sm uppercase tracking-widest flex items-center gap-2 mb-3">
          <Clock size={16} weight="fill" className="text-[#F69315]" />
          Prazo de Exibição (após vencer, volta ao Evento do Dia automaticamente)
        </h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {QUICK_DURATIONS.map((d) => (
            <button
              key={d.hours}
              type="button"
              onClick={() => applyDurationFromNow(d.hours)}
              className={`px-3 py-1.5 rounded-lg font-oswald text-xs uppercase tracking-wider border cursor-pointer transition-all ${
                config.durationHours === d.hours
                  ? 'bg-[#EC222C] border-[#EC222C] text-white'
                  : isLight
                  ? 'bg-slate-100 border-slate-300 text-slate-700 hover:border-[#EC222C]'
                  : 'bg-white/5 border-white/15 text-gray-300 hover:text-white hover:border-[#F69315]'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              <CalendarBlank size={13} className="inline mr-1" /> Início da Exibição (Data e Hora)
            </label>
            <input
              type="datetime-local"
              value={toDatetimeLocalValue(config.startsAt)}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  startsAt: fromDatetimeLocalValue(e.target.value),
                  activatedAt: fromDatetimeLocalValue(e.target.value) || prev.activatedAt,
                }))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              <CalendarBlank size={13} className="inline mr-1" /> Fim da Exibição (volta ao Evento do Dia)
            </label>
            <input
              type="datetime-local"
              value={toDatetimeLocalValue(config.expiresAt)}
              onChange={(e) =>
                setConfig((prev) => ({
                  ...prev,
                  expiresAt: fromDatetimeLocalValue(e.target.value),
                }))
              }
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Formulário Completo de Textos, Tags e Botões */}
      <div className={cardClass}>
        <h3 className="font-oswald text-sm uppercase tracking-widest mb-4">
          Personalizar Banner do Comunicado
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className={labelClass}>Cor / Tema do Banner</label>
            <select
              value={config.theme}
              onChange={(e) =>
                setConfig((prev) => ({ ...prev, theme: e.target.value as 'amber' | 'red' }))
              }
              className={inputClass}
            >
              <option value="amber">Âmbar / Dourado (Aviso Padrão)</option>
              <option value="red">Vermelho / Urgente (Clube Soho)</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Tag 1 (Data / Período)</label>
            <input
              type="text"
              value={config.badgeDate}
              onChange={(e) => setConfig((prev) => ({ ...prev, badgeDate: e.target.value }))}
              placeholder="Ex: COMUNICADO • 23/12 A 02/01"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Tag 2 (Status)</label>
            <input
              type="text"
              value={config.badgeStatus}
              onChange={(e) => setConfig((prev) => ({ ...prev, badgeStatus: e.target.value }))}
              placeholder="Ex: CLUBE EM RECESSO"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className={labelClass}>Título (parte branca)</label>
            <input
              type="text"
              value={config.title}
              onChange={(e) => setConfig((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="Ex: CLUBE EM"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Palavra em Destaque (cor do tema)</label>
            <input
              type="text"
              value={config.highlightWord}
              onChange={(e) => setConfig((prev) => ({ ...prev, highlightWord: e.target.value }))}
              placeholder="Ex: RECESSO"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Subtítulo / Datas em Destaque</label>
            <input
              type="text"
              value={config.subtitle}
              onChange={(e) => setConfig((prev) => ({ ...prev, subtitle: e.target.value }))}
              placeholder="Ex: 23/12 A 02/01 — SEM EVENTOS"
              className={inputClass}
            />
          </div>
        </div>

        <div className="mb-4">
          <label className={labelClass}>Texto Secundário (Explicação do Comunicado)</label>
          <textarea
            rows={3}
            value={config.message}
            onChange={(e) => setConfig((prev) => ({ ...prev, message: e.target.value }))}
            placeholder="Escreva os detalhes do recado..."
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className={labelClass}>Texto do Botão 1 (Principal — deixe vazio para ocultar)</label>
            <input
              type="text"
              value={config.agendaButtonText}
              onChange={(e) => setConfig((prev) => ({ ...prev, agendaButtonText: e.target.value }))}
              placeholder="Ex: VER PRÓXIMA AGENDA →"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Link do Botão 1</label>
            <input
              type="text"
              value={config.agendaUrl}
              onChange={(e) => setConfig((prev) => ({ ...prev, agendaUrl: e.target.value }))}
              placeholder="Ex: /agenda"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className={labelClass}>Texto do Botão 2 (WhatsApp — deixe vazio para ocultar)</label>
            <input
              type="text"
              value={config.whatsappButtonText}
              onChange={(e) => setConfig((prev) => ({ ...prev, whatsappButtonText: e.target.value }))}
              placeholder="Ex: CANAL / WHATSAPP OFICIAL"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Número do WhatsApp (com DDI/DDD)</label>
            <input
              type="text"
              value={config.whatsappNumber}
              onChange={(e) => setConfig((prev) => ({ ...prev, whatsappNumber: e.target.value }))}
              placeholder="+5561981630364"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Rodapé — Texto 1</label>
            <input
              type="text"
              value={config.footerLine1}
              onChange={(e) => setConfig((prev) => ({ ...prev, footerLine1: e.target.value }))}
              placeholder="Ex: SEM PROGRAMAÇÃO DE 23/12 A 02/01"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Rodapé — Texto 2</label>
            <input
              type="text"
              value={config.footerLine2}
              onChange={(e) => setConfig((prev) => ({ ...prev, footerLine2: e.target.value }))}
              placeholder="Ex: ACOMPANHE A RETOMADA NO WHATSAPP OFICIAL"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Pré-visualização ao vivo do Banner na Home */}
      <div className="rounded-xl border border-white/15 bg-[#050507] p-6 md:p-10 flex flex-col items-center">
        <span className="text-[11px] font-oswald uppercase tracking-widest text-gray-400 mb-6">
          Pré-visualização em tempo real (como aparecerá na Página Inicial)
        </span>
        <div
          className={`w-full max-w-4xl rounded-xl border p-8 md:p-12 flex justify-center overflow-hidden relative ${
            config.theme === 'red'
              ? 'border-red-500/60 bg-[#0b0607] shadow-[0_0_40px_rgba(236,34,44,0.2)]'
              : 'border-amber-500/60 bg-[#0b0804] shadow-[0_0_40px_rgba(245,158,11,0.18)]'
          }`}
        >
          <MaintenanceNoticeBox
            theme={config.theme}
            badgeDate={config.badgeDate}
            badgeStatus={config.badgeStatus}
            title={config.title}
            highlightWord={config.highlightWord}
            subtitle={config.subtitle}
            message={config.message}
            agendaButtonText={config.agendaButtonText}
            agendaUrl={config.agendaUrl || '/agenda'}
            whatsappButtonText={config.whatsappButtonText}
            whatsappNumber={config.whatsappNumber || '+5561981630364'}
            footerLine1={config.footerLine1}
            footerLine2={config.footerLine2}
            bgImage={config.bgImage}
          />
        </div>
      </div>
    </div>
  );
}
