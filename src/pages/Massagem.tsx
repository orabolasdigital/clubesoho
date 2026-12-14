import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Clock,
  CheckCircle,
  Sparkle,
  HandHeart,
  ShieldCheck,
  CalendarBlank,
  WarningCircle,
  CaretLeft,
  CaretRight,
} from '@phosphor-icons/react';
import { db } from '../lib/firebase';
import { doc, getDoc, collection, addDoc } from 'firebase/firestore';
import { useWhatsApp } from '../hooks/useWhatsApp';
import { SuccessDialog } from '../components/SuccessDialog';
import { PromoBannerRenderer } from '../components/PromoBannerRenderer';
import { SEO } from '../components/seo/SEO';
import { OFFICIAL_MASSAGES, OfficialMassageItem } from '../data/officialSchedule';
import { IMAGES } from '../data/assets';
import {
  isValidName,
  formatName,
  formatPhone,
  validatePhone,
  validateEmail,
} from '../utils/formValidation';

const DEFAULT_AVAILABLE_TIMES = [
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
];

// Atendimento exclusivo de Segunda (1), Terça (2), Quarta (3) e Quinta (4)
const DEFAULT_ALLOWED_DAYS = [1, 2, 3, 4];

const MONTH_LABELS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAY_HEADERS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];

const WEEKDAY_FULL_NAMES = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

function formatYMD(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function parseLocalYMD(ymd: string): Date | null {
  if (!ymd || !/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function Massagem() {
  const { config: wppConfig } = useWhatsApp();
  const [massages, setMassages] = useState<OfficialMassageItem[]>(OFFICIAL_MASSAGES);
  const [allowedDays, setAllowedDays] = useState<number[]>(DEFAULT_ALLOWED_DAYS);
  const [availableTimes, setAvailableTimes] = useState<string[]>(DEFAULT_AVAILABLE_TIMES);
  const [seoConfig, setSeoConfig] = useState<any>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedMassage, setSelectedMassage] = useState<OfficialMassageItem | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Calendar view month state for booking modal
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Success Dialog states
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [whatsappText, setWhatsappText] = useState('');

  // Inline validation errors
  const [formError, setFormError] = useState('');
  const [emailError, setEmailError] = useState('');

  const [formData, setFormData] = useState({
    nome: '',
    sobrenome: '',
    whatsapp: '',
    email: '',
    data: '',
    hora: '16:00',
  });

  useEffect(() => {
    async function loadMassagemConfig() {
      try {
        const snap = await getDoc(doc(db, 'site-content', 'massagem'));
        if (snap.exists()) {
          const data = snap.data() as any;
          setSeoConfig(data || {});
          if (Array.isArray(data.items) && data.items.length > 0) {
            const validItems = data.items
              .filter((item: any) => item && item.name)
              .map((item: any, idx: number) => ({
                id: item.id || `massagem-${idx}`,
                name: item.name,
                durationOrDetail: item.durationOrDetail || item.duracao || '30 minutos',
                price: Math.max(120, Number(item.price || item.valorNumerico) || 120),
                description: item.description || item.descricao || '',
                image: item.image || OFFICIAL_MASSAGES[idx % OFFICIAL_MASSAGES.length].image,
              }));
            if (validItems.length > 0) {
              setMassages(validItems);
            }
          }
          if (Array.isArray(data.allowedDays) && data.allowedDays.length > 0) {
            const parsedDays = data.allowedDays
              .map((d: any) => Number(d))
              .filter((n: number) => n >= 0 && n <= 6);
            if (parsedDays.length > 0) {
              setAllowedDays(parsedDays);
            }
          }
          if (Array.isArray(data.availableTimes) && data.availableTimes.length > 0) {
            const parsedTimes = data.availableTimes.map((t: any) => String(t)).filter(Boolean);
            if (parsedTimes.length > 0) {
              setAvailableTimes(parsedTimes);
            }
          }
        }
      } catch (err) {
        console.warn('Usando tabela oficial de massagens do Clube Soho:', err);
      }
    }
    loadMassagemConfig();
  }, []);

  const todayMidnight = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const isDateAllowed = (ymd: string): boolean => {
    const dt = parseLocalYMD(ymd);
    if (!dt) return false;
    const dtMidnight = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    if (dtMidnight < todayMidnight) return false;
    return allowedDays.includes(dt.getDay());
  };

  const getNextAllowedDateStr = (): string => {
    const cursor = new Date(todayMidnight.getFullYear(), todayMidnight.getMonth(), todayMidnight.getDate(), 12, 0, 0);
    for (let i = 0; i < 14; i++) {
      if (allowedDays.includes(cursor.getDay())) {
        return formatYMD(cursor);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return formatYMD(todayMidnight);
  };

  const scheduleSummaryLabel = useMemo(() => {
    const isMonThu =
      allowedDays.length === 4 &&
      [1, 2, 3, 4].every((d) => allowedDays.includes(d));
    if (isMonThu) return 'Segunda a Quinta-feira';
    return allowedDays
      .slice()
      .sort((a, b) => a - b)
      .map((d) => WEEKDAY_FULL_NAMES[d])
      .join(', ');
  }, [allowedDays]);

  const openModal = (item: OfficialMassageItem) => {
    setSelectedMassage(item);
    setFormError('');
    setEmailError('');
    const validInitialDate =
      formData.data && isDateAllowed(formData.data)
        ? formData.data
        : getNextAllowedDateStr();
    const initialDt = parseLocalYMD(validInitialDate) || todayMidnight;
    setCalendarMonth(new Date(initialDt.getFullYear(), initialDt.getMonth(), 1));
    setFormData((prev) => ({
      ...prev,
      data: validInitialDate,
      hora: availableTimes.includes(prev.hora) ? prev.hora : availableTimes[0] || '16:00',
    }));
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setFormError('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (formError) setFormError('');

    if (name === 'nome' || name === 'sobrenome') {
      setFormData((prev) => ({ ...prev, [name]: formatName(value) }));
      return;
    }

    if (name === 'email') {
      setFormData((prev) => ({ ...prev, email: value.toLowerCase() }));
      if (emailError) setEmailError('');
      return;
    }

    if (name === 'whatsapp') {
      setFormData((prev) => ({ ...prev, whatsapp: formatPhone(value) }));
      return;
    }

    if (name === 'massageId') {
      const found = massages.find((m) => m.id === value);
      if (found) setSelectedMassage(found);
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectCalendarDay = (ymd: string) => {
    if (!isDateAllowed(ymd)) {
      setFormError(`As massagens acontecem exclusivamente de ${scheduleSummaryLabel.toLowerCase()}. Escolha uma data disponível.`);
      return;
    }
    if (formError) setFormError('');
    setFormData((prev) => ({ ...prev, data: ymd }));
  };

  const formatDateBR = (ymd: string) => {
    if (!ymd || !ymd.includes('-')) return ymd;
    const [y, m, d] = ymd.split('-');
    return `${d}/${m}/${y}`;
  };

  const selectedDateHuman = useMemo(() => {
    const dt = parseLocalYMD(formData.data);
    if (!dt) return 'Selecione uma data disponível';
    return `${WEEKDAY_FULL_NAMES[dt.getDay()]}, ${formatDateBR(formData.data)}`;
  }, [formData.data]);

  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ day: number | null; ymd?: string; allowed?: boolean; isPast?: boolean }> = [];
    for (let i = 0; i < firstDow; i++) {
      cells.push({ day: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dt = new Date(year, month, day);
      const ymd = formatYMD(dt);
      const isPast = dt < todayMidnight;
      const allowed = !isPast && allowedDays.includes(dt.getDay());
      cells.push({ day, ymd, allowed, isPast });
    }
    return cells;
  }, [calendarMonth, allowedDays, todayMidnight]);

  const canGoPrevMonth =
    calendarMonth.getFullYear() > todayMidnight.getFullYear() ||
    (calendarMonth.getFullYear() === todayMidnight.getFullYear() &&
      calendarMonth.getMonth() > todayMidnight.getMonth());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMassage) {
      setFormError('Selecione o tipo de massagem desejado.');
      return;
    }

    if (!isValidName(formData.nome)) {
      setFormError('Por favor, preencha seu nome corretamente (mínimo de 3 caracteres).');
      return;
    }

    if (!isValidName(formData.sobrenome)) {
      setFormError('Por favor, preencha seu sobrenome corretamente (mínimo de 3 caracteres).');
      return;
    }

    const vPhone = validatePhone(formData.whatsapp);
    if (!vPhone.isValid) {
      setFormError(vPhone.message);
      return;
    }

    const vEmail = validateEmail(formData.email);
    if (!vEmail.isValid) {
      setEmailError(vEmail.message);
      setFormError(vEmail.message);
      return;
    }

    if (!formData.data || !isDateAllowed(formData.data)) {
      setFormError(`As massagens acontecem exclusivamente de ${scheduleSummaryLabel.toLowerCase()}. Escolha uma data disponível na agenda.`);
      return;
    }

    setSubmitting(true);

    const dtH = new Date();
    const yy = dtH.getFullYear().toString().substring(2);
    const mm = String(dtH.getMonth() + 1).padStart(2, '0');
    const dd = String(dtH.getDate()).padStart(2, '0');
    const rand3 = Math.floor(100 + Math.random() * 900).toString();
    const code = `SH${yy}${mm}${dd}-${rand3}M`;

    const formattedPrice = `R$ ${selectedMassage.price.toFixed(2).replace('.', ',')}`;
    const formattedDate = formatDateBR(formData.data);
    const fullName = `${formData.nome.trim()} ${formData.sobrenome.trim()}`.trim();

    // Registra lead e CRM no Firestore sem bloquear o redirecionamento ao WhatsApp
    try {
      await addDoc(collection(db, 'leads'), {
        name: fullName,
        email: formData.email.trim(),
        phone: formData.whatsapp.trim(),
        origin: `Massagem Form: ${selectedMassage.name} (Código: ${code})`,
        serviceType: selectedMassage.name,
        servicePrice: selectedMassage.price,
        reservationDate: formData.data,
        reservationTime: formData.hora,
        createdAt: new Date().toISOString(),
      });

      try {
        const { addOrUpdateCRMContact } = await import('../utils/crm');
        await addOrUpdateCRMContact(
          {
            nome: formData.nome.trim(),
            sobrenome: formData.sobrenome.trim(),
            whatsapp: formData.whatsapp.trim(),
            email: formData.email.trim(),
            tags: ['RES_MASSAGEM'],
            dataAgendamento: formData.data,
            horaAgendamento: formData.hora,
            valorNumerico: selectedMassage.price,
          },
          'Massagem',
          `Solicitação de agendamento de ${selectedMassage.name} (${formattedPrice}) — Código ${code}, para ${formattedDate} às ${formData.hora}.`
        );
      } catch (crmErr) {
        console.warn('Não foi possível registrar no CRM:', crmErr);
      }
    } catch (leadErr) {
      console.warn('Não foi possível registrar lead de massagem:', leadErr);
    }

    // Usa o modelo configurado no Painel Administrativo (AGENTS.md Regra 10)
    let text =
      wppConfig?.msgMassagem ||
      'Olá equipe Clube Soho,\nFiz uma solicitação de agendamento de massagem pelo site, podem confirmar?\n\n- Nome: {nome}\n- Whatsapp: {whatsapp}\n- Email: {email}\n- Tipo: {tipo}\n- Valor: {valor}\n- Agendamento: {data}\n- Horário: {horario}';

    text = text
      .replace(/{nome}/gi, fullName)
      .replace(/{whatsapp}/gi, formData.whatsapp)
      .replace(/{email}/gi, formData.email)
      .replace(/{tipo}/gi, selectedMassage.name)
      .replace(/{valor}/gi, formattedPrice)
      .replace(/{data}/gi, formattedDate)
      .replace(/{horario}/gi, formData.hora)
      .replace(/{codigo}/gi, code);

    if (!text.includes(code)) {
      text += `\n- Código: *${code}*`;
    }

    setGeneratedCode(code);
    setWhatsappText(text);
    setSubmitting(false);
    closeModal();
    setIsSuccessOpen(true);
  };

  return (
    <div className="w-full flex-grow flex flex-col items-center bg-black text-white">
      <SEO
        title={seoConfig.seoTitle || 'Massagem no Clube Soho | Agendamento em Brasília - DF'}
        description={
          seoConfig.seoDescription ||
          'Agende sua sessão de Massagem Relaxante, Desportiva, Esfoliante ou Ventosaterapia dentro do Clube Soho em Brasília - DF. Atendimento exclusivo de segunda a quinta-feira a partir das 15h.'
        }
        keywords={seoConfig.seoKeywords}
        image={seoConfig.seoImage || IMAGES.spaces.massagem}
        ogTitle={seoConfig.ogTitle}
        ogDescription={seoConfig.ogDescription}
        noindex={seoConfig.seoNoindex || false}
      />

      <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 pt-20 md:pt-24 pb-20 flex flex-col items-center gap-10">
        <PromoBannerRenderer page="massagem" position="top" />

        {/* Destaques rápidos */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="neon-box p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#EC222C]/25 to-[#C81143]/25 border border-[#C81143]/50 flex items-center justify-center shrink-0">
              <HandHeart size={20} weight="duotone" className="text-[#EC222C]" />
            </div>
            <div>
              <div className="font-oswald text-xs font-bold uppercase tracking-widest text-white">
                Atendimento Profissional
              </div>
              <div className="font-barlow text-xs text-gray-400">
                Sala privativa e higienizada dentro do clube
              </div>
            </div>
          </div>

          <div className="neon-box p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#EC222C]/25 to-[#C81143]/25 border border-[#C81143]/50 flex items-center justify-center shrink-0">
              <Clock size={20} weight="duotone" className="text-[#EC222C]" />
            </div>
            <div>
              <div className="font-oswald text-xs font-bold uppercase tracking-widest text-white">
                {scheduleSummaryLabel} • A Partir das 15h
              </div>
              <div className="font-barlow text-xs text-gray-400">
                Atendimento exclusivo de seg. a qui. — agende pelo site
              </div>
            </div>
          </div>

          <div className="neon-box p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#EC222C]/25 to-[#C81143]/25 border border-[#C81143]/50 flex items-center justify-center shrink-0">
              <ShieldCheck size={20} weight="duotone" className="text-[#EC222C]" />
            </div>
            <div>
              <div className="font-oswald text-xs font-bold uppercase tracking-widest text-white">
                Discrição &amp; Conforto
              </div>
              <div className="font-barlow text-xs text-gray-400">
                Sessões a partir de R$ 120 com confirmação via WhatsApp
              </div>
            </div>
          </div>
        </div>

        {/* Grade de Massagens */}
        <section className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {massages.map((m) => (
            <div
              key={m.id}
              className="neon-box overflow-hidden flex flex-col justify-between text-left transition-all group"
            >
              <div>
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-black border-b border-white/10">
                  <img
                    src={m.image}
                    alt={m.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
                  <span className="absolute top-3 left-3 font-oswald text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-black/80 border border-white/15 text-gray-200">
                    {m.durationOrDetail}
                  </span>
                  <span className="absolute bottom-3 right-3 font-alfa text-sm sm:text-base px-3.5 py-1 rounded-full bg-gradient-to-r from-[#EC222C] to-[#C81143] text-white shadow-[0_0_16px_rgba(236,34,44,0.45)]">
                    A partir de R$ {Math.max(120, m.price)}
                  </span>
                </div>

                <div className="p-6 pb-4">
                  <h2 className="font-oswald font-bold text-xl text-white uppercase tracking-wide leading-snug mb-2.5 group-hover:text-[#EC222C] transition-colors">
                    {m.name}
                  </h2>
                  <p className="font-barlow text-gray-300 text-sm leading-relaxed mb-4">
                    {m.description}
                  </p>
                  <ul className="space-y-1.5 text-xs font-barlow text-gray-400 border-t border-white/10 pt-3">
                    <li className="flex items-center gap-2">
                      <CheckCircle size={15} weight="fill" className="text-[#39b54a] shrink-0" />
                      <span>Duração / Aplicação: {m.durationOrDetail}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle size={15} weight="fill" className="text-[#39b54a] shrink-0" />
                      <span>Disponível de {scheduleSummaryLabel.toLowerCase()} (a partir das 15h)</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle size={15} weight="fill" className="text-[#39b54a] shrink-0" />
                      <span>Atendimento privativo na sala de massagem</span>
                    </li>
                  </ul>
                  <p className="mt-3 text-[11px] font-barlow italic text-gray-500">
                    Valores a partir de R$ 120,00 • Consulte o massoterapeuta.
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2">
                <button
                  type="button"
                  onClick={() => openModal(m)}
                  className="w-full py-3.5 px-6 rounded-full font-oswald text-sm font-bold uppercase tracking-widest text-white bg-gradient-to-r from-[#EC222C] via-[#C81143] to-[#9E1644] hover:brightness-110 active:scale-[0.99] transition-all shadow-[0_0_18px_rgba(236,34,44,0.35)] cursor-pointer flex items-center justify-center gap-2"
                >
                  <CalendarBlank size={18} weight="bold" />
                  <span>AGENDAR MASSAGEM</span>
                </button>
              </div>
            </div>
          ))}
        </section>

        <PromoBannerRenderer page="massagem" position="bottom" />
      </div>

      {/* MODAL DE AGENDAMENTO */}
      {modalOpen && selectedMassage && (
        <div className="fixed inset-0 z-[110000] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/85 backdrop-blur-md"
            onClick={closeModal}
          />

          <div className="relative w-full max-w-2xl bg-[#0b060a] border border-[#C81143]/50 rounded-2xl shadow-[0_0_50px_rgba(200,17,67,0.3)] overflow-hidden z-[101] global-responsive-modal">
            <div className="flex items-center justify-between bg-gradient-to-r from-[#1a0812] via-[#12070d] to-[#0b060a] px-6 py-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Sparkle size={20} weight="fill" className="text-[#EC222C]" />
                <h2 className="font-oswald text-white text-base md:text-lg font-bold tracking-widest uppercase">
                  Agendar Massagem
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="text-gray-400 hover:text-[#EC222C] transition-colors p-1 cursor-pointer"
                aria-label="Fechar modal"
              >
                <X size={24} weight="bold" />
              </button>
            </div>

            <div className="p-6 md:p-8 max-h-[82vh] overflow-y-auto custom-scrollbar">
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {/* Seleção da massagem */}
                <div className="p-4 rounded-xl bg-white/[0.03] border border-[#C81143]/35 flex flex-col gap-2">
                  <label className="font-oswald uppercase text-xs tracking-widest text-[#EC222C] font-bold">
                    Modalidade Selecionada
                  </label>
                  <select
                    name="massageId"
                    value={selectedMassage.id}
                    onChange={handleInputChange}
                    className="bg-[#090509] border border-white/20 rounded-xl p-3 w-full text-white font-barlow focus:border-[#EC222C] outline-none transition-colors"
                  >
                    {massages.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} — A partir de R$ {Math.max(120, m.price)},00
                      </option>
                    ))}
                  </select>
                </div>

                {formError && (
                  <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-500/15 border border-red-500/50 text-red-200 font-barlow text-sm">
                    <WarningCircle size={20} weight="fill" className="text-red-400 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-oswald uppercase text-xs tracking-wider text-gray-400">
                      Nome *
                    </label>
                    <input
                      type="text"
                      name="nome"
                      value={formData.nome}
                      onChange={handleInputChange}
                      required
                      className="bg-[#090509] border border-white/20 rounded-xl p-3 w-full text-white font-barlow focus:border-[#EC222C] outline-none transition-colors"
                      placeholder="Seu nome"
                      autoComplete="given-name"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-oswald uppercase text-xs tracking-wider text-gray-400">
                      Sobrenome *
                    </label>
                    <input
                      type="text"
                      name="sobrenome"
                      value={formData.sobrenome}
                      onChange={handleInputChange}
                      required
                      className="bg-[#090509] border border-white/20 rounded-xl p-3 w-full text-white font-barlow focus:border-[#EC222C] outline-none transition-colors"
                      placeholder="Seu sobrenome"
                      autoComplete="family-name"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-oswald uppercase text-xs tracking-wider text-gray-400">
                      WhatsApp (com DDD) *
                    </label>
                    <input
                      type="tel"
                      name="whatsapp"
                      value={formData.whatsapp}
                      onChange={handleInputChange}
                      required
                      className="bg-[#090509] border border-white/20 rounded-xl p-3 w-full text-white font-barlow focus:border-[#EC222C] outline-none transition-colors"
                      placeholder="(61) 99999-9999"
                      autoComplete="tel"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-oswald uppercase text-xs tracking-wider text-gray-400">
                      E-mail *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      onBlur={() => {
                        if (formData.email.trim()) {
                          const v = validateEmail(formData.email);
                          if (!v.isValid) setEmailError(v.message);
                        }
                      }}
                      required
                      className={`bg-[#090509] border ${
                        emailError ? 'border-red-500 bg-red-500/5' : 'border-white/20'
                      } rounded-xl p-3 w-full text-white font-barlow focus:border-[#EC222C] outline-none transition-colors`}
                      placeholder="seu@email.com"
                      autoComplete="email"
                    />
                    {emailError && (
                      <span className="font-barlow text-xs text-red-400">{emailError}</span>
                    )}
                  </div>
                </div>

                {/* Agenda visual de agendamento (somente dias liberados: Seg a Qui) */}
                <div className="p-4 rounded-xl bg-[#090509] border border-white/15 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className="font-oswald uppercase text-xs tracking-wider text-gray-300 block">
                        Escolha a Data na Agenda *
                      </label>
                      <span className="font-barlow text-xs text-[#ffd6a5]">
                        Atendimento exclusivo: {scheduleSummaryLabel} (Sex, Sáb e Dom indisponíveis)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={!canGoPrevMonth}
                        onClick={() =>
                          setCalendarMonth(
                            new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                          )
                        }
                        className="p-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        aria-label="Mês anterior"
                      >
                        <CaretLeft size={14} weight="bold" />
                      </button>
                      <span className="font-oswald text-xs uppercase tracking-widest text-white min-w-[115px] text-center">
                        {MONTH_LABELS[calendarMonth.getMonth()]} {calendarMonth.getFullYear()}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarMonth(
                            new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                          )
                        }
                        className="p-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 cursor-pointer"
                        aria-label="Próximo mês"
                      >
                        <CaretRight size={14} weight="bold" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1.5 text-center">
                    {WEEKDAY_HEADERS.map((wd, idx) => {
                      const isDayEnabled = allowedDays.includes(idx);
                      return (
                        <div
                          key={wd}
                          className={`font-oswald text-[10px] uppercase tracking-wider py-1 ${
                            isDayEnabled ? 'text-[#EC222C] font-bold' : 'text-gray-600'
                          }`}
                        >
                          {wd}
                        </div>
                      );
                    })}
                    {calendarCells.map((cell, idx) => {
                      if (!cell.day || !cell.ymd) {
                        return <div key={`empty-${idx}`} className="h-9" />;
                      }
                      const isSelected = formData.data === cell.ymd;
                      return (
                        <button
                          key={cell.ymd}
                          type="button"
                          disabled={!cell.allowed}
                          onClick={() => handleSelectCalendarDay(cell.ymd!)}
                          className={`h-9 rounded-lg font-barlow text-xs font-bold transition-all ${
                            isSelected
                              ? 'bg-gradient-to-r from-[#EC222C] to-[#C81143] text-white shadow-[0_0_12px_rgba(236,34,44,0.5)] cursor-pointer'
                              : cell.allowed
                              ? 'bg-white/[0.06] hover:bg-[#EC222C]/25 border border-white/10 hover:border-[#EC222C]/60 text-white cursor-pointer'
                              : 'bg-transparent text-gray-700 line-through cursor-not-allowed opacity-45'
                          }`}
                          title={
                            cell.allowed
                              ? `Disponível: ${formatDateBR(cell.ymd)}`
                              : 'Indisponível (massagens apenas de segunda a quinta)'
                          }
                        >
                          {cell.day}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <span className="font-barlow text-xs text-gray-300">
                      Data selecionada:{' '}
                      <strong className="text-white">{selectedDateHuman}</strong>
                    </span>

                    <div className="flex items-center gap-2">
                      <label className="font-oswald uppercase text-[11px] tracking-wider text-gray-400">
                        Horário:
                      </label>
                      <select
                        name="hora"
                        value={formData.hora}
                        onChange={handleInputChange}
                        required
                        className="bg-black border border-white/20 rounded-lg px-3 py-1.5 text-sm text-white font-barlow focus:border-[#EC222C] outline-none transition-colors"
                      >
                        {availableTimes.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-1 py-4 px-6 rounded-full font-oswald text-base md:text-lg font-bold uppercase tracking-widest text-white bg-gradient-to-r from-[#EC222C] via-[#C81143] to-[#9E1644] hover:brightness-110 transition-all shadow-[0_0_24px_rgba(236,34,44,0.4)] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'REGISTRANDO AGENDAMENTO...' : 'PROSSEGUIR PARA WHATSAPP'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      <SuccessDialog
        isOpen={isSuccessOpen}
        onClose={() => setIsSuccessOpen(false)}
        title="Agendamento Registrado com Sucesso!"
        message="Sua solicitação de massagem no Clube Soho foi salva. Clique abaixo para enviar os detalhes e confirmar seu horário diretamente no nosso WhatsApp."
        code={generatedCode}
        whatsappMessage={whatsappText}
      />
    </div>
  );
}
