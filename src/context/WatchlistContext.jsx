import { createContext, useContext, useState, useEffect } from 'react';

const WatchlistContext = createContext(null);

export const WatchlistProvider = ({ children }) => {
  // Watchlist state
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const stored = localStorage.getItem('animex_watchlist');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading watchlist from localStorage:', error);
      return [];
    }
  });

  // Watch History (Continue Watching) state
  const [history, setHistory] = useState(() => {
    try {
      const stored = localStorage.getItem('animex_history');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading history from localStorage:', error);
      return [];
    }
  });

  // Keep localStorage in sync with watchlist
  useEffect(() => {
    try {
      localStorage.setItem('animex_watchlist', JSON.stringify(watchlist));
    } catch (error) {
      console.error('Error saving watchlist to localStorage:', error);
    }
  }, [watchlist]);

  // Keep localStorage in sync with history
  useEffect(() => {
    try {
      localStorage.setItem('animex_history', JSON.stringify(history));
    } catch (error) {
      console.error('Error saving history to localStorage:', error);
    }
  }, [history]);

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
        isFavorite: false,
        addedAt: new Date().toISOString(),
      };
      return [newItem, ...prev];
    });
  };

  // Remove anime from watchlist
  const removeFromWatchlist = (animeId) => {
    setWatchlist((prev) => prev.filter((item) => item.mal_id !== Number(animeId)));
  };

  // Toggle favorite status
  const toggleFavorite = (animeId, animeDetails = null) => {
    setWatchlist((prev) => {
      const existing = prev.find((item) => item.mal_id === Number(animeId));
      if (existing) {
        return prev.map((item) =>
          item.mal_id === Number(animeId) ? { ...item, isFavorite: !item.isFavorite } : item
        );
      }
      // If the anime is not in the watchlist, add it and favorite it
      if (animeDetails) {
        const newItem = {
          mal_id: animeDetails.mal_id,
          title: animeDetails.title_english || animeDetails.title,
          original_title: animeDetails.title,
          image_url: animeDetails.images?.webp?.large_image_url || animeDetails.images?.jpg?.large_image_url,
          episodes: animeDetails.episodes || 0,
          type: animeDetails.type || 'TV',
          score: animeDetails.score || 'N/A',
          watchlistStatus: 'Plan to Watch',
          episodesWatched: 0,
          personalScore: 0,
          isFavorite: true,
          addedAt: new Date().toISOString(),
        };
        return [newItem, ...prev];
      }
      return prev;
    });
  };

  // Update tracking status
  const updateWatchlistStatus = (animeId, status) => {
    setWatchlist((prev) =>
      prev.map((item) => {
        if (item.mal_id === Number(animeId)) {
          const updated = { ...item, watchlistStatus: status };
          // If status is Completed, auto fill watched episodes if total episodes is known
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
        if (item.mal_id === Number(animeId)) {
          const total = item.episodes || 9999;
          let newProgress = Math.max(0, item.episodesWatched + increment);
          
          if (item.episodes > 0) {
            newProgress = Math.min(newProgress, total);
          }

          const updated = { ...item, episodesWatched: newProgress };
          
          if (item.episodes > 0 && newProgress === total) {
            updated.watchlistStatus = 'Completed';
          } else if (item.watchlistStatus === 'Completed' && newProgress < total) {
            updated.watchlistStatus = 'Watching';
          } else if (item.watchlistStatus === 'Plan to Watch' && newProgress > 0) {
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
        item.mal_id === Number(animeId) ? { ...item, personalScore: score } : item
      )
    );
  };

  // Helper to check if anime is in watchlist and retrieve its details
  const getWatchlistItem = (animeId) => {
    return watchlist.find((item) => item.mal_id === Number(animeId)) || null;
  };

  // Add watch history entry (Continue Watching)
  const addToHistory = (anime, episodeNumber, subOrDub = 'sub') => {
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.mal_id !== anime.mal_id);
      
      const newEntry = {
        mal_id: anime.mal_id,
        title: anime.title_english || anime.title,
        original_title: anime.title,
        image_url: anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url,
        episode: Number(episodeNumber),
        total_episodes: anime.episodes || 0,
        subOrDub,
        watchedAt: new Date().toISOString(),
      };
      
      // Limit history to 20 entries
      return [newEntry, ...filtered].slice(0, 20);
    });
  };

  const getHistoryItem = (animeId) => {
    return history.find((item) => item.mal_id === Number(animeId)) || null;
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        history,
        addToWatchlist,
        removeFromWatchlist,
        toggleFavorite,
        updateWatchlistStatus,
        updateEpisodeProgress,
        updatePersonalScore,
        getWatchlistItem,
        addToHistory,
        getHistoryItem,
        clearHistory,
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
