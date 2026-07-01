import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { searchAnime, getGenres } from '../services/api';
import AnimeCard from '../components/AnimeCard';
import { Search as SearchIcon, SlidersHorizontal, X, RefreshCw, Film, Compass, ChevronDown, Check } from 'lucide-react';

const Search = () => {
  const [query, setQuery] = useState('');
  const [animeList, setAnimeList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Filters State
  const [genres, setGenres] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [selectedType, setSelectedType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedSort, setSelectedSort] = useState('popularity');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  
  // Genres expansion on desktop sidebar
  const [genresExpanded, setGenresExpanded] = useState(false);

  // Options lists
  const formatOptions = [
    { value: '', label: 'All Formats' },
    { value: 'tv', label: 'TV Show' },
    { value: 'movie', label: 'Movie' },
    { value: 'ova', label: 'OVA' },
    { value: 'special', label: 'Special' },
    { value: 'ona', label: 'ONA' },
    { value: 'music', label: 'Music Video' }
  ];

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'airing', label: 'Currently Airing' },
    { value: 'complete', label: 'Finished Airing' },
    { value: 'upcoming', label: 'Upcoming' }
  ];

  const sortOptions = [
    { value: 'popularity', label: 'Most Popular' },
    { value: 'score', label: 'Highest Rated' },
    { value: 'title', label: 'Alphabetical' },
    { value: 'episodes', label: 'Episode Count' }
  ];

  // Fetch all genres on mount
  useEffect(() => {
    const fetchGenresData = async () => {
      const data = await getGenres();
      // Jikan genres are typically sorted, but let's sort them alphabetically just in case
      const sorted = [...data].sort((a, b) => a.name.localeCompare(b.name));
      setGenres(sorted);
    };
    fetchGenresData();
  }, []);

  // Perform search fetch
  const executeSearch = useCallback(async (pageToFetch = 1) => {
    setIsLoading(true);
    
    // Construct filters object
    const filters = {
      genres: selectedGenres,
      type: selectedType || null,
      status: selectedStatus || null,
      order_by: selectedSort || 'popularity',
      sort: selectedSort === 'title' ? 'asc' : 'desc'
    };

    const result = await searchAnime(query, pageToFetch, filters);
    
    setAnimeList(result.anime);
    if (result.pagination) {
      setHasMore(result.pagination.has_next_page);
      setTotalPages(result.pagination.last_visible_page || 1);
    }
    setIsLoading(false);
  }, [query, selectedGenres, selectedType, selectedStatus, selectedSort]);

  // Trigger search when search button clicked, or page changes, or filters change
  useEffect(() => {
    executeSearch(currentPage);
  }, [currentPage, executeSearch]);

  // Reset page to 1 when search text or filters change, which automatically triggers the search
  const handleFilterChange = () => {
    setCurrentPage(1);
    executeSearch(1);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    executeSearch(1);
  };

  const toggleGenre = (genreId) => {
    setSelectedGenres((prev) =>
      prev.includes(genreId)
        ? prev.filter((id) => id !== genreId)
        : [...prev, genreId]
    );
  };

  const clearAllFilters = () => {
    setSelectedGenres([]);
    setSelectedType('');
    setSelectedStatus('');
    setSelectedSort('popularity');
    setQuery('');
    setCurrentPage(1);
  };

  const handleNextPage = () => {
    if (hasMore) setCurrentPage((prev) => prev + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  // Animations
  const gridVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const cardAnim = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 100, damping: 15 } }
  };

  const sidebarGenresToShow = genresExpanded ? genres : genres.slice(0, 12);

  return (
    <div className="min-h-screen bg-background py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-textMain border-l-4 border-primary pl-4">
          Discover <span className="text-primary">Anime</span>
        </h1>
        <p className="text-textMuted mt-2">Filter and query thousands of titles using our advanced discovery matrix.</p>
      </div>

      {/* Modern Search Console */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block w-72 bg-card border border-textMuted/10 rounded-2xl p-6 sticky top-24 max-h-[85vh] overflow-y-auto custom-scrollbar">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-textMuted/10">
            <span className="font-bold text-textMain flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-primary" /> Filters
            </span>
            <button 
              onClick={clearAllFilters}
              className="text-xs text-primary hover:underline font-semibold"
            >
              Clear All
            </button>
          </div>

          {/* Sort By Filter */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-textMain mb-2.5">Sort By</label>
            <select
              value={selectedSort}
              onChange={(e) => { setSelectedSort(e.target.value); handleFilterChange(); }}
              className="w-full bg-background border border-textMuted/20 text-textMain rounded-xl px-3 py-2.5 outline-none focus:border-primary/50 text-sm"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Format Filter */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-textMain mb-2.5">Format</label>
            <select
              value={selectedType}
              onChange={(e) => { setSelectedType(e.target.value); handleFilterChange(); }}
              className="w-full bg-background border border-textMuted/20 text-textMain rounded-xl px-3 py-2.5 outline-none focus:border-primary/50 text-sm"
            >
              {formatOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Airing Status Filter */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-textMain mb-2.5">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => { setSelectedStatus(e.target.value); handleFilterChange(); }}
              className="w-full bg-background border border-textMuted/20 text-textMain rounded-xl px-3 py-2.5 outline-none focus:border-primary/50 text-sm"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* Genres Tag List */}
          <div>
            <label className="block text-sm font-semibold text-textMain mb-2.5">Genres</label>
            {genres.length === 0 ? (
              <div className="flex justify-center py-4">
                <RefreshCw className="w-5 h-5 text-primary animate-spin" />
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-2 mb-3 max-h-[300px] overflow-y-auto pr-1">
                  {sidebarGenresToShow.map((g) => {
                    const isSelected = selectedGenres.includes(g.mal_id);
                    return (
                      <button
                        key={g.mal_id}
                        onClick={() => { toggleGenre(g.mal_id); handleFilterChange(); }}
                        className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition-all ${
                          isSelected
                            ? 'bg-primary/20 border-primary text-primary shadow-[0_0_10px_rgba(225,29,72,0.2)]'
                            : 'bg-background border-textMuted/15 text-textMuted hover:border-textMuted/45 hover:text-textMain'
                        }`}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
                {genres.length > 12 && (
                  <button
                    onClick={() => setGenresExpanded(!genresExpanded)}
                    className="flex items-center gap-1 text-xs text-primary hover:underline font-semibold mt-2"
                  >
                    {genresExpanded ? 'Show Less' : `Show All (${genres.length})`}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${genresExpanded ? 'rotate-180' : ''}`} />
                  </button>
                )}
              </>
            )}
          </div>
        </aside>

        {/* Main Search Panel */}
        <div className="flex-grow w-full">
          {/* Search Input Bar */}
          <form onSubmit={handleSearchSubmit} className="flex gap-3 mb-8">
            <div className="relative flex-grow">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by anime name (e.g. Naruto, Attack on Titan)..."
                className="w-full bg-card border border-textMuted/20 text-textMain pl-12 pr-4 py-4 rounded-2xl outline-none focus:border-primary/50 focus:shadow-[0_0_20px_rgba(225,29,72,0.15)] text-base font-medium transition-all shadow-inner"
              />
              <SearchIcon className="w-5 h-5 text-textMuted absolute left-4 top-1/2 -translate-y-1/2" />
              {query && (
                <button
                  type="button"
                  onClick={() => { setQuery(''); }}
                  className="p-1 rounded-full bg-background hover:bg-card/80 text-textMuted hover:text-textMain absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            
            {/* Search Trigger Button */}
            <button
              type="submit"
              className="px-6 py-4 rounded-2xl bg-primary hover:bg-primary/95 text-white font-semibold flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/25 cursor-pointer"
            >
              Search
            </button>

            {/* Mobile Filter Toggle */}
            <button
              type="button"
              onClick={() => setShowMobileFilters(true)}
              className="lg:hidden p-4 rounded-2xl bg-card border border-textMuted/20 text-textMain hover:border-primary/40 active:scale-95 transition-all"
            >
              <SlidersHorizontal className="w-6 h-6" />
            </button>
          </form>

          {/* Active Tags */}
          {(selectedGenres.length > 0 || selectedType || selectedStatus) && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="text-xs font-bold text-textMuted uppercase tracking-wider mr-1">Active:</span>
              
              {selectedType && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-card border border-textMuted/20 text-textMain flex items-center gap-1 font-medium">
                  Format: {formatOptions.find(f => f.value === selectedType)?.label}
                  <button onClick={() => { setSelectedType(''); handleFilterChange(); }} className="hover:text-primary"><X className="w-3 h-3" /></button>
                </span>
              )}
              {selectedStatus && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-card border border-textMuted/20 text-textMain flex items-center gap-1 font-medium">
                  Status: {statusOptions.find(s => s.value === selectedStatus)?.label}
                  <button onClick={() => { setSelectedStatus(''); handleFilterChange(); }} className="hover:text-primary"><X className="w-3 h-3" /></button>
                </span>
              )}
              {selectedGenres.map((id) => {
                const genreName = genres.find((g) => g.mal_id === id)?.name || id;
                return (
                  <span key={id} className="text-xs px-2.5 py-1 rounded-full bg-card border border-textMuted/20 text-textMain flex items-center gap-1 font-medium">
                    {genreName}
                    <button onClick={() => { toggleGenre(id); handleFilterChange(); }} className="hover:text-primary"><X className="w-3 h-3" /></button>
                  </span>
                );
              })}
              
              <button 
                onClick={clearAllFilters}
                className="text-xs font-semibold text-primary hover:underline ml-2"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Results Grid / Loading */}
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              >
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="aspect-[2/3] w-full rounded-xl bg-card border border-textMuted/10 animate-pulse"></div>
                ))}
              </motion.div>
            ) : animeList.length > 0 ? (
              <motion.div
                key="results"
                variants={gridVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              >
                {animeList.map((anime) => (
                  <motion.div key={anime.mal_id} variants={cardAnim}>
                    <AnimeCard anime={anime} />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              // Empty State
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-center py-20 bg-card/40 border border-textMuted/10 rounded-3xl"
              >
                <Compass className="w-16 h-16 text-textMuted/50 mx-auto mb-4 stroke-1 animate-[bounce_3s_infinite]" />
                <h3 className="text-xl font-bold text-textMain mb-2">No Anime Titles Found</h3>
                <p className="text-textMuted max-w-md mx-auto text-sm">
                  We couldn't find any results matching your search queries. Try adjusting your spellings or selecting different genres.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="mt-6 px-6 py-2.5 rounded-full border border-primary/50 text-primary hover:bg-primary/10 font-semibold text-sm transition-all"
                >
                  Reset All Filters
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pagination Controls */}
          {animeList.length > 0 && !isLoading && (
            <div className="flex justify-center items-center gap-6 mt-16">
              <button
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl border font-semibold text-sm transition-all ${
                  currentPage === 1
                    ? 'bg-card/30 border-textMuted/10 text-textMuted/45 cursor-not-allowed'
                    : 'bg-card border-textMuted/20 hover:border-primary/50 text-textMain hover:bg-card/85 active:scale-95'
                }`}
              >
                Prev
              </button>
              <span className="text-textMain font-semibold text-sm bg-card px-4 py-2 rounded-xl border border-textMuted/10">
                Page <span className="text-primary">{currentPage}</span> of {totalPages}
              </span>
              <button
                onClick={handleNextPage}
                disabled={!hasMore}
                className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl border font-semibold text-sm transition-all ${
                  !hasMore
                    ? 'bg-card/30 border-textMuted/10 text-textMuted/45 cursor-not-allowed'
                    : 'bg-card border-textMuted/20 hover:border-primary/50 text-textMain hover:bg-card/85 active:scale-95'
                }`}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer Filter Slide-In */}
      <AnimatePresence>
        {showMobileFilters && (
          <div className="fixed inset-0 z-55 flex justify-end lg:hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilters(false)}
              className="absolute inset-0 bg-black"
            ></motion.div>

            {/* Sidebar drawer content */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-80 max-w-full bg-card h-full flex flex-col p-6 shadow-2xl overflow-y-auto border-l border-textMuted/10"
            >
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-textMuted/10">
                <span className="font-bold text-textMain flex items-center gap-2 text-lg">
                  <SlidersHorizontal className="w-5 h-5 text-primary" /> Filters
                </span>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-1 rounded-full hover:bg-background text-textMuted hover:text-textMain"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Sort filter */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-textMain mb-2">Sort By</label>
                <select
                  value={selectedSort}
                  onChange={(e) => { setSelectedSort(e.target.value); handleFilterChange(); }}
                  className="w-full bg-background border border-textMuted/20 text-textMain rounded-xl px-3 py-3 outline-none focus:border-primary/50 text-sm"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              {/* Format Filter */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-textMain mb-2">Format</label>
                <select
                  value={selectedType}
                  onChange={(e) => { setSelectedType(e.target.value); handleFilterChange(); }}
                  className="w-full bg-background border border-textMuted/20 text-textMain rounded-xl px-3 py-3 outline-none focus:border-primary/50 text-sm"
                >
                  {formatOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-textMain mb-2">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => { setSelectedStatus(e.target.value); handleFilterChange(); }}
                  className="w-full bg-background border border-textMuted/20 text-textMain rounded-xl px-3 py-3 outline-none focus:border-primary/50 text-sm"
                >
                  {statusOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              {/* Genres Tag List */}
              <div className="mb-8">
                <label className="block text-sm font-semibold text-textMain mb-3">Genres</label>
                <div className="flex flex-wrap gap-2 max-h-[30vh] overflow-y-auto pr-1">
                  {genres.map((g) => {
                    const isSelected = selectedGenres.includes(g.mal_id);
                    return (
                      <button
                        key={g.mal_id}
                        onClick={() => { toggleGenre(g.mal_id); handleFilterChange(); }}
                        className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition-all ${
                          isSelected
                            ? 'bg-primary/20 border-primary text-primary'
                            : 'bg-background border-textMuted/15 text-textMuted'
                        }`}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-auto pt-6 border-t border-textMuted/10 flex gap-4">
                <button
                  onClick={() => { clearAllFilters(); setShowMobileFilters(false); }}
                  className="flex-grow py-3 rounded-xl border border-textMuted/20 font-bold text-textMain hover:bg-background text-sm active:scale-95 transition-all"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="flex-grow py-3 rounded-xl bg-primary hover:bg-primary/95 font-bold text-white text-sm active:scale-95 transition-all"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Search;
