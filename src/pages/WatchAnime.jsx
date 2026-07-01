import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getAnimeDetails, getAnimeEpisodes } from '../services/api';
import { useWatchlist } from '../context/WatchlistContext';
import { ArrowLeft, Play, Video, ExternalLink, Plus } from 'lucide-react';

const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w\-]+)/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
};

const WatchAnime = () => {
  const { id } = useParams();
  const [anime, setAnime] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [episodePage, setEpisodePage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const { addToWatchlist, getWatchlistItem } = useWatchlist();

  const watchlistItem = getWatchlistItem(id);

  useEffect(() => {
    setEpisodePage(1);
    setEpisodes([]);
    setSelectedEpisode(null);
    setSelectedSeason(1);
    setIsLoading(true);

    const fetchDetails = async () => {
      try {
        const details = await getAnimeDetails(id);
        setAnime(details);
      } catch (error) {
        console.error('Error fetching watch page anime details:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  useEffect(() => {
    const fetchEpisodePage = async () => {
      try {
        const episodeResult = await getAnimeEpisodes(id, episodePage);

        setEpisodes((previous) => (
          episodePage === 1 ? episodeResult.episodes : [...previous, ...episodeResult.episodes]
        ));
        setHasNextPage(episodeResult.pagination?.has_next_page || false);
        setSelectedEpisode((prevEpisode) => prevEpisode || episodeResult.episodes?.[0] || null);
      } catch (error) {
        console.error('Error fetching watch page episodes:', error);
      }
    };

    fetchEpisodePage();
  }, [id, episodePage]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-4">
        <div className="relative w-12 h-12 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-textMuted/20"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-primary animate-spin"></div>
        </div>
        <p className="text-textMuted font-semibold">Loading Watch Page...</p>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h2 className="text-3xl font-bold text-textMain">Anime Not Available</h2>
        <p className="text-textMuted max-w-lg">
          We could not retrieve the streaming details for this title. Try again later or return to the anime details page.
        </p>
        <Link to={`/anime/${id}`} className="mt-4 px-6 py-3 rounded-full bg-primary text-white font-semibold hover:bg-primary/90 transition-all">
          Back to Details
        </Link>
      </div>
    );
  }

  const title = anime.title_english || anime.title;
  const coverImage = anime.images?.webp?.large_image_url || anime.images?.jpg?.large_image_url;
  const episodeCount = anime.episodes || episodes.length;
  const seasonName = anime.season ? `${anime.season} ${anime.year || ''}`.trim() : 'Season Unknown';
  const selectedVideoUrl = selectedEpisode?.video_url || selectedEpisode?.url;
  const youtubeEmbed = getYouTubeEmbedUrl(selectedVideoUrl);
  const fallbackVideo = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
  const canAddWatchlist = !watchlistItem;

  const episodesPerSeason = 12;
  const totalSeasons = Math.max(1, Math.ceil(episodeCount / episodesPerSeason));
  const seasons = Array.from({ length: totalSeasons }, (_, index) => {
    const seasonNumber = index + 1;
    const startEpisode = seasonNumber * episodesPerSeason - (episodesPerSeason - 1);
    const endEpisode = Math.min(episodeCount || episodes.length, seasonNumber * episodesPerSeason);
    return {
      seasonNumber,
      title: `Season ${seasonNumber}`,
      startEpisode,
      endEpisode,
      episodes: episodes.filter((episode) => episode.episode >= startEpisode && episode.episode <= endEpisode),
    };
  });
  const selectedSeasonData = seasons.find((season) => season.seasonNumber === selectedSeason) || seasons[0];

  const isVideoPlayable = selectedVideoUrl && selectedVideoUrl.endsWith('.mp4');
  const episodePlayer = youtubeEmbed ? (
    <iframe
      src={youtubeEmbed}
      title={`${title} episode ${selectedEpisode?.episode} player`}
      className="w-full h-full"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      loading="lazy"
    />
  ) : (
    <video controls preload="metadata" playsInline poster={coverImage} className="w-full h-full object-cover bg-black">
      <source src={isVideoPlayable ? selectedVideoUrl : fallbackVideo} type="video/mp4" />
      Your browser does not support HTML5 video.
    </video>
  );

  return (
    <div className="min-h-screen bg-background text-textMain pb-16">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: `url(${coverImage})` }}></div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10">
          <Link to={`/anime/${id}`} className="inline-flex items-center gap-2 text-textMuted hover:text-primary transition-all mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Details
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_0.6fr] gap-8 items-start">
            <div className="space-y-6">
              <div className="rounded-3xl bg-card border border-textMuted/10 p-6 shadow-lg shadow-black/5">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <img src={coverImage} alt={title} className="w-full sm:w-56 rounded-3xl border border-textMuted/10 shadow-xl object-cover" />
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.35em] text-primary font-bold mb-2">Watch Page</p>
                      <h1 className="text-3xl font-black text-textMain">{title}</h1>
                      {anime.title !== title && <p className="text-textMuted mt-1">{anime.title}</p>}
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <span className="text-sm bg-primary/10 text-primary px-3 py-2 rounded-full">{anime.type || 'TV'}</span>
                      <span className="text-sm bg-background border border-textMuted/10 px-3 py-2 rounded-full">{episodeCount ? `${episodeCount} Episodes` : 'Ongoing'}</span>
                      <span className="text-sm bg-background border border-textMuted/10 px-3 py-2 rounded-full">{seasonName}</span>
                      <span className="text-sm bg-background border border-textMuted/10 px-3 py-2 rounded-full">{anime.rating || 'Rating Unknown'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-card border border-textMuted/10 p-6 shadow-lg shadow-black/5">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Video className="w-5 h-5 text-primary" />
                    <div>
                      <h2 className="text-xl font-bold">Watch Now</h2>
                      <p className="text-xs text-textMuted">{selectedSeasonData.title} • Ep {selectedEpisode?.episode || '1'}</p>
                    </div>
                  </div>
                  {canAddWatchlist && (
                    <button
                      onClick={() => addToWatchlist(anime, 'Watching')}
                      className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 transition-all"
                    >
                      <Plus className="w-4 h-4" /> Add to Watchlist
                    </button>
                  )}
                </div>

                <div className="aspect-video w-full rounded-3xl overflow-hidden border border-textMuted/10 bg-black">
                  {episodePlayer}
                </div>

                {selectedEpisode ? (
                  <div className="mt-4 text-sm text-textMuted space-y-2">
                    <p className="font-semibold text-textMain">Episode {selectedEpisode?.episode}: {selectedEpisode?.title || 'Untitled'}</p>
                    <p>{selectedEpisode?.aired ? `Aired: ${new Date(selectedEpisode.aired).toLocaleDateString()}` : 'Aired date unavailable'}</p>
                    {selectedEpisode?.recap && <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs">Recap Episode</span>}
                    {selectedEpisode?.filler && <span className="inline-flex items-center gap-2 rounded-full bg-yellow-500/10 text-yellow-500 px-3 py-1 text-xs">Filler Episode</span>}
                    {!selectedVideoUrl && (
                      <p className="text-textMuted">No official episode URL is available; the player uses a sample preview for demonstration.</p>
                    )}
                    {selectedVideoUrl && !youtubeEmbed && !selectedVideoUrl.endsWith('.mp4') && (
                      <a
                        href={selectedVideoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-primary font-semibold hover:underline"
                      >
                        <ExternalLink className="w-4 h-4" /> Open episode source
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="text-textMuted mt-3">No episode data available yet. Check back later or explore other titles.</p>
                )}
              </div>
            </div>

            <aside className="space-y-6">
              <div className="rounded-3xl bg-card border border-textMuted/10 p-6 shadow-lg shadow-black/5">
                <h3 className="text-lg font-bold mb-3">About This Title</h3>
                <p className="text-textMuted leading-relaxed text-sm whitespace-pre-line">
                  {anime.synopsis || 'No synopsis available for this anime yet.'}
                </p>
              </div>

              <div className="rounded-3xl bg-card border border-textMuted/10 p-6 shadow-lg shadow-black/5">
                <h3 className="text-lg font-bold mb-3">Episode List</h3>
                <div className="mb-4 grid grid-cols-2 gap-3">
                  {seasons.map((season) => (
                    <button
                      key={season.seasonNumber}
                      onClick={() => setSelectedSeason(season.seasonNumber)}
                      className={`rounded-2xl px-4 py-3 text-left text-sm font-semibold transition-all ${
                        selectedSeasonData.seasonNumber === season.seasonNumber
                          ? 'bg-primary text-white shadow-lg shadow-primary/10'
                          : 'bg-background border border-textMuted/10 text-textMain hover:border-primary/30'
                      }`}
                    >
                      <div>{season.title}</div>
                      <div className="text-2xs text-textMuted mt-1">Ep {season.startEpisode} - {season.endEpisode}</div>
                    </button>
                  ))}
                </div>
                {selectedSeasonData.episodes.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-textMuted/20 bg-background p-5 text-textMuted text-sm">
                    No episodes have been loaded for {selectedSeasonData.title} yet.
                    {hasNextPage && (
                      <div className="mt-3">
                        <button
                          onClick={() => setEpisodePage((prev) => prev + 1)}
                          className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 transition-all"
                        >
                          Load More Episodes
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
                    {selectedSeasonData.episodes.map((episode) => (
                      <button
                        key={episode.mal_id || episode.episode}
                        onClick={() => setSelectedEpisode(episode)}
                        className={`w-full text-left rounded-2xl border px-4 py-3 transition-all ${
                          selectedEpisode?.episode === episode.episode ? 'border-primary bg-primary/10 text-textMain' : 'border-textMuted/10 bg-background hover:border-primary/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold">Ep {episode.episode}: {episode.title || 'Untitled'}</p>
                            <p className="text-xs text-textMuted mt-1">{episode.aired ? new Date(episode.aired).toLocaleDateString() : 'Aired date unavailable'}</p>
                          </div>
                          {episode.filler && <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-yellow-500">Filler</span>}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {hasNextPage && selectedSeasonData.episodes.length > 0 && (
                  <button
                    onClick={() => setEpisodePage((prev) => prev + 1)}
                    className="mt-4 w-full rounded-full bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary/90 transition-all"
                  >
                    Load More Episodes
                  </button>
                )}
              </div>

              <div className="rounded-3xl bg-card border border-textMuted/10 p-6 shadow-lg shadow-black/5">
                <h3 className="text-lg font-bold mb-3">Watch Actions</h3>
                <div className="flex flex-col gap-3">
                  <Link
                    to={`/anime/${id}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-textMuted/10 px-4 py-3 text-sm font-semibold text-textMain hover:bg-background transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back to Anime Details
                  </Link>
                  {watchlistItem ? (
                    <span className="block rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm font-semibold text-emerald-500">
                      Added to your watchlist
                    </span>
                  ) : (
                    <button
                      onClick={() => addToWatchlist(anime, 'Watching')}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary/90 transition-all"
                    >
                      <Plus className="w-4 h-4" /> Add and Watch
                    </button>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WatchAnime;
