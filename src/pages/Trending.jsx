import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTrendingAnime } from '../services/api';
import AnimeCard from '../components/AnimeCard';
import { ArrowLeft, ArrowRight, RefreshCw } from 'lucide-react';

const Trending = () => {
  const [animeList, setAnimeList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      setIsLoading(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      const result = await getTrendingAnime(currentPage, 20);
      setAnimeList(result.anime);
      
      if (result.pagination) {
        setHasMore(result.pagination.has_next_page);
        setTotalPages(result.pagination.last_visible_page || 1);
      }
      setIsLoading(false);
    };

    fetchTrending();
  }, [currentPage]);

  const handleNextPage = () => {
    if (hasMore) setCurrentPage((prev) => prev + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  // Framer Motion Grid Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } },
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Title Header */}
      <div className="mb-12 text-center md:text-left">
        <motion.h1 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="text-4xl md:text-5xl font-bold tracking-tight text-textMain mb-4 border-l-4 border-primary pl-4"
        >
          Trending <span className="text-primary">Anime</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-textMuted text-lg max-w-xl"
        >
          Explore the absolute highest-rated and most talked-about anime shows currently airing around the globe.
        </motion.p>
      </div>

      {/* Main Grid display */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6"
          >
            {[...Array(20)].map((_, i) => (
              <div 
                key={i} 
                className="aspect-[2/3] w-full rounded-xl bg-card border border-textMuted/10 animate-pulse relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="content"
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6"
          >
            {animeList.map((anime) => (
              <motion.div key={anime.mal_id} variants={itemVariants}>
                <AnimeCard anime={anime} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {!isLoading && animeList.length === 0 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20 bg-card rounded-2xl border border-textMuted/15 shadow-xl"
        >
          <RefreshCw className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
          <h3 className="text-xl font-semibold text-textMain mb-2">No Anime Loaded</h3>
          <p className="text-textMuted mb-6">Failed to load trending list. Please check your internet connection or retry.</p>
          <button 
            onClick={() => setCurrentPage(1)} 
            className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary/95 text-white font-semibold transition-all hover:scale-105"
          >
            Retry Loading
          </button>
        </motion.div>
      )}

      {/* Premium Navigation Controls */}
      {animeList.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex justify-center items-center gap-6 mt-16"
        >
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 1 || isLoading}
            className={`flex items-center gap-2 px-6 py-3 rounded-full border font-semibold transition-all ${
              currentPage === 1 || isLoading
                ? 'bg-card/40 border-textMuted/10 text-textMuted/40 cursor-not-allowed'
                : 'bg-card border-textMuted/20 hover:border-primary/50 text-textMain hover:bg-card/85 active:scale-95'
            }`}
          >
            <ArrowLeft className="w-4 h-4" /> Prev
          </button>
          
          <span className="text-textMain font-semibold text-sm md:text-base bg-card/65 px-5 py-2.5 rounded-full border border-textMuted/10">
            Page <span className="text-primary">{currentPage}</span> of {totalPages}
          </span>
          
          <button
            onClick={handleNextPage}
            disabled={!hasMore || isLoading}
            className={`flex items-center gap-2 px-6 py-3 rounded-full border font-semibold transition-all ${
              !hasMore || isLoading
                ? 'bg-card/40 border-textMuted/10 text-textMuted/40 cursor-not-allowed'
                : 'bg-card border-textMuted/20 hover:border-primary/50 text-textMain hover:bg-card/85 active:scale-95'
            }`}
          >
            Next <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default Trending;
