const BASE_URL = 'https://api.jikan.moe/v4';

// Helper to delay execution (useful to avoid rate limits)
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Helper fetch wrapper to handle rate limits (429 status) gracefully
const fetchWithRetry = async (url, retries = 3, backoff = 1000) => {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      
      if (response.status === 429) {
        // Rate limit hit, wait longer and retry
        console.warn(`Jikan API rate limit (429) hit. Retrying in ${backoff}ms...`);
        await delay(backoff);
        backoff *= 2;
        continue;
      }
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      if (i === retries - 1) throw error;
      await delay(backoff);
      backoff *= 2;
    }
  }
};

// Fetch Trending / Top Anime with pagination support
export const getTrendingAnime = async (page = 1, limit = 20) => {
  try {
    const data = await fetchWithRetry(`${BASE_URL}/top/anime?page=${page}&limit=${limit}`);
    return {
      anime: data.data || [],
      pagination: data.pagination || { has_next_page: false, last_visible_page: 1 }
    };
  } catch (error) {
    console.error('Error fetching trending anime:', error);
    return { anime: [], pagination: { has_next_page: false, last_visible_page: 1 } };
  }
};

// Search Anime with dynamic query parameters
export const searchAnime = async (query = '', page = 1, filters = {}) => {
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: '20'
    });

    if (query) {
      params.append('q', query);
    }

    // Apply filters
    if (filters.genres && filters.genres.length > 0) {
      params.append('genres', filters.genres.join(','));
    }
    if (filters.type) {
      params.append('type', filters.type);
    }
    if (filters.status) {
      params.append('status', filters.status);
    }
    if (filters.order_by) {
      params.append('order_by', filters.order_by);
      params.append('sort', filters.sort || 'desc');
    }

    const data = await fetchWithRetry(`${BASE_URL}/anime?${params.toString()}`);
    return {
      anime: data.data || [],
      pagination: data.pagination || { has_next_page: false, last_visible_page: 1 }
    };
  } catch (error) {
    console.error('Error searching anime:', error);
    return { anime: [], pagination: { has_next_page: false, last_visible_page: 1 } };
  }
};

// Fetch Full Details of a single Anime
export const getAnimeDetails = async (id) => {
  try {
    const data = await fetchWithRetry(`${BASE_URL}/anime/${id}/full`);
    return data.data || null;
  } catch (error) {
    console.error(`Error fetching details for anime ID ${id}:`, error);
    return null;
  }
};

// Fetch Episodes list for a single Anime
export const getAnimeEpisodes = async (id, page = 1) => {
  try {
    const data = await fetchWithRetry(`${BASE_URL}/anime/${id}/episodes?page=${page}`);
    return {
      episodes: data.data || [],
      pagination: data.pagination || { has_next_page: false, current_page: page },
    };
  } catch (error) {
    console.error(`Error fetching episodes for anime ID ${id}:`, error);
    return { episodes: [], pagination: { has_next_page: false, current_page: page } };
  }
};

// Fetch Characters & Voice Actors for a single Anime
export const getAnimeCharacters = async (id) => {
  try {
    const data = await fetchWithRetry(`${BASE_URL}/anime/${id}/characters`);
    return data.data || [];
  } catch (error) {
    console.error(`Error fetching characters for anime ID ${id}:`, error);
    return [];
  }
};

// Fetch Recommendations for a single Anime
export const getAnimeRecommendations = async (id) => {
  try {
    const data = await fetchWithRetry(`${BASE_URL}/anime/${id}/recommendations`);
    return data.data || [];
  } catch (error) {
    console.error(`Error fetching recommendations for anime ID ${id}:`, error);
    return [];
  }
};

// Fetch all available Genres for selection filters
export const getGenres = async () => {
  try {
    const data = await fetchWithRetry(`${BASE_URL}/genres/anime`);
    return data.data || [];
  } catch (error) {
    console.error('Error fetching genres:', error);
    return [];
  }
};
