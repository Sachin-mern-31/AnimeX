import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getAnimeDetails, getAnimeCharacters, getAnimeRecommendations } from '../services/api';
import { useWatchlist } from '../context/WatchlistContext';
import AnimeCard from '../components/AnimeCard';
import { 
  Star, Heart, Play, Calendar, User, Eye, Layers, 
  Trash2, Plus, Minus, ArrowLeft, Tv, BookOpen, Film, Video, Share2
} from 'lucide-react';

const AnimeDetails = () => {
  const { id } = useParams();
  const [anime, setAnime] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('synopsis');

  // Watchlist Context
  const {
    getWatchlistItem,
    addToWatchlist,
    removeFromWatchlist,
    updateWatchlistStatus,
    updateEpisodeProgress,
    updatePersonalScore
  } = useWatchlist();

  const watchlistItem = getWatchlistItem(id);
  const isInWatchlist = !!watchlistItem;

  // Fetch anime data
  useEffect(() => {
    const fetchAllData = async () => {
      setIsLoading(true);
      window.scrollTo({ top: 0, behavior: 'instant' });

      try {
        const [detailsData, charsData, recsData] = await Promise.all([
          getAnimeDetails(id),
          getAnimeCharacters(id),
          getAnimeRecommendations(id)
        ]);

        if (detailsData) {
          setAnime(detailsData);
          setCharacters(charsData.slice(0, 8)); // Top 8 characters
          setRecommendations(recsData.slice(0, 6)); // Top 6 recommendations
        }
      } catch (error) {
        console.error('Error fetching details page data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <RefreshSpinner />
        <span className="text-textMuted font-semibold animate-pulse">Loading Anime Files...</span>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h2 className="text-2xl font-bold text-textMain">Anime Not Found</h2>
        <p className="text-textMuted max-w-md">The title with ID {id} might have been deleted, or Jikan API is undergoing maintenance.</p>
        <Link to="/" className="mt-4 px-6 py-3 bg-primary hover:bg-primary/95 text-white rounded-full font-semibold transition-all">
          Back to Safety
        </Link>
      </div>
    );
  }

  // Jikan details extractions
  const title = anime.title_english || anime.title;
  const originalTitle = anime.title;
  const coverImage = anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url;
  const backdropImage = coverImage;
  const ratingText = anime.rating;
  const totalEpisodes = anime.episodes || 0;
  const studios = anime.studios?.map(s => s.name).join(', ') || 'N/A';
  const genresList = anime.genres || [];
  const status = anime.status;
  const malScore = anime.score;

  return (
    <div className="min-h-screen bg-background text-textMain pb-20 relative">
      {/* 1. Backdrop Banner Parallax Effect */}
      <div className="relative h-[45vh] w-full overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center filter blur-xl scale-110 opacity-30 z-0"
          style={{ backgroundImage: `url(${backdropImage})` }}
        ></div>
        {/* Sleek Dark Vignette Layer */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent z-10"></div>
        <div className="absolute inset-0 bg-black/35 z-0"></div>

        {/* Back navigation button */}
        <div className="absolute top-6 left-6 z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <Link 
            to={-1} 
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/70 border border-textMuted/15 backdrop-blur-md text-textMain hover:text-primary transition-all hover:scale-105 active:scale-95 shadow-md"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        </div>
      </div>

      {/* 2. Main Profile Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-40 relative z-20">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          
          {/* Cover Art Box */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 18 }}
            className="w-64 mx-auto md:mx-0 flex-shrink-0 rounded-2xl overflow-hidden border-2 border-textMuted/20 shadow-2xl shadow-black/80 aspect-[2/3] bg-card"
          >
            <img src={coverImage} alt={title} className="w-full h-full object-cover" />
          </motion.div>

          {/* Core Info Panel */}
          <div className="flex-grow text-center md:text-left mt-4 md:mt-0">
            {/* Title & Metadata Headers */}
            <div className="flex flex-wrap gap-2 justify-center md:justify-start items-center mb-3">
              {anime.type && (
                <span className="text-xs px-2.5 py-1 rounded bg-primary/25 border border-primary/40 text-primary font-bold tracking-wider uppercase">
                  {anime.type}
                </span>
              )}
              {status && (
                <span className="text-xs px-2.5 py-1 rounded bg-card border border-textMuted/25 text-textMuted font-bold uppercase">
                  {status}
                </span>
              )}
            </div>

            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight text-transparent bg-clip-text bg-gradient-to-r from-textMain via-textMain to-textMuted">
              {title}
            </h1>
            {originalTitle && originalTitle !== title && (
              <p className="text-textMuted text-base md:text-lg font-medium mt-1.5 italic">{originalTitle}</p>
            )}

            {/* Quick Metrics Bar */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 mt-6 py-4 border-y border-textMuted/10">
              <div className="flex items-center gap-1.5">
                <Star className="w-6 h-6 text-yellow-500 fill-current" />
                <div>
                  <div className="text-lg font-bold text-textMain">{malScore || 'N/A'}</div>
                  <div className="text-2xs text-textMuted uppercase font-bold tracking-wider">MAL Rating</div>
                </div>
              </div>

              <div className="h-8 w-px bg-textMuted/10"></div>

              <div>
                <div className="text-lg font-bold text-textMain">#{anime.rank || 'N/A'}</div>
                <div className="text-2xs text-textMuted uppercase font-bold tracking-wider">Rank Position</div>
              </div>

              <div className="h-8 w-px bg-textMuted/10"></div>

              <div>
                <div className="text-lg font-bold text-textMain">{anime.popularity ? `#${anime.popularity}` : 'N/A'}</div>
                <div className="text-2xs text-textMuted uppercase font-bold tracking-wider">Popularity</div>
              </div>

              <div className="h-8 w-px bg-textMuted/10"></div>

              <div>
                <div className="text-lg font-bold text-textMain">{totalEpisodes ? `${totalEpisodes} ep` : 'Ongoing'}</div>
                <div className="text-2xs text-textMuted uppercase font-bold tracking-wider">Format Count</div>
              </div>
            </div>

            {/* Watchlist Quick Controller Console */}
            <div className="mt-8 bg-card border border-textMuted/10 rounded-2xl p-5 shadow-xl">
              {!isInWatchlist ? (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-center sm:text-left">
                    <h3 className="font-bold text-textMain">Track Progress</h3>
                    <p className="text-xs text-textMuted mt-0.5">Add this anime to your personal backlog watchlist to start logging watched episodes.</p>
                  </div>
                  
                  <button
                    onClick={() => addToWatchlist(anime, 'Plan to Watch')}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-primary hover:bg-primary/95 text-white font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-primary/25 hover:scale-103 active:scale-97 transition-all"
                  >
                    <Plus className="w-5 h-5" /> Add to Watchlist
                  </button>
                </div>
              ) : (
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  
                  {/* Left: Dropdown status select */}
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-textMuted uppercase tracking-wider mb-2">Tracking Status</label>
                    <div className="flex items-center gap-3">
                      <select
                        value={watchlistItem.watchlistStatus}
                        onChange={(e) => updateWatchlistStatus(Number(id), e.target.value)}
                        className="bg-background border border-textMuted/20 text-textMain rounded-xl px-4 py-3 outline-none focus:border-primary/50 text-sm font-semibold w-full sm:max-w-[200px]"
                      >
                        <option value="Watching">Watching</option>
                        <option value="Plan to Watch">Plan to Watch</option>
                        <option value="Completed">Completed</option>
                        <option value="On Hold">On Hold</option>
                        <option value="Dropped">Dropped</option>
                      </select>
                      
                      <button
                        onClick={() => removeFromWatchlist(Number(id))}
                        className="p-3 bg-red-600/10 text-red-500 rounded-xl hover:bg-red-600/25 active:scale-95 border border-red-500/20 hover:border-red-500/40 transition-all flex items-center justify-center"
                        title="Remove from watchlist"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Mid: Episode progress bar controller */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-xs font-bold text-textMuted uppercase tracking-wider mb-2">
                      <span>Progress Logs</span>
                      <span className="text-textMain">{watchlistItem.episodesWatched} / {totalEpisodes || '∞'} ep</span>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Plus/minus panel */}
                      <div className="flex items-center bg-background border border-textMuted/20 rounded-xl overflow-hidden h-[46px] w-[140px] justify-between">
                        <button
                          onClick={() => updateEpisodeProgress(Number(id), -1)}
                          disabled={watchlistItem.episodesWatched <= 0}
                          className="px-3 h-full hover:bg-card text-textMuted hover:text-textMain disabled:opacity-30 disabled:hover:bg-transparent transition-all flex items-center justify-center"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        
                        <span className="font-bold text-textMain text-sm">{watchlistItem.episodesWatched}</span>
                        
                        <button
                          onClick={() => updateEpisodeProgress(Number(id), 1)}
                          disabled={totalEpisodes > 0 && watchlistItem.episodesWatched >= totalEpisodes}
                          className="px-3 h-full hover:bg-card text-textMuted hover:text-textMain disabled:opacity-30 disabled:hover:bg-transparent transition-all flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Dynamic progress bar visualizer */}
                      {totalEpisodes > 0 && (
                        <div className="flex-grow bg-background h-3.5 rounded-full overflow-hidden border border-textMuted/10">
                          <div 
                            className="bg-gradient-to-r from-primary to-secondary h-full transition-all duration-300"
                            style={{ width: `${(watchlistItem.episodesWatched / totalEpisodes) * 100}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Personal Rating pick */}
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-textMuted uppercase tracking-wider mb-2">My Score Rating</label>
                    <div className="flex items-center gap-1.5 h-[46px]">
                      {[...Array(10)].map((_, i) => {
                        const starNum = i + 1;
                        const isFilled = starNum <= watchlistItem.personalScore;
                        return (
                          <button
                            key={starNum}
                            onClick={() => updatePersonalScore(Number(id), starNum === watchlistItem.personalScore ? 0 : starNum)}
                            className="transition-transform hover:scale-120 active:scale-90"
                            title={`Rate ${starNum}/10`}
                          >
                            <Star 
                              className={`w-5 h-5 ${
                                isFilled 
                                  ? 'text-yellow-500 fill-current filter drop-shadow-[0_0_4px_rgba(234,179,8,0.4)]' 
                                  : 'text-textMuted/30 hover:text-yellow-500/50'
                              }`} 
                            />
                          </button>
                        );
                      })}
                      {watchlistItem.personalScore > 0 && (
                        <span className="text-sm font-bold text-yellow-500 ml-1.5">{watchlistItem.personalScore}/10</span>
                      )}
                    </div>
                  </div>

                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 justify-center md:justify-start">
              <Link
                to={`/watch/${id}`}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary/90 transition-all"
              >
                <Play className="w-4 h-4" /> Watch Episodes
              </Link>
              <span className="text-xs text-textMuted uppercase tracking-[0.3em]">Explore seasons and episode playback</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Details Content & Sidebar block */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Main Info Columns (Left & Center) */}
          <div className="lg:col-span-2">
            
            {/* Tabs Selector Navigation */}
            <div className="flex border-b border-textMuted/10 mb-8 bg-card/35 rounded-t-xl px-1">
              {['synopsis', 'characters', 'recommendations'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative py-4 px-6 font-bold text-sm md:text-base capitalize transition-all outline-none ${
                    activeTab === tab ? 'text-primary' : 'text-textMuted hover:text-textMain'
                  }`}
                >
                  {tab === 'synopsis' ? 'Synopsis & Details' : tab}
                  {activeTab === tab && (
                    <motion.div 
                      layoutId="activeTabUnderline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Tab Panels */}
            <AnimatePresence mode="wait">
              {activeTab === 'synopsis' && (
                <motion.div
                  key="synopsis-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  {/* Synopsis Text */}
                  <div className="bg-card border border-textMuted/10 rounded-2xl p-6 md:p-8">
                    <h2 className="text-xl font-bold mb-4 text-textMain border-l-4 border-primary pl-3">Synopsis Description</h2>
                    <p className="text-textMuted leading-relaxed whitespace-pre-line text-sm md:text-base">
                      {anime.synopsis || 'No synopsis description is currently provided for this anime.'}
                    </p>
                  </div>

                  {/* YouTube Trailer Panel */}
                  {anime.trailer?.youtube_id && (
                    <div className="bg-card border border-textMuted/10 rounded-2xl p-6 md:p-8 shadow-lg">
                      <h2 className="text-xl font-bold mb-4 text-textMain flex items-center gap-2 border-l-4 border-primary pl-3">
                        <Video className="w-5 h-5 text-primary animate-pulse" /> Official Video Trailer
                      </h2>
                      <div className="aspect-video w-full rounded-xl overflow-hidden border border-textMuted/15 shadow-inner relative group">
                        <iframe
                          src={`https://www.youtube.com/embed/${anime.trailer.youtube_id}`}
                          title={`${title} official trailer`}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          loading="lazy"
                        ></iframe>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'characters' && (
                <motion.div
                  key="characters-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <h2 className="text-xl font-bold mb-6 border-l-4 border-primary pl-3">Key Characters & Voice Cast</h2>
                  
                  {characters.length === 0 ? (
                    <div className="text-center py-12 bg-card border border-textMuted/10 rounded-2xl text-textMuted">
                      No character profiles are listed for this title.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {characters.map((item) => {
                        const character = item.character;
                        const japaneseActor = item.voice_actors?.find(va => va.language === 'Japanese');
                        
                        return (
                          <div 
                            key={character.mal_id} 
                            className="flex items-center justify-between bg-card border border-textMuted/10 rounded-2xl p-3.5 hover:border-primary/30 transition-all hover:shadow-[0_0_15px_rgba(225,29,72,0.05)]"
                          >
                            {/* Left: Character Name & Art */}
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-full overflow-hidden border border-textMuted/20 bg-background">
                                <img src={character.images?.webp?.image_url} alt={character.name} className="w-full h-full object-cover" />
                              </div>
                              <div>
                                <h4 className="font-bold text-textMain text-sm line-clamp-1">{character.name}</h4>
                                <p className="text-2xs text-textMuted uppercase font-bold tracking-wider">{item.role}</p>
                              </div>
                            </div>

                            {/* Right: Japanese Voice Actor */}
                            {japaneseActor && (
                              <div className="flex items-center gap-3 text-right">
                                <div>
                                  <h4 className="font-bold text-textMain text-sm line-clamp-1">{japaneseActor.person.name}</h4>
                                  <p className="text-2xs text-primary font-bold tracking-wider">JAPANESE</p>
                                </div>
                                <div className="w-12 h-12 rounded-full overflow-hidden border border-textMuted/20 bg-background">
                                  <img src={japaneseActor.person.images?.jpg?.image_url} alt={japaneseActor.person.name} className="w-full h-full object-cover" />
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'recommendations' && (
                <motion.div
                  key="recommendations-tab"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <h2 className="text-xl font-bold mb-6 border-l-4 border-primary pl-3">If You Liked This, Check Out...</h2>
                  
                  {recommendations.length === 0 ? (
                    <div className="text-center py-12 bg-card border border-textMuted/10 rounded-2xl text-textMuted">
                      No matching recommendations are listed for this title.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                      {recommendations.map((item) => (
                        <AnimeCard key={item.entry.mal_id} anime={item.entry} />
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar Meta Grid Details (Right) */}
          <aside className="lg:col-span-1 space-y-6">
            <div className="bg-card border border-textMuted/10 rounded-2xl p-6">
              <h3 className="font-bold text-textMain border-b border-textMuted/10 pb-4 mb-4 uppercase tracking-wider text-xs">
                Information Board
              </h3>
              
              <ul className="space-y-4">
                <li className="flex justify-between items-start gap-4 text-sm">
                  <span className="text-textMuted font-medium flex items-center gap-1.5"><Tv className="w-4 h-4" /> Format</span>
                  <span className="text-textMain font-semibold text-right">{anime.type || 'N/A'}</span>
                </li>

                <li className="flex justify-between items-start gap-4 text-sm">
                  <span className="text-textMuted font-medium flex items-center gap-1.5"><BookOpen className="w-4 h-4" /> Source</span>
                  <span className="text-textMain font-semibold text-right">{anime.source || 'N/A'}</span>
                </li>

                <li className="flex justify-between items-start gap-4 text-sm">
                  <span className="text-textMuted font-medium flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Season</span>
                  <span className="text-textMain font-semibold text-right capitalize">
                    {anime.season ? `${anime.season} ${anime.year}` : 'N/A'}
                  </span>
                </li>

                <li className="flex justify-between items-start gap-4 text-sm">
                  <span className="text-textMuted font-medium flex items-center gap-1.5"><User className="w-4 h-4" /> Studio</span>
                  <span className="text-textMain font-semibold text-right">{studios}</span>
                </li>

                <li className="flex justify-between items-start gap-4 text-sm">
                  <span className="text-textMuted font-medium flex items-center gap-1.5"><Eye className="w-4 h-4" /> Age Rating</span>
                  <span className="text-textMain font-semibold text-right">{ratingText || 'N/A'}</span>
                </li>

                <li className="flex justify-between items-start gap-4 text-sm">
                  <span className="text-textMuted font-medium flex items-center gap-1.5"><Layers className="w-4 h-4" /> Episodes</span>
                  <span className="text-textMain font-semibold text-right">{totalEpisodes || 'Ongoing'}</span>
                </li>
              </ul>
            </div>

            {/* Genres Tag Cloud */}
            <div className="bg-card border border-textMuted/10 rounded-2xl p-6">
              <h3 className="font-bold text-textMain border-b border-textMuted/10 pb-4 mb-4 uppercase tracking-wider text-xs">
                Genres & Categories
              </h3>
              {genresList.length === 0 ? (
                <span className="text-xs text-textMuted">No category tags mapped.</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {genresList.map((genre) => (
                    <span 
                      key={genre.mal_id} 
                      className="text-xs px-2.5 py-1.5 rounded-lg bg-background border border-textMuted/10 hover:border-primary/40 text-textMuted hover:text-textMain font-medium transition-all"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </aside>

        </div>
      </div>
    </div>
  );
};

// Internal components for details
const RefreshSpinner = () => (
  <div className="relative w-12 h-12 flex items-center justify-center">
    <div className="absolute inset-0 rounded-full border-4 border-textMuted/20"></div>
    <div className="absolute inset-0 rounded-full border-4 border-t-primary animate-spin"></div>
  </div>
);

export default AnimeDetails;
