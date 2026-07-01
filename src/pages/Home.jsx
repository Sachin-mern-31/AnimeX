import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import { 
  getTrendingAnime, getLatestEpisodes, getLatestReleases, getRecentlyUpdated 
} from '../services/api';
import AnimeCard from '../components/AnimeCard';
import { 
  PlayCircle, ArrowRight, Play, Clock, Calendar, Star, Sparkles 
} from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const { history } = useWatchlist();

  const [trending, setTrending] = useState([]);
  const [latestEpisodes, setLatestEpisodes] = useState([]);
  const [latestReleases, setLatestReleases] = useState([]);
  const [recentlyUpdated, setRecentlyUpdated] = useState([]);

  const [activeTab, setActiveTab] = useState('episodes'); // 'episodes' | 'releases' | 'updated'
  const [isLoadingTrending, setIsLoadingTrending] = useState(true);
  const [isLoadingLatest, setIsLoadingLatest] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      setIsLoadingTrending(true);
      try {
        const result = await getTrendingAnime(1, 10);
        setTrending(result.anime || []);
      } catch (error) {
        console.error('Error loading trending anime on Home:', error);
      } finally {
        setIsLoadingTrending(false);
      }
    };
    fetchTrending();
  }, []);

  // Fetch Latest content depending on active tab
  useEffect(() => {
    const fetchLatest = async () => {
      setIsLoadingLatest(true);
      try {
        if (activeTab === 'episodes') {
          const eps = await getLatestEpisodes();
          setLatestEpisodes(eps.slice(0, 10) || []);
        } else if (activeTab === 'releases') {
          const result = await getLatestReleases(1, 10);
          setLatestReleases(result.anime || []);
        } else if (activeTab === 'updated') {
          const result = await getRecentlyUpdated(1, 10);
          setRecentlyUpdated(result.anime || []);
        }
      } catch (error) {
        console.error(`Error loading latest ${activeTab}:`, error);
      } finally {
        setIsLoadingLatest(false);
      }
    };

    fetchLatest();
  }, [activeTab]);

  return (
    <div className="w-full bg-background text-textMain pb-12">
      
      {/* Hero Banner Section */}
      <section className="relative h-[70vh] w-full flex items-center justify-center overflow-hidden">
        {/* Blurred backdrop image */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=2787&auto=format&fit=crop")' }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent"></div>
          <div className="absolute inset-0 bg-black/45"></div>
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
          <span className="px-4 py-1.5 rounded-full bg-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-5 border border-primary/30 shadow-[0_0_15px_rgba(225,29,72,0.2)] flex items-center gap-1.5 animate-pulse">
            <Sparkles className="w-3.5 h-3.5" /> Explore The Anime Universe
          </span>
          
          <h1 className="text-4xl sm:text-6xl md:text-7.5xl font-black text-textMain mb-6 leading-tight select-none">
            Discover Your Next <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Favorite Anime
            </span>
          </h1>
          
          <p className="text-sm sm:text-base md:text-lg text-textMuted mb-8 max-w-xl font-medium leading-relaxed">
            Track your progress, watch trailers, customize your watchlist, and enjoy streaming with subtitle & dub audio support.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/trending" className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-primary text-white font-bold hover:bg-primary/95 transition-all hover:scale-103 shadow-lg shadow-primary/25 cursor-pointer">
              <PlayCircle className="w-5 h-5" /> Explore Trending
            </Link>
            <Link to="/search" className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-card/85 border border-textMuted/15 text-textMain font-bold hover:bg-card hover:border-textMuted/30 transition-all hover:scale-103 cursor-pointer">
              Advanced Filter Matrix <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 mt-8">
        
        {/* Continue Watching Section */}
        {history.length > 0 && (
          <section className="animate-fadeIn">
            <div className="flex items-center gap-2 mb-6">
              <Clock className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-bold tracking-tight border-l-4 border-primary pl-3">Continue Watching</h2>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
              {history.slice(0, 5).map((item) => (
                <div 
                  key={item.mal_id}
                  className="group bg-card border border-textMuted/10 rounded-2xl overflow-hidden hover:border-primary/40 hover:shadow-[0_0_15px_rgba(225,29,72,0.1)] transition-all flex flex-col relative"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-background relative">
                    <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button 
                        onClick={() => navigate(`/watch/${item.mal_id}?episode=${item.episode}`)}
                        className="p-3 bg-primary rounded-full text-white shadow-lg transform scale-90 group-hover:scale-100 transition-all hover:bg-primary/90"
                      >
                        <Play className="w-5 h-5 fill-current" />
                      </button>
                    </div>
                    {/* Ep badge overlay */}
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-background/85 backdrop-blur-sm text-primary text-3xs font-extrabold tracking-wider uppercase border border-textMuted/10">
                      Episode {item.episode}
                    </span>
                  </div>
                  <div className="p-3 flex-grow flex flex-col justify-between">
                    <h3 className="font-bold text-xs text-textMain line-clamp-1 group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-[10px] text-textMuted mt-1">
                      Watched: {item.subOrDub.toUpperCase()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Latest Anime Tabs Section */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-2 border-b border-textMuted/10">
            <h2 className="text-2xl font-bold tracking-tight border-l-4 border-primary pl-3">Latest Anime Room</h2>
            
            {/* Tabs Controller */}
            <div className="flex bg-card border border-textMuted/10 p-0.5 rounded-full overflow-hidden self-start">
              <button
                onClick={() => setActiveTab('episodes')}
                className={`px-4 py-1.5 rounded-full text-2xs font-extrabold tracking-wider uppercase transition-all ${
                  activeTab === 'episodes' ? 'bg-primary text-white' : 'text-textMuted hover:text-textMain'
                }`}
              >
                Latest Episodes
              </button>
              <button
                onClick={() => setActiveTab('releases')}
                className={`px-4 py-1.5 rounded-full text-2xs font-extrabold tracking-wider uppercase transition-all ${
                  activeTab === 'releases' ? 'bg-primary text-white' : 'text-textMuted hover:text-textMain'
                }`}
              >
                Latest Releases
              </button>
              <button
                onClick={() => setActiveTab('updated')}
                className={`px-4 py-1.5 rounded-full text-2xs font-extrabold tracking-wider uppercase transition-all ${
                  activeTab === 'updated' ? 'bg-primary text-white' : 'text-textMuted hover:text-textMain'
                }`}
              >
                Recently Updated
              </button>
            </div>
          </div>

          {/* Tab Display Grids */}
          {isLoadingLatest ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="aspect-[2/3] w-full rounded-xl bg-card border border-textMuted/10 animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {activeTab === 'episodes' && (
                latestEpisodes.map((item, idx) => {
                  const entry = item.entry;
                  const latestEpNum = item.episodes?.[0]?.mal_id || 1;
                  const latestEpTitle = item.episodes?.[0]?.title || `Episode ${latestEpNum}`;

                  return (
                    <div 
                      key={`${entry.mal_id}-${idx}`}
                      className="group bg-card border border-textMuted/10 rounded-2xl overflow-hidden hover:border-primary/45 hover:shadow-[0_0_15px_rgba(225,29,72,0.1)] transition-all flex flex-col relative"
                    >
                      <div className="aspect-[2/3] w-full overflow-hidden bg-background relative">
                        <img 
                          src={entry.images?.webp?.large_image_url || entry.images?.jpg?.large_image_url} 
                          alt={entry.title} 
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button 
                            onClick={() => navigate(`/watch/${entry.mal_id}?episode=${latestEpNum}`)}
                            className="p-3 bg-primary rounded-full text-white shadow-lg transform scale-90 group-hover:scale-100 transition-all"
                          >
                            <Play className="w-5 h-5 fill-current" />
                          </button>
                        </div>
                        {/* Episode badge overlay */}
                        <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded bg-primary text-white text-[10px] font-black tracking-wide border border-primary/20 shadow-md">
                          Ep {latestEpNum}
                        </span>
                      </div>
                      <div className="p-3.5 flex-grow flex flex-col justify-between">
                        <div>
                          <Link 
                            to={`/anime/${entry.mal_id}`}
                            className="font-bold text-sm text-textMain line-clamp-1 hover:text-primary transition-colors"
                          >
                            {entry.title}
                          </Link>
                          <p className="text-[10px] text-textMuted truncate mt-1">{latestEpTitle}</p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {activeTab === 'releases' && (
                latestReleases.map((anime) => (
                  <AnimeCard key={anime.mal_id} anime={anime} />
                ))
              )}

              {activeTab === 'updated' && (
                recentlyUpdated.map((anime) => (
                  <AnimeCard key={anime.mal_id} anime={anime} />
                ))
              )}
            </div>
          )}
        </section>

        {/* Trending Section */}
        <section>
          <div className="flex items-center justify-between mb-8 pb-2 border-b border-textMuted/10">
            <h2 className="text-2xl font-bold tracking-tight border-l-4 border-primary pl-3">Trending Now</h2>
            <Link to="/trending" className="text-primary hover:text-primary/80 font-bold text-sm flex items-center gap-1">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {isLoadingTrending ? (
              [...Array(5)].map((_, i) => (
                <div key={i} className="aspect-[2/3] w-full rounded-xl bg-card border border-textMuted/10 animate-pulse"></div>
              ))
            ) : (
              trending.map((anime) => (
                <AnimeCard key={anime.mal_id} anime={anime} />
              ))
            )}
          </div>
        </section>

      </div>
    </div>
  );
};

export default Home;
