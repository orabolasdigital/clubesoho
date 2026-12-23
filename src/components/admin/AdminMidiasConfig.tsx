import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export function AdminMidiasConfig() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: 'MÍDIAS SOCIAIS E VÍDEOS',
    description: 'Acompanhe nossos conteúdos exclusivos',
    links: [] as any[],
    categories: ['XVIDEOS', 'TWITTER / X', 'INSTAGRAM', 'OUTRO'] as string[]
  });

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const snap = await getDoc(doc(db, 'settings', 'midias_config'));
      if (snap.exists()) {
        const data = snap.data();
        setFormData({
          title: data.title || 'MÍDIAS SOCIAIS E VÍDEOS',
          description: data.description || 'Acompanhe nossos conteúdos exclusivos',
          links: data.links || [],
          categories: data.midiaCategories && data.midiaCategories.length > 0 ? data.midiaCategories : ['XVIDEOS', 'TWITTER / X', 'INSTAGRAM', 'OUTRO']
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const mediaItems = formData.links.map(link => ({
        title: link.title || '',
        url: link.url || '',
        link: link.url || '',
        platform: link.platform || '',
        img: link.img || '',
        status: (link.status || 'Ativo').toLowerCase()
      }));

      const payload = {
        title: formData.title,
        description: formData.description,
        links: formData.links,
        mediaItems: mediaItems,
        midiaCategories: formData.categories
      };
      await setDoc(doc(db, 'settings', 'midias_config'), payload, { merge: true });
      alert('Mídias salvas com sucesso!');
    } catch (e) {
      alert('Erro ao salvar mídias.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddField = () => {
    setFormData({
      ...formData,
      links: [
        ...formData.links,
        { title: '', url: '', img: '', platform: formData.categories[0] || 'OUTRO', status: 'Ativo' }
      ]
    });
  };

  const handleRemoveField = (index: number) => {
    setFormData({
      ...formData,
      links: formData.links.filter((_, idx) => idx !== index)
    });
  };

  const handleChange = (index: number, key: string, value: string) => {
    const newList = [...formData.links];
    newList[index] = { ...newList[index], [key]: value };
    setFormData({ ...formData, links: newList });
  };

  if (loading) return <div className="p-4 text-[#d10a0a] animate-pulse">Carregando mídias...</div>;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#0A0A0A] p-4 border border-white/5 rounded">
        <div className="text-gray-400 font-barlow text-sm">
          Gerencie os links de vídeos e mídias oficiais do Clube Soho exibidos no sistema.
        </div>
      </div>

      <div className="mb-6 p-4 border border-white/10 bg-[#0a0a0a]">
        <label className="block text-white font-oswald uppercase tracking-widest text-sm mb-2 text-[#d10a0a]">
          Ordem e Nomes das Categorias de Mídia (Uma por linha)
        </label>
        <p className="text-xs text-gray-500 mb-3 font-barlow">
          A ordem das linhas nesta caixa define a ordem das categorias na página Guias. 
          Se você alterar o nome de uma categoria aqui, certifique-se de atualizá-la nos itens abaixo também.
        </p>
        <textarea
          rows={4}
          value={formData.categories.join('\n')}
          onChange={(e) => setFormData({ ...formData, categories: e.target.value.split('\n') })}
          className="w-full bg-black border border-white/10 text-white p-3 font-mono text-sm outline-none focus:border-[#d10a0a] transition-colors"
          placeholder="XVIDEOS&#10;TWITTER / X&#10;INSTAGRAM&#10;OUTRO"
        />
      </div>

          {(() => {
             const cats = formData.categories.map(c => c.trim()).filter(Boolean);
             if (cats.length === 0) cats.push('OUTRO');

             return cats.map(cat => {
                const itemsInCat = formData.links.map((link, idx) => ({ ...link, originalIndex: idx })).filter(m => {
                   const mCat = m.platform?.trim() || cats[0];
                   return mCat === cat || (!cats.includes(mCat) && cat === cats[cats.length - 1]);
                });
                if (itemsInCat.length === 0 && cat !== cats[0]) return null;

                return (
                  <div key={cat} className="mb-8">
                     <h3 className="font-oswald text-lg uppercase tracking-widest text-[#d10a0a] mb-3">{cat}</h3>
                     <div className="overflow-x-auto border border-white/10 bg-black">
                       <table className="w-full border-collapse text-left text-white font-barlow text-sm">
                         <thead>
                           <tr className="border-b border-white/10 bg-[#0A0A0A] font-oswald text-xs uppercase tracking-widest text-gray-400">
                             <th className="p-3 border-r border-white/10 min-w-[200px]">Título</th>
                             <th className="p-3 border-r border-white/10 min-w-[250px]">Link</th>
                             <th className="p-3 border-r border-white/10 min-w-[150px]">Categoria (Plataforma)</th>
                             <th className="p-3 border-r border-white/10 min-w-[250px]">Thumbnail (URL + Imagem)</th>
                             <th className="p-3 border-r border-white/10 min-w-[100px] text-center">Status</th>
                             <th className="p-2 text-center w-12"></th>
                           </tr>
                         </thead>
                         <tbody>
                           {itemsInCat.length === 0 ? (
                             <tr>
                               <td colSpan={6} className="p-8 text-center text-gray-500 font-barlow">
                                  Nenhuma mídia nesta categoria.
                               </td>
                             </tr>
                           ) : (
                             itemsInCat.map((ml) => {
                               const i = ml.originalIndex;
                               return (
                               <tr key={i} className="border-b border-white/5 hover:bg-white/5">
                                 <td className="p-1 border-r border-white/10">
                                   <input 
                                     type="text" 
                                     value={ml.title || ''} 
                                     onChange={e => handleChange(i, 'title', e.target.value)} 
                                     placeholder="Título da mídia / vídeo"
                                     className="w-full bg-transparent border-0 outline-none text-white py-1.5 px-2 focus:bg-white/5 transition-colors"
                                   />
                                 </td>
                                 <td className="p-1 border-r border-white/10">
                                   <input 
                                     type="text" 
                                     value={ml.url || ''} 
                                     onChange={e => handleChange(i, 'url', e.target.value)} 
                                     placeholder="https://..."
                                     className="w-full bg-transparent border-0 outline-none text-white py-1.5 px-2 text-xs focus:bg-white/5 transition-colors font-mono"
                                   />
                                 </td>
                                 <td className="p-1 border-r border-white/10">
                                   <select 
                                     value={ml.platform || cats[0]} 
                                     onChange={e => handleChange(i, 'platform', e.target.value)}
                                     className="w-full bg-black border border-white/10 text-white p-1.5 text-xs outline-none focus:border-[#d10a0a]"
                                   >
                                     {cats.map(catOpt => (
                                       <option key={catOpt} value={catOpt}>{catOpt}</option>
                                     ))}
                                     {!cats.includes(ml.platform) && ml.platform && (
                                       <option value={ml.platform}>{ml.platform} (Desconhecida)</option>
                                     )}
                                   </select>
                                 </td>
                                 <td className="p-1 border-r border-white/10">
                                   <div className="flex items-center gap-2">
                                     {ml.img ? (
                                       <img 
                                         src={ml.img} 
                                         alt="Preview" 
                                         referrerPolicy="no-referrer"
                                         className="w-8 h-8 object-cover rounded-sm border border-white/20 shrink-0"
                                         onError={(e) => {
                                           (e.target as HTMLImageElement).style.display = 'none';
                                         }}
                                       />
                                     ) : (
                                       <span className="text-[10px] text-gray-600 shrink-0">S/I</span>
                                     )}
                                     <input 
                                       type="text" 
                                       value={ml.img || ''} 
                                       onChange={e => handleChange(i, 'img', e.target.value)} 
                                       placeholder="URL da imagem (jpg, webp, png)"
                                       className="w-full bg-transparent border-0 outline-none text-white py-1.5 px-2 text-xs focus:bg-white/5 transition-colors font-mono flex-1"
                                     />
                                   </div>
                                 </td>
                                 <td className="p-1 border-r border-white/10 text-center">
                                   <select 
                                     value={ml.status || 'Ativo'} 
                                     onChange={e => handleChange(i, 'status', e.target.value)}
                                     className="bg-black border border-white/10 text-white p-1 text-xs outline-none focus:border-[#d10a0a] mx-auto block"
                                   >
                                     <option value="Ativo">🟢 Ativo</option>
                                     <option value="Inativo">🔴 Inativo</option>
                                   </select>
                                 </td>
                                 <td className="p-2 text-center">
                                   <button 
                                     type="button" 
                                     onClick={() => handleRemoveField(i)} 
                                     title="Excluir"
                                     className="text-red-500 hover:text-red-400 transition-colors p-1"
                                   >
                                     <i className="ph ph-trash text-lg"></i>
                                   </button>
                                 </td>
                               </tr>
                               );
                             })
                           )}
                         </tbody>
                       </table>
                     </div>
                  </div>
                );
             });
          })()}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <button 
          type="button" 
          onClick={handleAddField} 
          className="bg-black hover:bg-white/5 border border-white/15 text-[#d10a0a] font-oswald text-xs uppercase tracking-wider px-4 py-2.5 transition-all flex items-center gap-2 cursor-pointer self-start"
        >
          <i className="ph ph-plus-circle text-base"></i> Adicionar Mídia
        </button>

        <button 
          type="submit" 
          className="bg-[#d10a0a] text-white font-oswald font-bold px-8 py-3 uppercase tracking-widest hover:bg-[#b00808] transition-all flex items-center gap-2 cursor-pointer"
          disabled={saving}
        >
          {saving ? <i className="ph ph-spinner animate-spin text-xl"></i> : <i className="ph ph-floppy-disk text-xl"></i>}
          {saving ? 'Salvando...' : 'Salvar Mídias'}
        </button>
      </div>
    </form>
  );
}
