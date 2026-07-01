import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Search, Menu, X, PlayCircle } from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `transition-colors font-semibold relative py-1 text-sm md:text-base ${
      isActive 
        ? 'text-primary after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary after:rounded-full after:shadow-[0_0_10px_rgba(225,29,72,0.5)]' 
        : 'text-textMuted hover:text-primary'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `block px-4 py-2.5 rounded-lg text-base font-semibold transition-all ${
      isActive
        ? 'text-primary bg-primary/10 border-l-4 border-primary'
        : 'text-textMain hover:text-primary hover:bg-background'
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-card transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-2 group">
            <PlayCircle className="w-8 h-8 text-primary group-hover:scale-110 transition-transform duration-300" />
            <span className="text-xl font-bold tracking-wider text-textMain">
              Anime<span className="text-primary">X</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <NavLink to="/" className={navLinkClass}>Home</NavLink>
            <NavLink to="/trending" className={navLinkClass}>Trending</NavLink>
            <NavLink to="/watchlist" className={navLinkClass}>Watchlist</NavLink>
          </div>

          {/* Search Icon & Mobile Menu Button */}
          <div className="flex items-center gap-2">
            <Link 
              to="/search" 
              className="p-2 rounded-full hover:bg-card transition-all text-textMuted hover:text-primary hover:scale-105"
              aria-label="Search Anime"
            >
              <Search className="w-5 h-5" />
            </Link>
            
            <button 
              className="md:hidden p-2 text-textMuted hover:text-primary rounded-full hover:bg-card transition-all"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle Menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isOpen && (
        <div className="md:hidden bg-card border-b border-background animate-fadeIn duration-200">
          <div className="px-3 pt-2 pb-4 space-y-1.5 sm:px-4">
            <NavLink 
              to="/" 
              className={mobileNavLinkClass}
              onClick={() => setIsOpen(false)}
            >
              Home
            </NavLink>
            <NavLink 
              to="/trending" 
              className={mobileNavLinkClass}
              onClick={() => setIsOpen(false)}
            >
              Trending
            </NavLink>
            <NavLink 
              to="/watchlist" 
              className={mobileNavLinkClass}
              onClick={() => setIsOpen(false)}
            >
              Watchlist
            </NavLink>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
