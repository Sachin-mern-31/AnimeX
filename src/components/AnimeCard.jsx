import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';

const AnimeCard = ({ anime }) => {
  return (
    <Link 
      to={`/anime/${anime.mal_id}`} 
      className="group relative rounded-xl overflow-hidden bg-card border border-card transition-all hover:border-primary/50 hover:shadow-[0_0_20px_rgba(225,29,72,0.2)]"
    >
      {/* Image container */}
      <div className="aspect-[2/3] w-full overflow-hidden bg-card">
        <img 
          src={anime.images.webp.large_image_url} 
          alt={anime.title} 
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {/* Dark gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      </div>

      {/* Content overlay (visible on hover) */}
      <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
        <h3 className="text-textMain font-bold line-clamp-2 mb-2">{anime.title_english || anime.title}</h3>
        
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-yellow-500 font-semibold">
            <Star className="w-4 h-4 fill-current" />
            <span>{anime.score || 'N/A'}</span>
          </div>
          <span className="text-textMuted bg-background/80 px-2 py-0.5 rounded text-xs font-medium backdrop-blur-sm">
            {anime.year || anime.status}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default AnimeCard;
