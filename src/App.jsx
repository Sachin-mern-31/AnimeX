import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Trending from './pages/Trending';
import Search from './pages/Search';
import Watchlist from './pages/Watchlist';
import AnimeDetails from './pages/AnimeDetails';
import WatchAnime from './pages/WatchAnime';
import { WatchlistProvider } from './context/WatchlistContext';

function App() {
  return (
    <WatchlistProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-background text-textMain">
          <Navbar />
          
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/trending" element={<Trending />} />
              <Route path="/search" element={<Search />} />
              <Route path="/watchlist" element={<Watchlist />} />
              <Route path="/anime/:id" element={<AnimeDetails />} />
              <Route path="/watch/:id" element={<WatchAnime />} />
            </Routes>
          </main>
        </div>
      </Router>
    </WatchlistProvider>
  );
}

export default App;
