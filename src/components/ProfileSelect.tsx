import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';

const AVATARS = ['👦', '👧', '🦁', '🐨', '🐼', '🐯', '🦊', '🦉', '🦄', '🦖'];

export const ProfileSelect: React.FC = () => {
  const { profiles, createProfile, selectProfile, deleteProfile } = useAppState();
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [isCreating, setIsCreating] = useState(false);
  const [justCreated, setJustCreated] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createProfile(name.trim(), selectedAvatar);
    setJustCreated(name.trim());
    setName('');
    setIsCreating(false);
    setTimeout(() => setJustCreated(null), 2000);
  };

  return (
    <div className="max-w-sm mx-auto w-full px-4 py-10 animate-fade-slide-in">
      {/* Hero Logo */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl overflow-hidden shadow-2xl mb-4 ring-4 ring-white dark:ring-white/10 animate-scale-in">
          <img src="./logo.jpg" alt="Logo AdaDebian" className="w-full h-full object-cover" />
        </div>
        <h1 className="text-3xl font-display font-bold text-gradient mb-1">AdaDebian</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Aplikasi Pembelajaran KAFA Tahun 2</p>
        <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 bg-teal-50 dark:bg-teal-950/30 rounded-full border border-teal-100 dark:border-teal-900/40">
          <span className="text-xs text-teal-600 dark:text-teal-400 font-semibold">📖 Silabus KAFA / UPKK Malaysia</span>
        </div>
      </div>

      {/* Profiles Grid */}
      {profiles.length > 0 && (
        <div className="mb-6">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 text-center">Pilih Profil Murid</p>
          <div className="grid grid-cols-2 gap-2.5">
            {profiles.map((profile, i) => (
              <button
                key={profile.id}
                onClick={() => selectProfile(profile.id)}
                className={`relative flex items-center gap-3 p-3.5 rounded-2xl border transition-all duration-200 text-left group hover:-translate-y-0.5 hover:shadow-md animate-slide-up`}
                style={{ animationDelay: `${i * 0.07}s`, 
                  background: justCreated === profile.name ? 'rgb(240 253 250)' : undefined,
                  borderColor: 'rgb(226 232 240)'
                }}
              >
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-50 to-blue-50 dark:from-teal-950/30 dark:to-blue-950/30 flex items-center justify-center text-2xl shadow-sm flex-shrink-0">
                  {profile.avatar}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-800 dark:text-slate-200 text-sm truncate">{profile.name}</p>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">Murid aktif</p>
                </div>
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteProfile(profile.id); }}
                    className="w-5 h-5 flex items-center justify-center text-[10px] bg-red-50 hover:bg-red-100 dark:bg-red-950/30 text-red-400 rounded-full"
                    title="Padam profil"
                  >
                    ✕
                  </button>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Create Profile */}
      {isCreating ? (
        <div className="glass-panel rounded-3xl p-5 border border-teal-100 dark:border-teal-900/30 animate-scale-in">
          <h3 className="font-bold font-display text-slate-800 dark:text-slate-200 mb-4 text-center">
            ✨ Profil Baru
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Avatar Picker */}
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-2">Pilih Avatar</p>
              <div className="grid grid-cols-5 gap-2">
                {AVATARS.map(av => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setSelectedAvatar(av)}
                    className={`h-12 rounded-xl text-2xl flex items-center justify-center transition-all duration-150 ${
                      selectedAvatar === av
                        ? 'bg-teal-500 shadow-md scale-110 ring-2 ring-teal-300'
                        : 'bg-slate-50 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/30 hover:scale-105'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Name Input */}
            <div>
              <label className="text-xs font-semibold text-slate-500 block mb-1.5">Nama Murid</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="cth: Ahmad, Siti…"
                maxLength={30}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder-slate-300 dark:placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 transition-all"
                autoFocus
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={!name.trim()}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                style={{ background: 'linear-gradient(135deg, #0d9488, #0891b2)' }}
              >
                Cipta Profil
              </button>
            </div>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setIsCreating(true)}
          className="w-full py-3.5 rounded-2xl border-2 border-dashed border-teal-200 dark:border-teal-900/40 text-teal-600 dark:text-teal-400 font-bold text-sm hover:bg-teal-50/50 dark:hover:bg-teal-950/10 hover:border-teal-400 dark:hover:border-teal-700 transition-all duration-200 flex items-center justify-center gap-2 group"
        >
          <span className="text-lg group-hover:scale-125 transition-transform duration-200">＋</span>
          Tambah Profil Murid Baru
        </button>
      )}

      <p className="text-center text-[10px] text-slate-300 dark:text-slate-600 mt-6 leading-relaxed">
        Semua data disimpan sepenuhnya di peranti anda. Tiada data dihantar ke mana-mana pelayan.
      </p>
    </div>
  );
};
