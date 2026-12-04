import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { motion } from 'motion/react';
import type { Album, GenreFilter, OriginFilter } from '../types/music';
import { GrainyCover } from './GrainyCover';

interface AlbumsSectionProps {
  albums: Album[];
  selectedGenre: GenreFilter;
  onSelectGenre: (genre: GenreFilter) => void;
  selectedOrigin: OriginFilter;
  onSelectOrigin: (origin: OriginFilter) => void;
  playingAlbumId: string | null;
  isPlaying: boolean;
  onPlayAlbum: (album: Album) => void;
  onOpenAlbum: (album: Album) => void;
}

const GENRE_TABS: GenreFilter[] = ['TUDO', 'RAP', 'TRAP', 'DRILL', 'UNDERGROUND', 'CYPHER'];
const ORIGIN_TABS: OriginFilter[] = ['Todos', 'Nacional', 'Internacional'];

export function AlbumsSection({
  albums,
  selectedGenre,
  onSelectGenre,
  selectedOrigin,
  onSelectOrigin,
  playingAlbumId,
  isPlaying,
  onPlayAlbum,
  onOpenAlbum,
}: AlbumsSectionProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const scrollRow = (direction: 'left' | 'right') => {
    if (!scrollerRef.current) return;
    const distance = direction === 'left' ? -460 : 460;
    scrollerRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  };

  return (
    <section
      aria-labelledby="sound-of-streets-heading"
      className="relative bg-[#050505] py-10 sm:py-12 overflow-hidden"
    >
      {/* Decorative right-edge crimson starburst silhouette echoing Frame_4 */}
      <svg
        viewBox="0 0 200 200"
        fill="none"
        aria-hidden="true"
        className="hidden lg:block absolute -right-24 top-1/2 -translate-y-1/2 w-72 h-72 text-[#E10600]/25 pointer-events-none"
      >
        <path
          d="M100 5L118 72L182 38L134 94L195 112L130 124L168 182L108 138L88 195L82 130L18 164L66 108L5 90L70 78L32 20L92 64L100 5Z"
          stroke="currentColor"
          strokeWidth="2.5"
        />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Title & Origin Filter */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2
              id="sound-of-streets-heading"
              className="font-display text-3xl sm:text-4xl tracking-wide text-white uppercase"
            >
              SOUND OF THE STREETS
            </h2>
            <p className="text-sm text-neutral-400 mt-1">
              Álbuns em preto e branco granulado · Rap e Trap sem filtro
            </p>
          </div>

          {/* Origin Segmented Control + Carousel Arrows */}
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div
              role="group"
              aria-label="Filtrar por cena"
              className="inline-flex items-center gap-1 p-1 bg-[#111111] border border-white/10 rounded-lg"
            >
              {ORIGIN_TABS.map((origin) => {
                const active = selectedOrigin === origin;
                return (
                  <button
                    key={origin}
                    type="button"
                    onClick={() => onSelectOrigin(origin)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-black'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {origin}
                  </button>
                );
              })}
            </div>

            {albums.length > 5 && (
              <div className="hidden md:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollRow('left')}
                  aria-label="Álbuns anteriores"
                  className="w-9 h-9 rounded-lg bg-[#111111] border border-white/15 hover:border-[#E10600] text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollRow('right')}
                  aria-label="Próximos álbuns"
                  className="w-9 h-9 rounded-lg bg-[#111111] border border-white/15 hover:border-[#E10600] text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Genre Filter Bar matching Frame_4 & image_af9be8e3 */}
        <div
          role="tablist"
          aria-label="Filtrar por subgênero"
          className="flex items-center gap-2.5 overflow-x-auto pb-2 mb-7"
        >
          {GENRE_TABS.map((genre) => {
            const active = selectedGenre === genre;
            return (
              <button
                key={genre}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectGenre(genre)}
                className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                  active
                    ? 'bg-[#E10600] border-[#E10600] text-white'
                    : 'bg-[#121212] border-white/20 text-neutral-300 hover:border-white/50 hover:text-white'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {albums.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#0E0E0E] p-10 text-center">
            <p className="text-base font-semibold text-white">
              Nenhum álbum encontrado para esse filtro.
            </p>
            <p className="text-sm text-neutral-400 mt-1">
              Tente limpar a busca ou selecionar &ldquo;TUDO&rdquo; para ver todo o catálogo.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectGenre('TUDO');
                onSelectOrigin('Todos');
              }}
              className="mt-4 px-5 py-2 rounded-lg bg-[#E10600] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Mostrar todos os álbuns
            </button>
          </div>
        ) : (
          <div
            ref={scrollerRef}
            className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory"
          >
            {albums.map((album, idx) => {
              const isCurrentPlaying = playingAlbumId === album.id && isPlaying;
              return (
                <motion.article
                  key={album.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.2) }}
                  className="group flex flex-col w-[180px] sm:w-[210px] lg:w-[calc((100%-5rem)/5)] shrink-0 snap-start"
                >
                  <div className="relative aspect-square rounded-lg overflow-hidden border border-white/15 group-hover:border-[#E10600]/80 transition-colors bg-[#111]">
                    <button
                      type="button"
                      onClick={() => onOpenAlbum(album)}
                      aria-label={`Abrir álbum ${album.title} de ${album.artist}`}
                      className="block w-full h-full text-left cursor-pointer"
                    >
                      <GrainyCover
                        src={album.coverUrl}
                        alt={`${album.title} — ${album.artist}`}
                        variant={album.coverVariant}
                        isPlaying={isCurrentPlaying}
                        className="w-full h-full"
                      />
                    </button>

                    {/* Red circular Play button overlay matching image_af9be8e3 */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPlayAlbum(album);
                      }}
                      aria-label={
                        isCurrentPlaying
                          ? `Pausar álbum ${album.title}`
                          : `Tocar álbum ${album.title}`
                      }
                      className={`absolute bottom-3 left-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-[#E10600] hover:bg-[#ff1e17] text-white flex items-center justify-center shadow-lg shadow-black/70 transition-all duration-200 cursor-pointer ${
                        isCurrentPlaying
                          ? 'opacity-100 scale-105'
                          : 'opacity-90 group-hover:opacity-100 group-hover:scale-110'
                      }`}
                    >
                      {isCurrentPlaying ? (
                        <Pause className="w-5 h-5 fill-current" />
                      ) : (
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      )}
                    </button>
                  </div>

                  {/* Clean unboxed album title & metadata */}
                  <button
                    type="button"
                    onClick={() => onOpenAlbum(album)}
                    className="mt-3 text-left cursor-pointer"
                  >
                    <h3 className="font-display text-base sm:text-lg tracking-wide text-white group-hover:text-[#E10600] transition-colors uppercase truncate">
                      {album.title}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-neutral-400 truncate">
                      <span className="truncate">{album.artist}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{album.origin}</span>
                    </div>
                  </button>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
