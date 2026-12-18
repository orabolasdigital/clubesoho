import React, { useEffect, useState } from 'react';
import { doc, getDoc } from '../../lib/pdvDb';
import { db } from '../../lib/firebase';
import { adminList, adminSave } from '../../utils/adminApi';
import { IMAGES } from '../../data/assets';
import { AdminHeader } from './ui/AdminHeader';
import { ImageInput } from './ImageInput';
import { Button } from '../ui/Button';
import {
  Plus,
  Trash,
  FloppyDisk,
  Scissors,
  CalendarBlank,
  Clock,
  CheckCircle,
  WhatsappLogo,
} from '@phosphor-icons/react';

export interface BarbeariaServiceItem {
  id: string;
  name: string;
  durationOrDetail: string;
  price: number;
  description: string;
  image: string;
}

const DEFAULT_BARBEARIA_SERVICES: BarbeariaServiceItem[] = [
  {
    id: 'barbearia-corte-soho',
    name: 'Corte Masculino Soho',
    durationOrDetail: '40 minutos',
    price: 70,
    description: 'Corte social, degradê ou navalhado com acabamento completo e lavagem.',
    image: IMAGES.spaces.lounge,
  },
  {
    id: 'barbearia-barba-terapia',
    name: 'Barba Terapia (Toalha Quente)',
    durationOrDetail: '30 minutos',
    price: 55,
    description: 'Alinhamento e modelagem de barba com toalha quente, óleo essencial e pós-barba.',
    image: IMAGES.spaces.lounge,
  },
  {
    id: 'barbearia-combo-completo',
    name: 'Combo Corte + Barba',
    durationOrDetail: '60 minutos',
    price: 110,
    description: 'Experiência completa de corte + barba terapia com acabamento premium.',
    image: IMAGES.spaces.lounge,
  },
];

const WEEKDAYS = [
  { id: 0, short: 'DOM', label: 'Domingo' },
  { id: 1, short: 'SEG', label: 'Segunda' },
  { id: 2, short: 'TER', label: 'Terça' },
  { id: 3, short: 'QUA', label: 'Quarta' },
  { id: 4, short: 'QUI', label: 'Quinta' },
  { id: 5, short: 'SEX', label: 'Sexta' },
  { id: 6, short: 'SÁB', label: 'Sábado' },
];

const DEFAULT_ALLOWED_DAYS = [1, 2, 3, 4, 5, 6];
const DEFAULT_TIMES = ['15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'];

export function AdminBarbeariaConfig({ onBack }: { onBack: () => void }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'services' | 'bookings'>('services');

  const [items, setItems] = useState<BarbeariaServiceItem[]>(DEFAULT_BARBEARIA_SERVICES);
  const [allowedDays, setAllowedDays] = useState<number[]>(DEFAULT_ALLOWED_DAYS);
  const [availableTimes, setAvailableTimes] = useState<string[]>(DEFAULT_TIMES);
  const [newTimeInput, setNewTimeInput] = useState('');
  const [notes, setNotes] = useState(
    'Atendimento mediante agendamento prévio. Consulte disponibilidade do profissional.'
  );
  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, 'site-content', 'barbearia'));
        if (snap.exists()) {
          const data = snap.data() as any;
          if (Array.isArray(data.items) && data.items.length > 0) {
            setItems(
              data.items.map((m: any, idx: number) => ({
                id: m.id || `barbearia-${idx + 1}`,
                name: String(m.name || ''),
                durationOrDetail: String(m.durationOrDetail || '40 minutos'),
                price: Number(m.price ?? 0) || 0,
                description: String(m.description || ''),
                image: String(m.image || IMAGES.spaces.lounge),
              }))
            );
          }
          if (Array.isArray(data.allowedDays) && data.allowedDays.length > 0) {
            setAllowedDays(data.allowedDays.map(Number).filter((n: number) => n >= 0 && n <= 6));
          }
          if (Array.isArray(data.availableTimes) && data.availableTimes.length > 0) {
            setAvailableTimes(data.availableTimes.map(String));
          }
          if (typeof data.notes === 'string') {
            setNotes(data.notes);
          }
        }
      } catch (e) {
        console.error('Erro ao carregar configurações da barbearia:', e);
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
        const leads = await adminList('leads');
        const filtered = (leads || []).filter((l: any) => {
          const origin = String(l.origin || l.canal || '').toLowerCase();
          return origin.includes('barbearia');
        });
        setBookings(filtered);
      } catch (e) {
        console.error('Erro ao buscar agendamentos da barbearia:', e);
      } finally {
        setLoadingBookings(false);
      }
    }
    loadBookings();
  }, [activeTab]);

  const handleAddService = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `barbearia-${Date.now()}`,
        name: 'Novo Serviço de Barbearia',
        durationOrDetail: '30 minutos',
        price: 60,
        description: '',
        image: IMAGES.spaces.lounge,
      },
    ]);
  };

  const handleUpdateService = (id: string, patch: Partial<BarbeariaServiceItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const handleRemoveService = (id: string) => {
    if (!confirm('Remover este serviço de barbearia?')) return;
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const toggleDay = (dayId: number) => {
    setAllowedDays((prev) =>
      prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId].sort((a, b) => a - b)
    );
  };

  const handleAddTime = () => {
    const clean = newTimeInput.trim();
    if (!clean) return;
    if (!availableTimes.includes(clean)) {
      setAvailableTimes((prev) => [...prev, clean].sort());
    }
    setNewTimeInput('');
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage('');
    try {
      const payload = {
        items,
        allowedDays,
        availableTimes,
        notes,
        updatedAt: new Date().toISOString(),
      };
      const res = await adminSave('site-content', 'barbearia', payload);
      if (!res.success) {
        throw new Error(res.error || 'Falha ao salvar barbearia');
      }
      setSaveMessage('Configurações da Barbearia salvas com sucesso!');
      setTimeout(() => setSaveMessage(''), 3500);
    } catch (e: any) {
      if (!String(e?.message || '').includes('TRIAL_READONLY_BLOCKED')) {
        alert('Erro ao salvar configurações da Barbearia.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-6 md:p-8 space-y-6">
      <AdminHeader title="Barbearia" onBack={onBack}>
        <div className="flex items-center gap-3 flex-wrap">
          {saveMessage && (
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-oswald uppercase tracking-wider">
              <CheckCircle size={16} weight="fill" /> {saveMessage}
            </span>
          )}
          <Button onClick={handleSave} disabled={saving} className="btn-admin-secondary">
            <FloppyDisk size={16} weight="bold" />
            {saving ? 'Salvando...' : 'Salvar Barbearia'}
          </Button>
        </div>
      </AdminHeader>

      <div className="flex gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('services')}
          className={`px-4 py-2 rounded-lg font-oswald text-xs uppercase tracking-widest border transition-all cursor-pointer ${
            activeTab === 'services'
              ? 'bg-[#EC222C] text-white border-[#EC222C]'
              : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
          }`}
        >
          <Scissors size={14} className="inline mr-1.5" /> Serviços e Agenda
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2 rounded-lg font-oswald text-xs uppercase tracking-widest border transition-all cursor-pointer ${
            activeTab === 'bookings'
              ? 'bg-[#EC222C] text-white border-[#EC222C]'
              : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
          }`}
        >
          <CalendarBlank size={14} className="inline mr-1.5" /> Agendamentos ({bookings.length})
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center font-oswald uppercase tracking-widest text-[#EC222C] animate-pulse">
          Carregando configurações da Barbearia...
        </div>
      ) : activeTab === 'services' ? (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-oswald text-lg uppercase tracking-widest text-white">
                Catálogo de Serviços
              </h3>
              <p className="text-xs text-gray-400 font-barlow">
                Cadastre cortes, barba terapia, combos e valores do serviço de barbearia do Clube Soho.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddService}
              className="px-4 py-2 rounded-lg bg-[#EC222C]/20 border border-[#EC222C]/50 text-white hover:bg-[#EC222C] font-oswald text-xs uppercase tracking-widest flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Plus size={15} weight="bold" /> Adicionar Serviço
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-black/40 border border-white/10 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => handleUpdateService(item.id, { name: e.target.value })}
                    className="flex-1 bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white font-oswald uppercase tracking-wider text-sm"
                    placeholder="Nome do serviço"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveService(item.id)}
                    className="p-2 rounded-lg bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
                    title="Remover serviço"
                  >
                    <Trash size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-oswald uppercase tracking-wider text-gray-400 mb-1">
                      Duração / Detalhe
                    </label>
                    <input
                      type="text"
                      value={item.durationOrDetail}
                      onChange={(e) =>
                        handleUpdateService(item.id, { durationOrDetail: e.target.value })
                      }
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
                      placeholder="Ex: 40 minutos"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-oswald uppercase tracking-wider text-gray-400 mb-1">
                      Valor (R$)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="1"
                      value={item.price}
                      onChange={(e) =>
                        handleUpdateService(item.id, { price: Number(e.target.value) || 0 })
                      }
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-oswald uppercase tracking-wider text-gray-400 mb-1">
                    Descrição
                  </label>
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => handleUpdateService(item.id, { description: e.target.value })}
                    className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
                    placeholder="Descreva o serviço..."
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-oswald uppercase tracking-wider text-gray-400 mb-1">
                    Link da Imagem
                  </label>
                  <ImageInput
                    value={item.image}
                    onChange={(url) => handleUpdateService(item.id, { image: url })}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/10">
            <div className="bg-black/40 border border-white/10 rounded-xl p-5 space-y-4">
              <h4 className="font-oswald text-sm uppercase tracking-widest text-white flex items-center gap-2">
                <CalendarBlank size={16} /> Dias de Atendimento
              </h4>
              <div className="flex flex-wrap gap-2">
                {WEEKDAYS.map((day) => {
                  const active = allowedDays.includes(day.id);
                  return (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => toggleDay(day.id)}
                      className={`px-3 py-2 rounded-lg font-oswald text-xs uppercase tracking-wider border cursor-pointer transition-all ${
                        active
                          ? 'bg-[#EC222C]/25 border-[#EC222C] text-white'
                          : 'bg-black/40 border-white/10 text-gray-500 hover:text-white'
                      }`}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-[11px] font-oswald uppercase tracking-wider text-gray-400 mb-1">
                  Observação / Aviso
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
                />
              </div>
            </div>

            <div className="bg-black/40 border border-white/10 rounded-xl p-5 space-y-4">
              <h4 className="font-oswald text-sm uppercase tracking-widest text-white flex items-center gap-2">
                <Clock size={16} /> Horários Disponíveis
              </h4>
              <div className="flex flex-wrap gap-2">
                {availableTimes.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white text-xs font-mono"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() =>
                        setAvailableTimes((prev) => prev.filter((item) => item !== t))
                      }
                      className="text-red-400 hover:text-red-300 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="time"
                  value={newTimeInput}
                  onChange={(e) => setNewTimeInput(e.target.value)}
                  className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddTime}
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-oswald text-xs uppercase tracking-wider cursor-pointer"
                >
                  Adicionar Horário
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {loadingBookings ? (
            <div className="py-10 text-center text-gray-400 font-oswald uppercase tracking-widest animate-pulse">
              Carregando agendamentos...
            </div>
          ) : bookings.length === 0 ? (
            <div className="py-12 text-center border border-white/10 rounded-xl bg-black/30">
              <Scissors size={32} className="mx-auto text-gray-500 mb-2" />
              <p className="font-oswald uppercase tracking-widest text-sm text-gray-400">
                Nenhum agendamento de barbearia registrado ainda.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((b, i) => (
                <div
                  key={b.id || i}
                  className="bg-black/40 border border-white/10 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-oswald uppercase text-white tracking-wider">
                      {b.name || b.nome || 'Cliente'}
                    </p>
                    <p className="text-xs text-gray-400 font-barlow">
                      {b.reservationDate || b.data || '-'} {b.reservationTime || b.hora || ''} •{' '}
                      {b.notes || b.servico || 'Barbearia'}
                    </p>
                  </div>
                  {(b.phone || b.whatsapp) && (
                    <a
                      href={`https://wa.me/55${String(b.phone || b.whatsapp).replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-oswald uppercase tracking-wider"
                    >
                      <WhatsappLogo size={15} weight="fill" /> WhatsApp
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
