import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { adminList, adminSave } from '../../utils/adminApi';
import { OFFICIAL_MASSAGES, OfficialMassageItem } from '../../data/officialSchedule';
import { IMAGES } from '../../data/assets';
import { AdminHeader } from './ui/AdminHeader';
import { ImageInput } from './ImageInput';
import { Button } from '../ui/Button';
import {
  Plus,
  Trash,
  FloppyDisk,
  Sparkle,
  CalendarBlank,
  Clock,
  ArrowCounterClockwise,
  CheckCircle,
  WhatsappLogo,
} from '@phosphor-icons/react';

const WEEKDAYS = [
  { id: 0, short: 'DOM', label: 'Domingo' },
  { id: 1, short: 'SEG', label: 'Segunda' },
  { id: 2, short: 'TER', label: 'Terça' },
  { id: 3, short: 'QUA', label: 'Quarta' },
  { id: 4, short: 'QUI', label: 'Quinta' },
  { id: 5, short: 'SEX', label: 'Sexta' },
  { id: 6, short: 'SÁB', label: 'Sábado' },
];

const DEFAULT_ALLOWED_DAYS = [1, 2, 3, 4]; // Segunda a Quinta-feira
const DEFAULT_TIMES = ['15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'];

export function AdminMassagemConfig({ onBack }: { onBack: () => void }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'services' | 'bookings'>('services');

  const [items, setItems] = useState<OfficialMassageItem[]>(OFFICIAL_MASSAGES);
  const [allowedDays, setAllowedDays] = useState<number[]>(DEFAULT_ALLOWED_DAYS);
  const [availableTimes, setAvailableTimes] = useState<string[]>(DEFAULT_TIMES);
  const [newTimeInput, setNewTimeInput] = useState('');
  const [seoData, setSeoData] = useState({
    seoTitle: 'Massagem no Clube Soho | Agendamento em Brasília - DF',
    seoDescription:
      'Agende sua sessão de Massagem Relaxante, Desportiva, Esfoliante ou Ventosaterapia no Clube Soho em Brasília - DF. Atendimento exclusivo de segunda a quinta-feira a partir das 15h.',
    seoKeywords: 'massagem brasília, clube soho massagem, ventosaterapia, massagem relaxante, massagem desportiva',
    seoImage: IMAGES.spaces.massagem,
    ogTitle: '',
    ogDescription: '',
  });

  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, 'site-content', 'massagem'));
        if (snap.exists()) {
          const data = snap.data() as any;
          if (Array.isArray(data.items) && data.items.length > 0) {
            const normalized = data.items
              .filter((m: any) => m && m.name)
              .map((m: any, idx: number) => ({
                id: m.id || `massagem-${idx + 1}`,
                name: String(m.name || ''),
                durationOrDetail: String(m.durationOrDetail || m.duracao || '30 minutos'),
                price: Number(m.price ?? m.valorNumerico ?? 100) || 0,
                description: String(m.description || m.descricao || ''),
                image: String(m.image || OFFICIAL_MASSAGES[idx % OFFICIAL_MASSAGES.length].image),
              }));
            if (normalized.length > 0) setItems(normalized);
          }
          if (Array.isArray(data.allowedDays) && data.allowedDays.length > 0) {
            setAllowedDays(data.allowedDays.map((d: any) => Number(d)).filter((n: number) => n >= 0 && n <= 6));
          }
          if (Array.isArray(data.availableTimes) && data.availableTimes.length > 0) {
            setAvailableTimes(data.availableTimes.map((t: any) => String(t)).filter(Boolean));
          }
          setSeoData((prev) => ({
            ...prev,
            seoTitle: data.seoTitle || prev.seoTitle,
            seoDescription: data.seoDescription || prev.seoDescription,
            seoKeywords: data.seoKeywords || prev.seoKeywords,
            seoImage: data.seoImage || prev.seoImage,
            ogTitle: data.ogTitle || '',
            ogDescription: data.ogDescription || '',
          }));
        }
      } catch (err) {
        console.warn('[AdminMassagemConfig] Usando catálogo oficial de massagens:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    if (activeTab !== 'bookings') return;
    async function loadBookings() {
      setLoadingBookings(true);
      try {
        const allLeads = await adminList('leads');
        const massageLeads = (allLeads || [])
          .filter((l: any) => {
            const origin = String(l?.origin || '').toLowerCase();
            const service = String(l?.serviceType || '').toLowerCase();
            return origin.includes('massagem') || service.includes('massagem') || service.includes('ventosa');
          })
          .sort((a: any, b: any) => {
            const ta = new Date(a?.createdAt || 0).getTime();
            const tb = new Date(b?.createdAt || 0).getTime();
            return tb - ta;
          });
        setBookings(massageLeads);
      } catch (err) {
        console.warn('[AdminMassagemConfig] Não foi possível carregar agendamentos:', err);
      } finally {
        setLoadingBookings(false);
      }
    }
    loadBookings();
  }, [activeTab]);

  const toggleAllowedDay = (dayId: number) => {
    setAllowedDays((prev) => {
      if (prev.includes(dayId)) {
        if (prev.length === 1) return prev; // mantém ao menos 1 dia ativo
        return prev.filter((d) => d !== dayId);
      }
      return [...prev, dayId].sort((a, b) => a - b);
    });
  };

  const handleAddTime = () => {
    const clean = newTimeInput.trim();
    if (!/^\d{2}:\d{2}$/.test(clean)) return;
    if (!availableTimes.includes(clean)) {
      setAvailableTimes((prev) => [...prev, clean].sort());
    }
    setNewTimeInput('');
  };

  const handleRemoveTime = (time: string) => {
    if (availableTimes.length <= 1) return;
    setAvailableTimes((prev) => prev.filter((t) => t !== time));
  };

  const handleItemChange = (index: number, field: keyof OfficialMassageItem, value: string | number) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleAddMassage = () => {
    const id = `massagem-${Date.now()}`;
    setItems((prev) => [
      ...prev,
      {
        id,
        name: 'Nova Massagem',
        durationOrDetail: '30 minutos',
        price: 100,
        description: 'Sessão privativa na sala de massagem do Clube Soho.',
        image: IMAGES.spaces.massagem,
      },
    ]);
  };

  const handleDeleteMassage = (index: number) => {
    if (!window.confirm('Deseja remover esta massagem da lista?')) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRestoreDefaults = () => {
    if (!window.confirm('Restaurar o catálogo oficial das 6 massagens e os dias padrão (Segunda a Quinta)?')) return;
    setItems(OFFICIAL_MASSAGES);
    setAllowedDays(DEFAULT_ALLOWED_DAYS);
    setAvailableTimes(DEFAULT_TIMES);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage('');
    try {
      const cleanItems = items
        .filter((m) => m.name.trim())
        .map((m, idx) => ({
          id: m.id || `massagem-${idx + 1}`,
          name: m.name.trim(),
          durationOrDetail: m.durationOrDetail.trim() || '30 minutos',
          price: Number(m.price) || 0,
          description: m.description.trim(),
          image: m.image.trim() || IMAGES.spaces.massagem,
        }));

      const payload = {
        ...seoData,
        items: cleanItems,
        allowedDays,
        availableTimes,
        scheduleLabel: allowedDays
          .map((d) => WEEKDAYS.find((w) => w.id === d)?.label)
          .filter(Boolean)
          .join(', '),
      };

      const res = await adminSave('site-content', 'massagem', payload);
      if (!res.success) {
        throw new Error(res.error || 'Erro ao salvar configuração de massagens');
      }
      setSaveMessage('Massagens e agenda salvas com sucesso!');
      setTimeout(() => setSaveMessage(''), 4000);
    } catch (err: any) {
      console.error('Erro ao salvar massagens:', err);
      alert(err?.message || 'Erro ao salvar as configurações de massagem.');
    } finally {
      setSaving(false);
    }
  };

  const activeDaysText =
    allowedDays.length === 4 &&
    [1, 2, 3, 4].every((d) => allowedDays.includes(d))
      ? 'Segunda a Quinta-feira'
      : allowedDays
          .map((d) => WEEKDAYS.find((w) => w.id === d)?.label)
          .filter(Boolean)
          .join(', ');

  return (
    <div className="bg-[#050505] min-h-screen flex flex-col w-full text-white">
      <AdminHeader
        title="Massagem"
        onBack={onBack}
      />

      <div className="p-4 md:p-6 max-w-6xl mx-auto w-full space-y-6">
        {/* Barra superior de abas e ações */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b0b0b] border border-white/10 rounded-xl p-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('services')}
              className={`px-4 py-2 rounded-lg font-oswald text-xs uppercase tracking-widest transition-all cursor-pointer border ${
                activeTab === 'services'
                  ? 'bg-[#d10a0a] text-white border-[#d10a0a] font-bold'
                  : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
              }`}
            >
              Massagens Cadastradas ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`px-4 py-2 rounded-lg font-oswald text-xs uppercase tracking-widest transition-all cursor-pointer border ${
                activeTab === 'bookings'
                  ? 'bg-[#d10a0a] text-white border-[#d10a0a] font-bold'
                  : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
              }`}
            >
              Solicitações de Agendamento
            </button>
          </div>

          {activeTab === 'services' && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRestoreDefaults}
                className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-oswald text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowCounterClockwise size={15} />
                Restaurar Padrão
              </button>
              <button
                type="button"
                onClick={handleAddMassage}
                className="px-3.5 py-2 rounded-lg bg-black hover:bg-[#d10a0a] border border-[#d10a0a] text-[#d10a0a] hover:text-white font-oswald text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus size={15} />
                Nova Massagem
              </button>
              <Button
                type="button"
                variant="primary"
                onClick={handleSave}
                disabled={saving}
                className="px-5 py-2 text-xs font-bold flex items-center gap-2"
              >
                <FloppyDisk size={16} />
                {saving ? 'SALVANDO...' : 'SALVAR ALTERAÇÕES'}
              </Button>
            </div>
          )}
        </div>

        {saveMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-barlow text-sm flex items-center gap-2">
            <CheckCircle size={18} weight="fill" />
            <span>{saveMessage}</span>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center font-oswald uppercase tracking-widest text-gray-400 animate-pulse">
            Carregando massagens cadastradas...
          </div>
        ) : activeTab === 'services' ? (
          <>
            {/* Agenda e Dias Permitidos */}
            <div className="bg-[#0b0b0b] border border-white/10 rounded-xl p-5 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <h3 className="font-oswald text-base uppercase tracking-widest font-bold flex items-center gap-2">
                    <CalendarBlank size={18} className="text-[#EC222C]" />
                    <span className="bg-gradient-to-r from-[#F69315] via-[#EC222C] to-[#C81143] bg-clip-text text-transparent">
                      Dias e Horários de Atendimento
                    </span>
                  </h3>
                  <p className="font-barlow text-xs text-gray-400 mt-0.5">
                    Define quais dias da semana ficam liberados na agenda pública de massagens.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EC222C]/15 border border-[#EC222C]/40 text-[#ffd6a5] font-oswald text-xs uppercase tracking-wider">
                  Atendimento: {activeDaysText}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <label className="block font-oswald text-xs uppercase tracking-widest text-gray-400 mb-2.5">
                    Dias liberados para agendamento
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {WEEKDAYS.map((day) => {
                      const active = allowedDays.includes(day.id);
                      return (
                        <button
                          key={day.id}
                          type="button"
                          onClick={() => toggleAllowedDay(day.id)}
                          className={`px-3.5 py-2 rounded-lg font-oswald text-xs uppercase tracking-widest border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#d10a0a] border-[#d10a0a] text-white font-bold shadow-[0_0_12px_rgba(209,10,10,0.35)]'
                              : 'bg-black border-white/15 text-gray-500 hover:text-gray-300 hover:border-white/30'
                          }`}
                        >
                          {day.short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-oswald text-xs uppercase tracking-widest text-gray-400 mb-2.5">
                    Horários disponíveis
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {availableTimes.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black border border-white/15 text-xs font-mono text-gray-200"
                      >
                        <Clock size={13} className="text-[#EC222C]" />
                        {t}
                        <button
                          type="button"
                          onClick={() => handleRemoveTime(t)}
                          className="text-gray-500 hover:text-red-400 ml-1 cursor-pointer"
                          title="Remover horário"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                    <div className="flex items-center gap-1">
                      <input
                        type="time"
                        value={newTimeInput}
                        onChange={(e) => setNewTimeInput(e.target.value)}
                        className="bg-black border border-white/20 rounded-lg px-2 py-1 text-xs text-white [color-scheme:dark]"
                      />
                      <button
                        type="button"
                        onClick={handleAddTime}
                        className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-[#d10a0a] text-xs font-oswald uppercase cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Lista de Massagens Cadastradas */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-oswald text-lg uppercase tracking-widest font-bold flex items-center gap-2">
                  <Sparkle size={18} weight="fill" className="text-[#EC222C]" />
                  <span className="bg-gradient-to-r from-[#F69315] via-[#EC222C] to-[#C81143] bg-clip-text text-transparent">
                    Modalidades Cadastradas ({items.length})
                  </span>
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-5">
                {items.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="bg-[#0b0b0b] border border-white/10 hover:border-[#C81143]/50 rounded-xl p-5 transition-colors"
                  >
                    <div className="flex flex-col lg:flex-row gap-5">
                      {/* Preview da imagem */}
                      <div className="w-full lg:w-56 shrink-0 space-y-2">
                        <div className="w-full aspect-[16/10] rounded-lg overflow-hidden bg-black border border-white/10">
                          <img
                            src={item.image || IMAGES.spaces.massagem}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <ImageInput
                          label="Imagem"
                          value={item.image || ''}
                          onChange={(val) => handleItemChange(idx, 'image', val)}
                        />
                      </div>

                      {/* Campos da massagem */}
                      <div className="flex-1 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1">
                            <div className="md:col-span-1">
                              <label className="block font-oswald text-[11px] uppercase tracking-widest text-gray-400 mb-1">
                                Nome da Massagem
                              </label>
                              <input
                                type="text"
                                value={item.name}
                                onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                                className="w-full bg-black border border-white/20 focus:border-[#EC222C] rounded-lg px-3 py-2 text-sm text-white font-barlow outline-none"
                              />
                            </div>
                            <div>
                              <label className="block font-oswald text-[11px] uppercase tracking-widest text-gray-400 mb-1">
                                Duração / Detalhe
                              </label>
                              <input
                                type="text"
                                value={item.durationOrDetail}
                                onChange={(e) => handleItemChange(idx, 'durationOrDetail', e.target.value)}
                                className="w-full bg-black border border-white/20 focus:border-[#EC222C] rounded-lg px-3 py-2 text-sm text-white font-barlow outline-none"
                                placeholder="Ex: 30 minutos"
                              />
                            </div>
                            <div>
                              <label className="block font-oswald text-[11px] uppercase tracking-widest text-gray-400 mb-1">
                                Valor (R$)
                              </label>
                              <input
                                type="number"
                                min={0}
                                step="1"
                                value={item.price}
                                onChange={(e) => handleItemChange(idx, 'price', Number(e.target.value))}
                                className="w-full bg-black border border-white/20 focus:border-[#EC222C] rounded-lg px-3 py-2 text-sm text-white font-mono outline-none"
                              />
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDeleteMassage(idx)}
                            className="p-2 mt-5 rounded-lg bg-white/5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 border border-white/10 transition-colors cursor-pointer"
                            title="Remover massagem"
                          >
                            <Trash size={17} />
                          </button>
                        </div>

                        <div>
                          <label className="block font-oswald text-[11px] uppercase tracking-widest text-gray-400 mb-1">
                            Descrição exibida na página de Massagem
                          </label>
                          <textarea
                            rows={2}
                            value={item.description}
                            onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                            className="w-full bg-black border border-white/20 focus:border-[#EC222C] rounded-lg px-3 py-2 text-sm text-white font-barlow outline-none resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* Aba de Agendamentos Recebidos */
          <div className="bg-[#0b0b0b] border border-white/10 rounded-xl p-5">
            <h3 className="font-oswald text-base uppercase tracking-widest font-bold mb-4">
              <span className="bg-gradient-to-r from-[#F69315] via-[#EC222C] to-[#C81143] bg-clip-text text-transparent">
                Solicitações de Agendamento ({bookings.length})
              </span>
            </h3>
            {loadingBookings ? (
              <div className="py-12 text-center font-oswald uppercase text-gray-400 animate-pulse">
                Buscando solicitações...
              </div>
            ) : bookings.length === 0 ? (
              <div className="py-12 text-center font-barlow text-sm text-gray-400">
                Nenhuma solicitação de agendamento de massagem registrada ainda.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 font-oswald text-xs uppercase tracking-widest text-gray-400">
                      <th className="py-3 px-3">Cliente</th>
                      <th className="py-3 px-3">Modalidade</th>
                      <th className="py-3 px-3">Data / Hora</th>
                      <th className="py-3 px-3">Valor</th>
                      <th className="py-3 px-3">Contato</th>
                    </tr>
                  </thead>
                  <tbody className="font-barlow text-sm divide-y divide-white/5">
                    {bookings.map((b, i) => (
                      <tr key={b.id || i} className="hover:bg-white/[0.03]">
                        <td className="py-3 px-3 font-bold text-white">{b.name || 'Cliente'}</td>
                        <td className="py-3 px-3 text-gray-300">{b.serviceType || b.origin || 'Massagem'}</td>
                        <td className="py-3 px-3 text-gray-300">
                          {b.reservationDate ? b.reservationDate.split('-').reverse().join('/') : '--'} •{' '}
                          {b.reservationTime || '--'}
                        </td>
                        <td className="py-3 px-3 text-emerald-400 font-semibold">
                          {b.servicePrice ? `R$ ${Number(b.servicePrice).toFixed(2).replace('.', ',')}` : '--'}
                        </td>
                        <td className="py-3 px-3">
                          {b.phone ? (
                            <span className="inline-flex items-center gap-1.5 text-gray-300">
                              <WhatsappLogo size={15} className="text-emerald-400" />
                              {b.phone}
                            </span>
                          ) : (
                            <span className="text-gray-500">{b.email || '--'}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
