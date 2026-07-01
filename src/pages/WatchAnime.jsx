import { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { getAnimeDetails, getAnimeEpisodes } from '../services/api';
import { useWatchlist } from '../context/WatchlistContext';
import { 
  ArrowLeft, Play, Video, ExternalLink, Plus, SkipForward, SkipBack, 
  Settings, Volume2, Globe, Sparkles, AlertTriangle, RefreshCw
} from 'lucide-react';

const WatchAnime = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [anime, setAnime] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [currentEpisode, setCurrentEpisode] = useState(1);
  const [subOrDub, setSubOrDub] = useState(() => localStorage.getItem('animex_preferred_audio') || 'sub');
  const [autoNext, setAutoNext] = useState(() => {
    const stored = localStorage.getItem('animex_auto_next');
    return stored === 'false' ? false : true;
  });
  const [activeServer, setActiveServer] = useState(() => localStorage.getItem('animex_preferred_server') || 'vidlink');

  const [episodePage, setEpisodePage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isEpisodesLoading, setIsEpisodesLoading] = useState(false);
  const [playerError, setPlayerError] = useState(false);

  const { addToWatchlist, getWatchlistItem, addToHistory } = useWatchlist();
  const watchlistItem = getWatchlistItem(id);

  // Load preferred sub/dub preference
  useEffect(() => {
    localStorage.setItem('animex_preferred_audio', subOrDub);
  }, [subOrDub]);

  // Load auto next preference
  useEffect(() => {
    localStorage.setItem('animex_auto_next', String(autoNext));
  }, [autoNext]);

  // Load server preference
  useEffect(() => {
    localStorage.setItem('animex_preferred_server', activeServer);
  }, [activeServer]);

  // Fetch Anime details
  useEffect(() => {
    setIsLoading(true);
    setEpisodes([]);
    setEpisodePage(1);

    const fetchDetails = async () => {
      try {
        const details = await getAnimeDetails(id);
        if (details) {
          setAnime(details);
          
          // Determine initial episode
          const urlEp = searchParams.get('episode');
          if (urlEp) {
            setCurrentEpisode(Number(urlEp));
          } else {
            // Check if there is watch history for this anime
            const storedHistory = localStorage.getItem('animex_history');
            if (storedHistory) {
              const historyArray = JSON.parse(storedHistory);
              const historyItem = historyArray.find(item => item.mal_id === Number(id));
              if (historyItem) {
                setCurrentEpisode(Number(historyItem.episode));
              } else {
                setCurrentEpisode(1);
              }
            } else {
              setCurrentEpisode(1);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching watch page details:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [id, searchParams]);

  // Fetch Anime episodes from MAL
  useEffect(() => {
    const fetchEpisodesData = async () => {
      setIsEpisodesLoading(true);
      try {
        const result = await getAnimeEpisodes(id, episodePage);
        setEpisodes(prev => (
          episodePage === 1 ? result.episodes : [...prev, ...result.episodes]
        ));
        setHasNextPage(result.pagination?.has_next_page || false);
      } catch (error) {
        console.error('Error fetching watch page episodes:', error);
      } finally {
        setIsEpisodesLoading(false);
      }
    };

    fetchEpisodesData();
  }, [id, episodePage]);

  // Log watch history when episode changes
  useEffect(() => {
    if (anime && currentEpisode) {
      addToHistory(anime, currentEpisode, subOrDub);
    }
  }, [currentEpisode, anime, subOrDub]);

  // Handle postMessage events from VidLink player for Auto-Next
  useEffect(() => {
    const handlePlayerMessage = (event) => {
      // Check if message origin matches VidLink domains
      if (event.origin.includes('vidlink.pro') || event.origin.includes('vidlink')) {
        const data = event.data;
        if (data) {
          // Detect video ending
          const isVideoEnded = 
            (data.type === 'PLAYER_EVENT' && data.data?.event === 'ended') || 
            data.event === 'ended' || 
            data === 'vidlink_ended';
          
          if (isVideoEnded) {
            console.log('VidLink Player: Episode ended, autoNext =', autoNext);
            if (autoNext) {
              handleNextEpisode();
            }
          }
        }
      }
    };

    window.addEventListener('message', handlePlayerMessage);
    return () => {
      window.removeEventListener('message', handlePlayerMessage);
    };
  }, [currentEpisode, autoNext, anime]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-4">
        <div className="relative w-12 h-12 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-textMuted/20"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-primary animate-spin"></div>
        </div>
        <p className="text-textMuted font-semibold animate-pulse">Initializing Player Room...</p>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-4 text-center">
        <AlertTriangle className="w-16 h-16 text-primary animate-bounce" />
        <h2 className="text-3xl font-bold text-textMain">Player Loading Failed</h2>
        <p className="text-textMuted max-w-lg">
          We could not load streaming configurations for this anime ID. The Jikan API may be experiencing issues or the ID is invalid.
        </p>
        <Link to="/" className="mt-4 px-6 py-3 rounded-full bg-primary text-white font-semibold hover:bg-primary/90 transition-all">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const title = anime.title_english || anime.title;
  const coverImage = anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url;
  const totalEpisodes = anime.episodes || (episodes.length > 0 ? episodes.length : Math.max(1, currentEpisode + 5));

  // Grouping episode pagination (blocks of 24 episodes) for clean layout
  const episodesPerBlock = 24;
  const totalBlocks = Math.max(1, Math.ceil(totalEpisodes / episodesPerBlock));
  const currentBlockIndex = Math.floor((currentEpisode - 1) / episodesPerBlock);

  // Generate array of episodes for current block
  const startEp = currentBlockIndex * episodesPerBlock + 1;
  const endEp = Math.min(totalEpisodes, (currentBlockIndex + 1) * episodesPerBlock);
  const blockEpisodes = Array.from({ length: Math.max(1, endEp - startEp + 1) }, (_, i) => startEp + i);

  // Scan relations for seasons (prequels/sequels)
  const seasonRelations = anime.relations?.flatMap(rel => {
    if (rel.relation === 'Prequel' || rel.relation === 'Sequel' || rel.relation === 'Alternative version') {
      return rel.entry.filter(entry => entry.type === 'anime').map(entry => ({
        relation: rel.relation,
        mal_id: entry.mal_id,
        name: entry.name
      }));
    }
    return [];
  }) || [];

  const handleNextEpisode = () => {
    if (currentEpisode < totalEpisodes) {
      setCurrentEpisode(prev => prev + 1);
      setPlayerError(false);
    }
  };

  const handlePrevEpisode = () => {
    if (currentEpisode > 1) {
      setCurrentEpisode(prev => prev - 1);
      setPlayerError(false);
    }
  };

  const currentEpObject = episodes.find(ep => ep.episode === currentEpisode);
  const currentEpTitle = currentEpObject?.title || `Episode ${currentEpisode}`;

  // Stream Player Iframe URL
  const playerUrl = activeServer === 'vidlink'
    ? `https://vidlink.pro/anime/${anime.mal_id}/${currentEpisode}/${subOrDub}?fallback=true`
    : `https://embed.su/embed/anime/${anime.mal_id}/${currentEpisode}`;

  return (
    <div className="min-h-screen bg-background text-textMain pb-16">
      <div className="relative overflow-hidden">
        {/* Background Blur Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-10 filter blur-3xl scale-125 z-0" 
          style={{ backgroundImage: `url(${coverImage})` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/95 via-background/70 to-background"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10">
          {/* Back button */}
          <Link to={`/anime/${anime.mal_id}`} className="inline-flex items-center gap-2 text-textMuted hover:text-primary transition-all mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Details
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.6fr] gap-8 items-start">
            <div className="space-y-6">
              {/* Streaming Board */}
              <div className="rounded-3xl bg-card/60 backdrop-blur-md border border-textMuted/10 p-6 shadow-2xl">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-2.5">
                    <Video className="w-5 h-5 text-primary" />
                    <div>
                      <h2 className="text-xl font-bold flex items-center gap-2">
                        Watching Ep {currentEpisode}
                      </h2>
                      <p className="text-xs text-textMuted max-w-[280px] sm:max-w-md truncate">
                        {currentEpTitle}
                      </p>
                    </div>
                  </div>

                  {/* Server and Sub / Dub Preference Selector */}
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Server Selector */}
                    <div className="flex bg-background border border-textMuted/15 rounded-full p-0.5 overflow-hidden">
                      <button
                        onClick={() => { setActiveServer('vidlink'); setPlayerError(false); }}
                        className={`px-3 py-1.5 rounded-full text-2xs font-extrabold tracking-wider uppercase transition-all cursor-pointer ${
                          activeServer === 'vidlink' ? 'bg-primary text-white shadow-md' : 'text-textMuted hover:text-textMain'
                        }`}
                      >
                        Server 1
                      </button>
                      <button
                        onClick={() => { setActiveServer('embedsu'); setPlayerError(false); }}
                        className={`px-3 py-1.5 rounded-full text-2xs font-extrabold tracking-wider uppercase transition-all cursor-pointer ${
                          activeServer === 'embedsu' ? 'bg-primary text-white shadow-md' : 'text-textMuted hover:text-textMain'
                        }`}
                      >
                        Server 2
                      </button>
                    </div>

                    {/* Sub / Dub Preference Selector */}
                    {activeServer === 'vidlink' && (
                      <div className="flex bg-background border border-textMuted/15 rounded-full p-0.5 overflow-hidden">
                        <button
                          onClick={() => setSubOrDub('sub')}
                          className={`px-3.5 py-1.5 rounded-full text-2xs font-extrabold tracking-wider uppercase transition-all cursor-pointer ${
                            subOrDub === 'sub' ? 'bg-primary text-white shadow-md' : 'text-textMuted hover:text-textMain'
                          }`}
                        >
                          SUB
                        </button>
                        <button
                          onClick={() => setSubOrDub('dub')}
                          className={`px-3.5 py-1.5 rounded-full text-2xs font-extrabold tracking-wider uppercase transition-all cursor-pointer ${
                            subOrDub === 'dub' ? 'bg-primary text-white shadow-md' : 'text-textMuted hover:text-textMain'
                          }`}
                        >
                          DUB
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Player Screen */}
                <div className="aspect-video w-full rounded-2xl overflow-hidden border border-textMuted/10 bg-black relative group shadow-inner">
                  {playerError ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-card p-6 text-center gap-4">
                      <AlertTriangle className="w-12 h-12 text-primary" />
                      <p className="font-semibold">Failed to connect to stream</p>
                      <button 
                        onClick={() => setPlayerError(false)}
                        className="px-4 py-2 bg-primary hover:bg-primary/95 text-white rounded-full text-xs font-bold transition-all"
                      >
                        Retry Playback
                      </button>
                    </div>
                  ) : (
                    <iframe
                      src={playerUrl}
                      title={`${title} episode ${currentEpisode} player`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      loading="lazy"
                      onError={() => setPlayerError(true)}
                    />
                  )}
                </div>

                {/* Player Quick Controls */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 py-4 border-t border-textMuted/10">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handlePrevEpisode}
                      disabled={currentEpisode <= 1}
                      className="inline-flex items-center gap-1.5 rounded-full border border-textMuted/15 bg-background px-4 py-2.5 text-xs font-bold hover:border-primary/40 disabled:opacity-30 disabled:hover:border-textMuted/15 transition-all"
                    >
                      <SkipBack className="w-3.5 h-3.5" /> Previous
                    </button>
                    <button
                      onClick={handleNextEpisode}
                      disabled={currentEpisode >= totalEpisodes}
                      className="inline-flex items-center gap-1.5 rounded-full border border-textMuted/15 bg-background px-4 py-2.5 text-xs font-bold hover:border-primary/40 disabled:opacity-30 disabled:hover:border-textMuted/15 transition-all"
                    >
                      Next <SkipForward className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Auto-Next Switcher */}
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={autoNext} 
                        onChange={(e) => setAutoNext(e.target.checked)} 
                        className="sr-only peer" 
                      />
                      <div className="w-10 h-6 bg-background peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-textMuted after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary/30 peer-checked:after:bg-primary border border-textMuted/25"></div>
                    </div>
                    <span className="text-xs font-bold text-textMain flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-primary" /> Auto Next Episode
                    </span>
                  </label>
                </div>
              </div>

              {/* Related seasons section */}
              {seasonRelations.length > 0 && (
                <div className="rounded-3xl bg-card/60 backdrop-blur-md border border-textMuted/10 p-6 shadow-lg">
                  <h3 className="text-lg font-bold mb-4 border-l-4 border-primary pl-3 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" /> Switch Season / Adaptation
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {seasonRelations.map((rel, idx) => (
                      <button
                        key={`${rel.mal_id}-${idx}`}
                        onClick={() => navigate(`/watch/${rel.mal_id}`)}
                        className="rounded-2xl bg-background border border-textMuted/10 p-3 text-left hover:border-primary/40 transition-all group flex flex-col"
                      >
                        <span className="text-3xs font-extrabold uppercase tracking-widest text-primary mb-1">
                          {rel.relation}
                        </span>
                        <span className="text-sm font-semibold text-textMain group-hover:text-primary transition-colors line-clamp-1">
                          {rel.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Episode List Selector */}
            <aside className="space-y-6">
              <div className="rounded-3xl bg-card/60 backdrop-blur-md border border-textMuted/10 p-6 shadow-2xl">
                <h3 className="text-lg font-bold mb-4">Episode Selector</h3>

                {/* Show block pagination tags if total episodes exceed block size */}
                {totalBlocks > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-3 mb-4 custom-scrollbar">
                    {Array.from({ length: totalBlocks }).map((_, blockIdx) => {
                      const start = blockIdx * episodesPerBlock + 1;
                      const end = Math.min(totalEpisodes, (blockIdx + 1) * episodesPerBlock);
                      const isSelected = blockIdx === currentBlockIndex;
                      return (
                        <button
                          key={blockIdx}
                          onClick={() => setCurrentEpisode(start)}
                          className={`rounded-full px-3 py-1.5 text-2xs font-extrabold tracking-wider whitespace-nowrap transition-all border ${
                            isSelected 
                              ? 'bg-primary border-primary text-white shadow-md shadow-primary/20' 
                              : 'bg-background border-textMuted/10 text-textMuted hover:border-textMuted/30 hover:text-textMain'
                          }`}
                        >
                          {start} - {end}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Episodes Grid List */}
                {totalEpisodes === 0 ? (
                  <div className="rounded-2xl border border-dashed border-textMuted/20 bg-background p-6 text-center text-textMuted text-sm flex flex-col items-center gap-2">
                    {isEpisodesLoading ? (
                      <RefreshCw className="w-5 h-5 text-primary animate-spin" />
                    ) : (
                      <>
                        <p>No official episodes listed in the MAL database.</p>
                        <button 
                          onClick={() => { setEpisodes([]); setEpisodePage(1); }}
                          className="mt-2 text-primary font-bold text-xs hover:underline flex items-center gap-1"
                        >
                          <RefreshCw className="w-3.5 h-3.5" /> Force Reload
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2.5 max-h-[360px] overflow-y-auto pr-1 custom-scrollbar">
                    {blockEpisodes.map((num) => {
                      const isSelected = num === currentEpisode;
                      const epObj = episodes.find(e => e.episode === num);
                      const isFiller = epObj?.filler;

                      return (
                        <button
                          key={num}
                          onClick={() => {
                            setCurrentEpisode(num);
                            setPlayerError(false);
                          }}
                          className={`rounded-xl aspect-square flex flex-col items-center justify-center text-sm font-bold relative border transition-all ${
                            isSelected 
                              ? 'bg-primary border-primary text-white shadow-lg shadow-primary/25 scale-103' 
                              : isFiller 
                                ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500 hover:border-yellow-500/40'
                                : 'bg-background border-textMuted/10 text-textMain hover:border-primary/30'
                          }`}
                          title={epObj?.title || `Episode ${num}`}
                        >
                          <span>{num}</span>
                          {isFiller && (
                            <span className="absolute bottom-1 text-3xs font-black text-yellow-500 scale-75 leading-none">FILLER</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Force Page loader if MAL has next pages */}
                {hasNextPage && (
                  <button
                    onClick={() => setEpisodePage(prev => prev + 1)}
                    disabled={isEpisodesLoading}
                    className="mt-4 w-full rounded-xl bg-background border border-textMuted/15 px-4 py-2.5 text-xs font-bold text-textMain hover:border-primary/30 hover:bg-card/50 transition-all flex items-center justify-center gap-2"
                  >
                    {isEpisodesLoading ? (
                      <RefreshCw className="w-4 h-4 text-primary animate-spin" />
                    ) : (
                      'Load More Episode Meta'
                    )}
                  </button>
                )}
              </div>

              {/* Actions board */}
              <div className="rounded-3xl bg-card/60 backdrop-blur-md border border-textMuted/10 p-6 shadow-lg space-y-4">
                <div className="flex flex-col gap-3">
                  <div className="rounded-2xl bg-background p-4 flex gap-3 items-center border border-textMuted/5">
                    <img src={coverImage} alt={title} className="w-12 h-16 object-cover rounded-lg border border-textMuted/10" />
                    <div className="overflow-hidden">
                      <h4 className="font-bold text-sm truncate">{title}</h4>
                      <p className="text-2xs text-textMuted mt-0.5">{anime.type} • {anime.rating || 'No Rating'}</p>
                    </div>
                  </div>
                  {!watchlistItem ? (
                    <button
                      onClick={() => addToWatchlist(anime, 'Watching')}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                    >
                      <Plus className="w-4 h-4" /> Add to Watchlist
                    </button>
                  ) : (
                    <div className="text-center rounded-2xl bg-emerald-500/10 border border-emerald-500/20 py-2.5 text-xs font-semibold text-emerald-500">
                      Already in Watchlist ({watchlistItem.watchlistStatus})
                    </div>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WatchAnime;
