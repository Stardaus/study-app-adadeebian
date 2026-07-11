import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';

const AVATARS = ['👦', '👧', '🦁', '🐨', '🐼', '🐯', '🦊', '🦉', '🦄', '🦖'];

export const ProfileSelect: React.FC = () => {
  const { profiles, createProfile, selectProfile, deleteProfile } = useAppState();
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0]);
  const [isCreating, setIsCreating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createProfile(name.trim(), selectedAvatar);
    setName('');
    setIsCreating(false);
  };

  return (
    <div className="max-w-md mx-auto w-full px-4 py-8">
      <div className="text-center mb-8">
        <div className="inline-block p-4 bg-teal-50 dark:bg-teal-950/30 rounded-full mb-3">
          <img src="./logo.jpg" alt="Logo AdaDebian" className="w-20 h-20 rounded-2xl object-cover shadow-md" />
        </div>
        <h1 className="text-3xl font-display font-bold text-teal-600 dark:text-teal-400">AdaDebian</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Aplikasi Pembelajaran KAFA Tahun 2</p>
      </div>

      {!isCreating ? (
        <div className="glass-panel p-6 rounded-3xl shadow-xl">
          <h2 className="text-xl font-semibold mb-4 text-center">Siapa yang mahu belajar?</h2>
          
          {profiles.length === 0 ? (
            <div className="text-center py-6 text-slate-500 dark:text-slate-400">
              <p className="mb-4">Tiada profil murid lagi.</p>
              <button
                onClick={() => setIsCreating(true)}
                className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-2xl shadow-lg transition-all transform hover:scale-[1.02]"
              >
                Cipta Profil Pertama ➕
              </button>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                {profiles.map(p => (
                  <div
                    key={p.id}
                    className="relative group p-4 border border-slate-200 dark:border-slate-800 hover:border-teal-500 dark:hover:border-teal-500 rounded-2xl bg-white/50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-900 text-center cursor-pointer transition-all shadow-sm hover:shadow-md"
                    onClick={() => selectProfile(p.id)}
                  >
                    <div className="text-5xl mb-2">{p.avatar}</div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">{p.name}</div>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Adakah anda pasti mahu memadam profil ${p.name}?`)) {
                          deleteProfile(p.id);
                        }
                      }}
                      className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Padam Profil"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
              
              <button
                onClick={() => setIsCreating(true)}
                className="w-full py-3 border-2 border-dashed border-teal-300 dark:border-teal-800 text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/20 font-medium rounded-2xl transition-all"
              >
                Tambah Profil Murid Baru ➕
              </button>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-3xl shadow-xl">
          <h2 className="text-xl font-semibold mb-4 text-center">Cipta Profil Murid Baru</h2>
          
          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">Nama Murid</label>
            <input
              type="text"
              required
              maxLength={20}
              placeholder="Masukkan nama..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-950/50 focus:outline-none focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-2">Pilih Avatar</label>
            <div className="grid grid-cols-5 gap-3 p-2 bg-slate-50 dark:bg-slate-950/40 rounded-xl">
              {AVATARS.map(avatar => (
                <button
                  type="button"
                  key={avatar}
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`text-3xl p-2 rounded-xl transition-all transform hover:scale-110 ${
                    selectedAvatar === avatar 
                      ? 'bg-teal-500 shadow-md scale-105' 
                      : 'hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium rounded-xl transition-all"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-xl shadow-lg transition-all"
            >
              Simpan
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
