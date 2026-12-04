import { useState, type FormEvent } from 'react';
import { Check, Plus, X } from 'lucide-react';
import type { Playlist, Track } from '../types/music';
import { validatePlaylistName } from '../utils/authValidation';

interface PlaylistPickerModalProps {
  track: Track;
  playlists: Playlist[];
  onClose: () => void;
  onToggleTrackInPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  onCreatePlaylistWithTrack: (name: string, trackId: string) => Promise<string | null>;
}

export function PlaylistPickerModal({
  track,
  playlists,
  onClose,
  onToggleTrackInPlaylist,
  onCreatePlaylistWithTrack,
}: PlaylistPickerModalProps) {
  const [newName, setNewName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const validationError = validatePlaylistName(newName);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSaving(true);
    const serverErr = await onCreatePlaylistWithTrack(newName.trim(), track.id);
    setSaving(false);
    if (serverErr) {
      setError(serverErr);
    } else {
      setNewName('');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="playlist-picker-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#121212] border border-white/15 rounded-2xl p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2
              id="playlist-picker-title"
              className="font-display text-2xl text-white uppercase tracking-tight"
            >
              Salvar em Playlist
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5 truncate max-w-[300px]">
              {track.title} · {track.artist}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar seletor de playlist"
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-[#E10600] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Existing playlists */}
        <div className="space-y-2 max-h-56 overflow-y-auto mb-5">
          {playlists.length === 0 ? (
            <p className="text-xs text-neutral-500 py-3">
              Você ainda não criou nenhuma playlist. Crie a primeira abaixo.
            </p>
          ) : (
            playlists.map((pl) => {
              const hasTrack = pl.trackIds.includes(track.id);
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => onToggleTrackInPlaylist(pl.id, track.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    hasTrack
                      ? 'bg-[#E10600]/15 border-[#E10600] text-white'
                      : 'bg-[#0A0A0A] border-white/10 text-neutral-300 hover:border-white/30'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{pl.name}</p>
                    <p className="text-[11px] text-neutral-400 tabular-nums">
                      {pl.trackIds.length} {pl.trackIds.length === 1 ? 'faixa' : 'faixas'}
                    </p>
                  </div>
                  <span
                    className={`w-6 h-6 rounded flex items-center justify-center ${
                      hasTrack ? 'bg-[#E10600] text-white' : 'border border-white/20 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Create new playlist inline */}
        <form onSubmit={handleCreate} className="pt-4 border-t border-white/10">
          <label
            htmlFor="new-playlist-inline"
            className="block text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-1.5"
          >
            Nova Playlist
          </label>
          <div className="flex items-center gap-2">
            <input
              id="new-playlist-inline"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex: Treino Pesado"
              className="flex-1 h-10 px-3 rounded-lg bg-[#0A0A0A] border border-white/15 text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:border-[#E10600]"
            />
            <button
              type="submit"
              disabled={saving}
              className="h-10 px-4 rounded-lg bg-[#E10600] hover:bg-[#ff1b14] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Criar</span>
            </button>
          </div>
          {error && (
            <p className="mt-1.5 text-xs text-red-400" role="alert">
              {error}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
