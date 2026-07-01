import { PlayCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getTrendingAnime } from '../services/api';
import AnimeCard from '../components/AnimeCard';

const Home = () => {
  const [trending, setTrending] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnime = async () => {
      setIsLoading(true);
      const result = await getTrendingAnime(1, 10); // Fetch page 1, limit 10
      setTrending(result.anime || []);
      setIsLoading(false);
    };

    fetchAnime();
  }, []);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative h-[80vh] w-full flex items-center justify-center">
        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=2787&auto=format&fit=crop")' }}
        >
          {/* Gradient to blend image smoothly into the background color */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent"></div>
          {/* Dark overlay to make text readable */}
          <div className="absolute inset-0 bg-black/40"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
          <span className="px-4 py-1.5 rounded-full bg-primary/20 text-primary text-sm font-semibold mb-6 border border-primary/30 shadow-[0_0_15px_rgba(225,29,72,0.3)]">
            Explore The Anime World
          </span>
          
          <h1 className="text-5xl md:text-7xl font-bold text-textMain mb-6 leading-tight">
            Discover Your Next <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Favorite Anime
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-textMuted mb-10 max-w-2xl">
            Track, discover, and save your favorite anime. Get access to thousands of titles with real-time updates and ratings.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/trending" className="flex items-center gap-2 px-8 py-4 rounded-full bg-primary text-white font-semibold hover:bg-primary/90 transition-all hover:scale-105 shadow-lg shadow-primary/30">
              <PlayCircle className="w-5 h-5" />
              Explore Trending
            </Link>
            <Link to="/search" className="flex items-center gap-2 px-8 py-4 rounded-full bg-card text-textMain font-semibold hover:bg-card/80 transition-all border border-textMuted/20 hover:border-textMuted/50">
              Search Anime <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Trending Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-textMain border-l-4 border-primary pl-4">Trending Now</h2>
          <Link to="/trending" className="text-primary hover:text-primary/80 font-medium flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        {/* Dynamic Grid display */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {isLoading ? (
            // Skeletons while loading (10 items)
            [...Array(10)].map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-xl bg-card border border-textMuted/10 animate-pulse"></div>
            ))
          ) : (
            // Render actual AnimeCards when data arrives
            trending.map((anime) => (
              <AnimeCard key={anime.mal_id} anime={anime} />
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
