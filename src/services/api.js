const BASE_URL = 'https://api.jikan.moe/v4';

// Simple in-memory cache with expiry
const cache = {};
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const getCachedData = (key) => {
  const cached = cache[key];
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
};

const setCachedData = (key, data) => {
  cache[key] = {
    timestamp: Date.now(),
    data
  };
};

// Helper to delay execution (useful to avoid rate limits)
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Helper fetch wrapper to handle rate limits (429 status) gracefully
const fetchWithRetry = async (url, retries = 3, backoff = 1000, options = {}) => {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options);
      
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

// Cached fetch wrapper
const fetchWithCache = async (url, useCache = true, options = {}) => {
  if (useCache) {
    const cached = getCachedData(url);
    if (cached) return cached;
  }
  const data = await fetchWithRetry(url, 3, 1000, options);
  if (useCache && data) {
    setCachedData(url, data);
  }
  return data;
};

// AniList GraphQL Fetcher for Search Fallback
const fetchFromAniListSearch = async (searchQuery, page = 1) => {
  const query = `
    query ($search: String, $page: Int) {
      Page(page: $page, perPage: 20) {
        pageInfo {
          hasNextPage
        }
        media(search: $search, type: ANIME) {
          id
          idMal
          title {
            romaji
            english
          }
          coverImage {
            large
          }
          averageScore
          seasonYear
          status
          type
        }
      }
    }
  `;
  const variables = { search: searchQuery, page };

  try {
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ query, variables })
    });
    
    if (!response.ok) throw new Error(`AniList error status: ${response.status}`);
    const data = await response.json();
    const mediaList = data.data?.Page?.media || [];
    
    // Map to Jikan structures so frontend works seamlessly without changes
    const mapped = mediaList.map(item => ({
      mal_id: item.idMal || item.id,
      title: item.title.romaji,
      title_english: item.title.english || item.title.romaji,
      images: {
        webp: { large_image_url: item.coverImage.large },
        jpg: { large_image_url: item.coverImage.large }
      },
      score: item.averageScore ? (item.averageScore / 10).toFixed(1) : 'N/A',
      year: item.seasonYear,
      status: item.status,
      type: item.type
    }));

    return {
      anime: mapped,
      pagination: {
        has_next_page: data.data?.Page?.pageInfo?.hasNextPage || false,
        last_visible_page: 10
      }
    };
  } catch (err) {
    console.error('AniList Search fallback failed:', err);
    return null;
  }
};

// AniList GraphQL Fetcher for Details Fallback
const fetchFromAniListDetails = async (malId) => {
  const query = `
    query ($idMal: Int) {
      Media(idMal: $idMal, type: ANIME) {
        id
        idMal
        title {
          romaji
          english
          native
        }
        coverImage {
          extraLarge
          large
        }
        bannerImage
        description
        genres
        status
        averageScore
        duration
        episodes
        season
        seasonYear
        studios(isMain: true) {
          nodes {
            name
          }
        }
        trailer {
          id
          site
        }
      }
    }
  `;
  const variables = { idMal: Number(malId) };

  try {
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ query, variables })
    });
    
    if (!response.ok) throw new Error(`AniList details error status: ${response.status}`);
    const data = await response.json();
    const media = data.data?.Media;
    if (!media) return null;

    return {
      mal_id: media.idMal || media.id,
      title: media.title.romaji,
      title_english: media.title.english || media.title.romaji,
      title_japanese: media.title.native || media.title.romaji,
      synopsis: media.description ? media.description.replace(/<[^>]*>/g, '') : 'No synopsis available.',
      images: {
        webp: { large_image_url: media.coverImage.extraLarge || media.coverImage.large },
        jpg: { large_image_url: media.coverImage.large }
      },
      score: media.averageScore ? (media.averageScore / 10).toFixed(1) : 'N/A',
      type: 'TV',
      status: media.status,
      episodes: media.episodes,
      duration: media.duration ? `${media.duration} min` : 'N/A',
      season: media.season?.toLowerCase() || 'N/A',
      year: media.seasonYear,
      studios: media.studios?.nodes?.map(s => ({ name: s.name })) || [],
      producers: [],
      trailer: media.trailer?.site === 'youtube' ? { youtube_id: media.trailer.id } : null,
      relations: [],
      genres: media.genres?.map((g, idx) => ({ mal_id: idx, name: g })) || []
    };
  } catch (err) {
    console.error('AniList Details fallback failed:', err);
    return null;
  }
};

// Fetch Trending / Top Anime with pagination and optional filters support
export const getTrendingAnime = async (page = 1, limit = 20, filter = '') => {
  try {
    const url = `${BASE_URL}/top/anime?page=${page}&limit=${limit}${filter ? `&filter=${filter}` : ''}`;
    const data = await fetchWithCache(url);
    return {
      anime: data.data || [],
      pagination: data.pagination || { has_next_page: false, last_visible_page: 1 }
    };
  } catch (error) {
    console.error('Error fetching trending anime:', error);
    return { anime: [], pagination: { has_next_page: false, last_visible_page: 1 } };
  }
};

// Search Anime with dynamic query parameters and full filter support (with AniList fallback)
export const searchAnime = async (query = '', page = 1, filters = {}) => {
  // If there's a search term, try Jikan search with a 3.5s timeout. If it times out or fails, fall back to AniList.
  if (query.trim()) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20',
        q: query.trim()
      });

      if (filters.genres && filters.genres.length > 0) {
        params.append('genres', filters.genres.join(','));
      }
      if (filters.type) {
        params.append('type', filters.type);
      }
      if (filters.status) {
        params.append('status', filters.status);
      }
      if (filters.year) {
        params.append('year', filters.year);
      }
      if (filters.season) {
        params.append('season', filters.season);
      }
      if (filters.rating) {
        params.append('rating', filters.rating);
      }
      if (filters.producers && filters.producers.length > 0) {
        params.append('producers', filters.producers.join(','));
      }
      if (filters.order_by) {
        params.append('order_by', filters.order_by);
        params.append('sort', filters.sort || 'desc');
      }

      const url = `${BASE_URL}/anime?${params.toString()}`;
      
      // Fetch with AbortController for a 3.5-second timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);
      const data = await fetchWithCache(url, true, { signal: controller.signal });
      clearTimeout(timeoutId);

      return {
        anime: data.data || [],
        pagination: data.pagination || { has_next_page: false, last_visible_page: 1 }
      };
    } catch (error) {
      console.warn('Jikan search failed or timed out. Falling back to AniList search...', error);
      const fallbackResult = await fetchFromAniListSearch(query, page);
      if (fallbackResult) return fallbackResult;
      return { anime: [], pagination: { has_next_page: false, last_visible_page: 1 } };
    }
  }

  // If just filtering without keyword search, regular Jikan works fine (usually cached on their end)
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: '20'
    });

    if (filters.genres && filters.genres.length > 0) {
      params.append('genres', filters.genres.join(','));
    }
    if (filters.type) {
      params.append('type', filters.type);
    }
    if (filters.status) {
      params.append('status', filters.status);
    }
    if (filters.year) {
      params.append('year', filters.year);
    }
    if (filters.season) {
      params.append('season', filters.season);
    }
    if (filters.rating) {
      params.append('rating', filters.rating);
    }
    if (filters.producers && filters.producers.length > 0) {
      params.append('producers', filters.producers.join(','));
    }
    if (filters.order_by) {
      params.append('order_by', filters.order_by);
      params.append('sort', filters.sort || 'desc');
    }

    const url = `${BASE_URL}/anime?${params.toString()}`;
    const data = await fetchWithCache(url);
    return {
      anime: data.data || [],
      pagination: data.pagination || { has_next_page: false, last_visible_page: 1 }
    };
  } catch (error) {
    console.error('Error searching anime:', error);
    return { anime: [], pagination: { has_next_page: false, last_visible_page: 1 } };
  }
};

// Fetch Full Details of a single Anime (with AniList fallback)
export const getAnimeDetails = async (id) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const data = await fetchWithCache(`${BASE_URL}/anime/${id}/full`, true, { signal: controller.signal });
    clearTimeout(timeoutId);
    return data.data || null;
  } catch (error) {
    console.warn(`Jikan details for ID ${id} failed or timed out. Falling back to AniList...`, error);
    const fallbackDetails = await fetchFromAniListDetails(id);
    if (fallbackDetails) return fallbackDetails;
    return null;
  }
};

// Fetch Episodes list for a single Anime
export const getAnimeEpisodes = async (id, page = 1) => {
  try {
    const data = await fetchWithCache(`${BASE_URL}/anime/${id}/episodes?page=${page}`);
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
    const data = await fetchWithCache(`${BASE_URL}/anime/${id}/characters`);
    return data.data || [];
  } catch (error) {
    console.error(`Error fetching characters for anime ID ${id}:`, error);
    return [];
  }
};

// Fetch Recommendations for a single Anime
export const getAnimeRecommendations = async (id) => {
  try {
    const data = await fetchWithCache(`${BASE_URL}/anime/${id}/recommendations`);
    return data.data || [];
  } catch (error) {
    console.error(`Error fetching recommendations for anime ID ${id}:`, error);
    return [];
  }
};

// Fetch all available Genres for selection filters
export const getGenres = async () => {
  try {
    const data = await fetchWithCache(`${BASE_URL}/genres/anime`);
    return data.data || [];
  } catch (error) {
    console.error('Error fetching genres:', error);
    return [];
  }
};

// Fetch Latest Episodes (recently aired updates on MyAnimeList)
export const getLatestEpisodes = async (page = 1) => {
  try {
    const data = await fetchWithCache(`${BASE_URL}/watch/episodes?page=${page}`);
    return data.data || [];
  } catch (error) {
    console.error('Error fetching latest episodes:', error);
    return [];
  }
};

// Fetch Latest Releases (current season now)
export const getLatestReleases = async (page = 1, limit = 20) => {
  try {
    const data = await fetchWithCache(`${BASE_URL}/seasons/now?page=${page}&limit=${limit}`);
    return {
      anime: data.data || [],
      pagination: data.pagination || { has_next_page: false, last_visible_page: 1 }
    };
  } catch (error) {
    console.error('Error fetching latest releases:', error);
    return { anime: [], pagination: { has_next_page: false, last_visible_page: 1 } };
  }
};

// Fetch Recently Updated Anime (airing status, ordered by release start date desc)
export const getRecentlyUpdated = async (page = 1, limit = 20) => {
  try {
    const data = await fetchWithCache(`${BASE_URL}/anime?status=airing&order_by=start_date&sort=desc&page=${page}&limit=${limit}`);
    return {
      anime: data.data || [],
      pagination: data.pagination || { has_next_page: false, last_visible_page: 1 }
    };
  } catch (error) {
    console.error('Error fetching recently updated anime:', error);
    return { anime: [], pagination: { has_next_page: false, last_visible_page: 1 } };
  }
};
