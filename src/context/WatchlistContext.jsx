import { createContext, useContext, useState, useEffect } from 'react';

const WatchlistContext = createContext(null);

export const WatchlistProvider = ({ children }) => {
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const stored = localStorage.getItem('animex_watchlist');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading watchlist from localStorage:', error);
      return [];
    }
  });

  // Keep localStorage in sync with state changes
  useEffect(() => {
    try {
      localStorage.setItem('animex_watchlist', JSON.stringify(watchlist));
    } catch (error) {
      console.error('Error saving watchlist to localStorage:', error);
    }
  }, [watchlist]);

  // Add anime to watchlist
  const addToWatchlist = (anime, status = 'Plan to Watch') => {
    setWatchlist((prev) => {
      // Check if already exists
      const existing = prev.find((item) => item.mal_id === anime.mal_id);
      if (existing) {
        return prev.map((item) =>
          item.mal_id === anime.mal_id ? { ...item, watchlistStatus: status } : item
        );
      }

      // Add new item with fresh progress details
      const newItem = {
        mal_id: anime.mal_id,
        title: anime.title_english || anime.title,
        original_title: anime.title,
        image_url: anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url,
        episodes: anime.episodes || 0,
        type: anime.type || 'TV',
        score: anime.score || 'N/A',
        watchlistStatus: status,
        episodesWatched: 0,
        personalScore: 0, // 0 means unrated
        addedAt: new Date().toISOString(),
      };
      return [newItem, ...prev];
    });
  };

  // Remove anime from watchlist
  const removeFromWatchlist = (animeId) => {
    setWatchlist((prev) => prev.filter((item) => item.mal_id !== animeId));
  };

  // Update tracking status
  const updateWatchlistStatus = (animeId, status) => {
    setWatchlist((prev) =>
      prev.map((item) => {
        if (item.mal_id === animeId) {
          const updated = { ...item, watchlistStatus: status };
          // If status is set to Completed, and total episodes is known, default progress to full
          if (status === 'Completed' && item.episodes > 0) {
            updated.episodesWatched = item.episodes;
          }
          return updated;
        }
        return item;
      })
    );
  };

  // Update episode watch progress
  const updateEpisodeProgress = (animeId, increment) => {
    setWatchlist((prev) =>
      prev.map((item) => {
        if (item.mal_id === animeId) {
          const total = item.episodes || 9999;
          let newProgress = Math.max(0, item.episodesWatched + increment);
          
          // Cannot watch more than total episodes
          if (item.episodes > 0) {
            newProgress = Math.min(newProgress, total);
          }

          const updated = { ...item, episodesWatched: newProgress };
          
          // Auto-mark as completed if all episodes are watched
          if (item.episodes > 0 && newProgress === total) {
            updated.watchlistStatus = 'Completed';
          } else if (item.watchlistStatus === 'Completed' && newProgress < total) {
            // Revert status if watched episodes decreased below total
            updated.watchlistStatus = 'Watching';
          } else if (item.watchlistStatus === 'Plan to Watch' && newProgress > 0) {
            // Start watching if progress increases from 0
            updated.watchlistStatus = 'Watching';
          }

          return updated;
        }
        return item;
      })
    );
  };

  // Update personal rating score (1-10)
  const updatePersonalScore = (animeId, score) => {
    setWatchlist((prev) =>
      prev.map((item) =>
        item.mal_id === animeId ? { ...item, personalScore: score } : item
      )
    );
  };

  // Helper to check if anime is in watchlist and retrieve its details
  const getWatchlistItem = (animeId) => {
    return watchlist.find((item) => item.mal_id === Number(animeId)) || null;
  };

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        addToWatchlist,
        removeFromWatchlist,
        updateWatchlistStatus,
        updateEpisodeProgress,
        updatePersonalScore,
        getWatchlistItem,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = () => {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return context;
};
