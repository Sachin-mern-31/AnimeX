import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useWatchlist } from '../context/WatchlistContext';
import { 
  Plus, Minus, Trash2, Star, BookOpen, Clock, CheckCircle2, 
  AlertCircle, Compass, PlayCircle, Layers, Heart 
} from 'lucide-react';

const Watchlist = () => {
  const { 
    watchlist, 
    toggleFavorite,
    updateWatchlistStatus, 
    updateEpisodeProgress, 
    updatePersonalScore, 
    removeFromWatchlist 
  } = useWatchlist();

  const [activeFilter, setActiveFilter] = useState('All');

  // Categories mapping (Favorites tab injected)
  const filters = ['All', 'Favorites', 'Watching', 'Plan to Watch', 'Completed', 'On Hold', 'Dropped'];

  // Filter watchlist list
  const filteredList = watchlist.filter((item) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Favorites') return !!item.isFavorite;
    return item.watchlistStatus === activeFilter;
  });

  // Calculate statistics for the dashboard header
  const totalAnime = watchlist.length;
  const favoritesCount = watchlist.filter(item => item.isFavorite).length;
  const watchingCount = watchlist.filter(item => item.watchlistStatus === 'Watching').length;
  const planToCount = watchlist.filter(item => item.watchlistStatus === 'Plan to Watch').length;
  const completedCount = watchlist.filter(item => item.watchlistStatus === 'Completed').length;

  return (
    <div className="min-h-screen bg-background py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* 1. Header Overview Stats Matrix */}
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-textMain border-l-4 border-primary pl-4">
            My <span className="text-primary">Watchlist</span>
          </h1>
          <p className="text-textMuted mt-2">Track episodes, view custom ratings, and maintain your personal catalog.</p>
        </div>

        {/* Floating Stat badges */}
        <div className="flex flex-wrap gap-3 sm:gap-4 w-full md:w-auto">
          <div className="bg-card border border-textMuted/10 rounded-2xl px-5 py-3 flex-grow md:flex-grow-0 text-center min-w-[100px] shadow-lg">
            <div className="text-2xl font-black text-primary">{totalAnime}</div>
            <div className="text-2xs text-textMuted font-bold uppercase tracking-wider">Total Titles</div>
          </div>
          <div className="bg-card border border-textMuted/10 rounded-2xl px-5 py-3 flex-grow md:flex-grow-0 text-center min-w-[100px] shadow-lg">
            <div className="text-2xl font-black text-rose-500">{favoritesCount}</div>
            <div className="text-2xs text-textMuted font-bold uppercase tracking-wider">Favorites</div>
          </div>
          <div className="bg-card border border-textMuted/10 rounded-2xl px-5 py-3 flex-grow md:flex-grow-0 text-center min-w-[100px] shadow-lg">
            <div className="text-2xl font-black text-blue-500">{watchingCount}</div>
            <div className="text-2xs text-textMuted font-bold uppercase tracking-wider">Watching</div>
          </div>
          <div className="bg-card border border-textMuted/10 rounded-2xl px-5 py-3 flex-grow md:flex-grow-0 text-center min-w-[100px] shadow-lg">
            <div className="text-2xl font-black text-yellow-500">{planToCount}</div>
            <div className="text-2xs text-textMuted font-bold uppercase tracking-wider">Plan to Watch</div>
          </div>
          <div className="bg-card border border-textMuted/10 rounded-2xl px-5 py-3 flex-grow md:flex-grow-0 text-center min-w-[100px] shadow-lg">
            <div className="text-2xl font-black text-emerald-500">{completedCount}</div>
            <div className="text-2xs text-textMuted font-bold uppercase tracking-wider">Completed</div>
          </div>
        </div>
      </div>

      {/* 2. Categorization Tab Filter Bar */}
      <div className="flex overflow-x-auto gap-2.5 pb-3 border-b border-textMuted/10 mb-8 custom-scrollbar">
        {filters.map((filterName) => {
          const isSelected = activeFilter === filterName;
          const count = filterName === 'All' 
            ? watchlist.length 
            : filterName === 'Favorites'
              ? watchlist.filter(item => item.isFavorite).length
              : watchlist.filter(item => item.watchlistStatus === filterName).length;

          return (
            <button
              key={filterName}
              onClick={() => setActiveFilter(filterName)}
              className={`relative flex items-center gap-2 px-5 py-3 rounded-full text-sm font-semibold transition-all whitespace-nowrap border cursor-pointer ${
                isSelected 
                  ? 'bg-primary border-primary text-white shadow-lg shadow-primary/25 scale-103'
                  : 'bg-card/45 border-textMuted/10 hover:border-textMuted/25 text-textMuted hover:text-textMain'
              }`}
            >
              {getCategoryIcon(filterName)}
              <span>{filterName}</span>
              <span className={`text-2xs px-1.5 py-0.5 rounded-full font-black ${
                isSelected ? 'bg-white/20 text-white' : 'bg-background text-textMuted'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3. Horizontal Cards list */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredList.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center py-20 bg-card/35 border border-textMuted/10 rounded-3xl"
            >
              <Compass className="w-16 h-16 text-textMuted/45 mx-auto mb-4 stroke-1 animate-[spin_60s_linear_infinite]" />
              <h3 className="text-xl font-bold text-textMain mb-2">No Titles Stacked Here</h3>
              <p className="text-textMuted max-w-sm mx-auto text-sm">
                {activeFilter === 'All'
                  ? "You haven't logged any anime yet. Jump to the discovery page to add catalogs."
                  : activeFilter === 'Favorites'
                    ? "You haven't favorited any titles yet. Press the heart icon on any title card."
                    : `You don't have any titles categorized as "${activeFilter}" yet. Try changing filters above.`}
              </p>
              <div className="flex justify-center gap-4 mt-6">
                <Link
                  to="/search"
                  className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary/95 text-white font-semibold text-sm transition-all hover:scale-105 active:scale-95 shadow-md shadow-primary/20"
                >
                  Discover Anime
                </Link>
                {activeFilter !== 'All' && (
                  <button
                    onClick={() => setActiveFilter('All')}
                    className="px-6 py-2.5 rounded-full border border-textMuted/20 hover:border-textMuted/55 text-textMain font-semibold text-sm transition-all cursor-pointer"
                  >
                    View All Statuses
                  </button>
                )}
              </div>
            </motion.div>
          ) : (
            filteredList.map((anime) => {
              const progressPercentage = anime.episodes > 0 
                ? (anime.episodesWatched / anime.episodes) * 100 
                : 0;

              return (
                <motion.div
                  key={anime.mal_id}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                  className="bg-card border border-textMuted/10 rounded-2xl p-4 flex flex-col md:flex-row gap-5 items-stretch justify-between shadow-md hover:border-textMuted/25 hover:shadow-lg transition-all"
                >
                  {/* Left block: Thumb Cover & Text details */}
                  <div className="flex gap-4 items-center">
                    <Link 
                      to={`/anime/${anime.mal_id}`}
                      className="w-16 md:w-20 aspect-[2/3] rounded-lg overflow-hidden border border-textMuted/15 shadow flex-shrink-0 group hover:scale-103 transition-transform"
                    >
                      <img src={anime.image_url} alt={anime.title} className="w-full h-full object-cover group-hover:brightness-110 transition-all" />
                    </Link>

                    <div>
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className="text-2xs px-2 py-0.5 rounded bg-background border border-textMuted/20 text-textMuted font-bold uppercase tracking-wider">
                          {anime.type}
                        </span>
                        
                        <div className="flex items-center gap-0.5 text-xs text-yellow-500 font-semibold">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{anime.score}</span>
                        </div>
                      </div>

                      <Link 
                        to={`/anime/${anime.mal_id}`}
                        className="font-bold text-textMain hover:text-primary transition-colors text-base md:text-lg line-clamp-1 cursor-pointer"
                      >
                        {anime.title}
                      </Link>
                      
                      {anime.original_title && anime.original_title !== anime.title && (
                        <p className="text-2xs text-textMuted italic font-medium -mt-0.5 line-clamp-1">{anime.original_title}</p>
                      )}
                      
                      <div className="text-xs text-textMuted flex items-center gap-1.5 mt-2">
                        <span>Status:</span>
                        <span className={`font-semibold ${getStatusColor(anime.watchlistStatus)}`}>
                          {anime.watchlistStatus}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mid block: Episode Progress Bar & Counters */}
                  <div className="flex flex-col justify-center min-w-[200px] flex-grow max-w-sm py-2 md:py-0">
                    <div className="flex items-center justify-between text-xs font-bold text-textMuted uppercase mb-2">
                      <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-primary" /> Progress Track</span>
                      <span className="text-textMain">{anime.episodesWatched} / {anime.episodes || '∞'} ep</span>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Plus/minus buttons */}
                      <div className="flex items-center bg-background border border-textMuted/15 rounded-xl h-9 w-[100px] justify-between overflow-hidden">
                        <button
                          onClick={() => updateEpisodeProgress(anime.mal_id, -1)}
                          disabled={anime.episodesWatched <= 0}
                          className="px-2 h-full hover:bg-card/45 text-textMuted hover:text-textMain disabled:opacity-20 flex items-center justify-center transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        
                        <span className="text-xs font-bold text-textMain">{anime.episodesWatched}</span>
                        
                        <button
                          onClick={() => updateEpisodeProgress(anime.mal_id, 1)}
                          disabled={anime.episodes > 0 && anime.episodesWatched >= anime.episodes}
                          className="px-2 h-full hover:bg-card/45 text-textMuted hover:text-textMain disabled:opacity-20 flex items-center justify-center transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Progress Bar visual */}
                      {anime.episodes > 0 ? (
                        <div className="flex-grow bg-background h-2.5 rounded-full overflow-hidden border border-textMuted/5">
                          <div 
                            className="bg-gradient-to-r from-primary to-secondary h-full transition-all duration-300"
                            style={{ width: `${progressPercentage}%` }}
                          ></div>
                        </div>
                      ) : (
                        <span className="text-2xs text-textMuted italic flex-grow">Ongoing tracker</span>
                      )}
                    </div>
                  </div>

                  {/* Right block: Action Controllers */}
                  <div className="flex flex-row md:flex-col lg:flex-row items-center md:justify-center gap-4 justify-between pt-4 md:pt-0 border-t md:border-t-0 border-textMuted/10">
                    
                    {/* Status Select dropdown */}
                    <div className="flex flex-col gap-1 items-start">
                      <span className="text-3xs font-bold text-textMuted uppercase tracking-wider">Set State</span>
                      <select
                        value={anime.watchlistStatus}
                        onChange={(e) => updateWatchlistStatus(anime.mal_id, e.target.value)}
                        className="bg-background border border-textMuted/20 text-textMain rounded-xl px-2.5 py-2 outline-none focus:border-primary/50 text-xs font-semibold w-[130px] h-9"
                      >
                        <option value="Watching">Watching</option>
                        <option value="Plan to Watch">Plan to Watch</option>
                        <option value="Completed">Completed</option>
                        <option value="On Hold">On Hold</option>
                        <option value="Dropped">Dropped</option>
                      </select>
                    </div>

                    {/* Star Rating select */}
                    <div className="flex flex-col gap-1 items-start">
                      <span className="text-3xs font-bold text-textMuted uppercase tracking-wider">My Rate</span>
                      <select
                        value={anime.personalScore}
                        onChange={(e) => updatePersonalScore(anime.mal_id, Number(e.target.value))}
                        className="bg-background border border-textMuted/20 text-textMain rounded-xl px-2.5 py-2 outline-none focus:border-primary/50 text-xs font-bold w-[95px] h-9"
                      >
                        <option value="0">Unrated</option>
                        {[...Array(10)].map((_, i) => (
                          <option key={i+1} value={i+1}>⭐ {i+1}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2 mt-auto md:mt-0 lg:mt-auto">
                      {/* Play/Watch button */}
                      <Link
                        to={`/watch/${anime.mal_id}`}
                        className="inline-flex items-center gap-2 rounded-full bg-primary px-3.5 py-2 text-xs font-bold text-white hover:bg-primary/95 transition-all whitespace-nowrap"
                      >
                        <PlayCircle className="w-4 h-4" /> Play
                      </Link>

                      {/* Favorite Toggle button */}
                      <button
                        onClick={() => toggleFavorite(anime.mal_id)}
                        className={`p-2.5 rounded-xl active:scale-95 border transition-all flex items-center justify-center h-9 w-9 ${
                          anime.isFavorite 
                            ? 'bg-rose-500/10 text-rose-500 border-rose-500/15 hover:bg-rose-500/20' 
                            : 'bg-background text-textMuted border-textMuted/10 hover:text-rose-500 hover:border-rose-500/20'
                        }`}
                        title={anime.isFavorite ? "Remove from Favorites" : "Mark as Favorite"}
                      >
                        <Heart className={`w-4 h-4 ${anime.isFavorite ? 'fill-current' : ''}`} />
                      </button>

                      {/* Trash/Remove button */}
                      <button
                        onClick={() => removeFromWatchlist(anime.mal_id)}
                        className="p-2.5 bg-red-600/10 text-red-500 rounded-xl hover:bg-red-600/20 active:scale-95 border border-red-500/15 hover:border-red-500/35 transition-all flex items-center justify-center h-9 w-9"
                        title="Remove from Watchlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>

                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

    </div>
  );
};

// Helpers for Dashboard rendering
const getCategoryIcon = (category) => {
  switch (category) {
    case 'All': return <PlayCircle className="w-4 h-4" />;
    case 'Favorites': return <Heart className="w-4 h-4 text-rose-500 fill-current" />;
    case 'Watching': return <Clock className="w-4 h-4" />;
    case 'Plan to Watch': return <BookOpen className="w-4 h-4" />;
    case 'Completed': return <CheckCircle2 className="w-4 h-4" />;
    case 'On Hold': return <AlertCircle className="w-4 h-4" />;
    case 'Dropped': return <Trash2 className="w-4 h-4" />;
    default: return null;
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case 'Watching': return 'text-blue-400';
    case 'Plan to Watch': return 'text-yellow-400';
    case 'Completed': return 'text-emerald-400';
    case 'On Hold': return 'text-amber-500';
    case 'Dropped': return 'text-red-400';
    default: return 'text-textMuted';
  }
};

export default Watchlist;
