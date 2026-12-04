import { LogOut, Search, X } from 'lucide-react';
import type { UserProfile } from '../types/music';
import { StarburstLogo } from './StarburstLogo';

export type ActiveTab = 'home' | 'library';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  user: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export function TopBar({
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  user,
  onOpenAuth,
  onLogout,
}: TopBarProps) {
  return (
    <header className="md:sticky md:top-0 z-40 bg-[#050505]/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => {
            onSelectTab('home');
            onSearchChange('');
          }}
          className="inline-flex items-center gap-2.5 text-white hover:text-[#E10600] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="NOISE Início"
        >
          <StarburstLogo className="w-7 h-7 text-white" />
          <span className="font-display text-2xl tracking-wider leading-none">
            NOISE
          </span>
        </button>

        {/* Search Input + Navigation */}
        <div className="flex-1 max-w-xl flex items-center gap-6">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeTab !== 'home') {
                  onSelectTab('home');
                }
              }}
              aria-label="O que você quer ouvir hoje?"
              placeholder="O que você quer ouvir hoje?"
              className="w-full h-10 pl-10 pr-9 rounded-full bg-white/10 border border-white/15 text-sm text-white placeholder:text-neutral-400 focus:outline-none focus:border-[#E10600] focus:bg-black transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => onSelectTab('home')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                activeTab === 'home'
                  ? 'text-white border-[#E10600]'
                  : 'text-neutral-400 border-transparent hover:text-white'
              }`}
            >
              Explorar
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('library')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                activeTab === 'library'
                  ? 'text-white border-[#E10600]'
                  : 'text-neutral-400 border-transparent hover:text-white'
              }`}
            >
              Biblioteca
            </button>
          </nav>
        </div>

        {/* Zone 3: Primary Account Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab(activeTab === 'library' ? 'home' : 'library')}
            className="lg:hidden text-xs font-semibold text-neutral-300 hover:text-white px-2.5 py-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {activeTab === 'library' ? 'Explorar' : 'Biblioteca'}
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectTab('library')}
                className="hidden sm:inline-block text-xs font-semibold text-neutral-200 hover:text-white truncate max-w-[140px] cursor-pointer"
                title={user.email}
              >
                {user.name}
              </button>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sair da conta"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white bg-neutral-900 hover:bg-[#E10600] border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-5 py-2 text-xs font-bold uppercase tracking-wider text-white bg-[#E10600] hover:bg-[#ff160f] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              Entrar
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
