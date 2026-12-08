'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [contents, setContents] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [trending, setTrending] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
      setLoading(false);
      return;
    }
    
    setIsLoggedIn(true);
    setUserRole(JSON.parse(userStr).role);

    // 1. Content Fetch
    fetch('http://localhost:5001/api/content', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && data.content) {
          setContents(data.content);
          
          // 2. Recommendations Fetch
          return fetch('http://localhost:5001/api/recommendations', {
            headers: { Authorization: `Bearer ${token}` }
          });
        }
        return null;
      })
      .then(res => res && res.ok ? res.json() : null)
      .then(data => {
        if (data && data.recommendations) {
          setRecommendations(data.recommendations);
        }
        
        // 3. Trending Fetch
        return fetch('http://localhost:5001/api/history/trending', {
          headers: { Authorization: `Bearer ${token}` }
        });
      })
      .then(res => res && res.ok ? res.json() : null)
      .then(data => {
        if (data && data.trending) {
          setTrending(data.trending);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Fetch error:", err);
        setLoading(false);
      });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    router.push('/login');
  };

  const filteredContents = contents.filter(item => 
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gray-900 text-white pb-20">
      {/* Navbar with Search */}
      <header className="fixed w-full top-0 z-50 flex justify-between items-center px-8 py-4 bg-gradient-to-b from-black/90 to-transparent">
        <div className="flex items-center space-x-6">
          <h1 className="text-3xl font-bold text-red-600 tracking-wider cursor-pointer" onClick={() => router.push('/')}>
            STREAMSPHERE
          </h1>
          
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search movies..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-black/50 border border-gray-600 text-white px-4 py-1.5 rounded-full text-sm focus:outline-none focus:border-red-600 w-64"
            />
          </div>
        </div>
        
        {isLoggedIn ? (
          <div className="flex items-center space-x-4">
            {userRole === 'ADMIN' && (
              <button onClick={() => router.push('/admin')} className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded text-sm font-semibold transition border border-gray-600">
                Admin Panel
              </button>
            )}
            
            <button onClick={() => router.push('/watchlist')} className="text-gray-300 hover:text-white font-semibold transition text-sm">
              My Watchlist
            </button>

            <button onClick={() => router.push('/profile')} className="text-gray-300 hover:text-white font-semibold transition text-sm">
              My History
            </button>
            <button onClick={handleLogout} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm font-semibold transition">
              Sign Out
            </button>
          </div>
        ) : (
          <div className="flex space-x-4">
            <a href="/register" className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded text-sm font-semibold transition">Register</a>
            <a href="/login" className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm font-semibold transition">Sign In</a>
          </div>
        )}
      </header>

      {/* Hero Section */}
      {!searchQuery && (
        <div className="relative h-[70vh] w-full bg-[url('https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg')] bg-cover bg-center">
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
          <div className="absolute bottom-20 left-8 z-10 max-w-xl">
            <h2 className="text-6xl font-bold mb-4 drop-shadow-lg">Inception</h2>
            <p className="text-gray-300 mb-6 text-lg drop-shadow-md">
              A thief who steals corporate secrets through the use of dream-sharing technology.
            </p>
            <button 
              onClick={() => contents.length > 0 ? router.push(`/watch/${contents[0].id}`) : null}
              className="bg-white text-black px-8 py-3 rounded text-lg font-bold hover:bg-gray-200 transition flex items-center"
            >
              <span className="mr-2">▶</span> Play Now
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area - Yahan Overlap Fix Kiya Gaya Hai */}
      <div className={`px-8 relative z-20 ${searchQuery ? 'pt-32' : 'mt-8'}`}>
        
        {loading ? (
          <p className="text-gray-400 mt-10">Loading content...</p>
        ) : !isLoggedIn ? (
          <div className="bg-gray-800 p-8 rounded-lg text-center mt-10">
            <p className="text-xl mb-4">Sign in to view the catalog.</p>
            <a href="/login" className="text-red-500 font-semibold hover:underline">Click here to Login</a>
          </div>
        ) : (
          <>
            {searchQuery ? (
              <div>
                <h3 className="text-2xl font-semibold mb-6">Search Results for "{searchQuery}"</h3>
                {filteredContents.length === 0 ? (
                  <p className="text-gray-400">No movies found.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {filteredContents.map((item) => <MovieCard key={item.id} item={item} router={router} />)}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-12">
                
                {/* Top 10 Trending Section */}
                {trending.length > 0 && (
                  <div>
                    <h3 className="text-2xl font-semibold mb-6 flex items-center">
                      <span className="text-red-600 mr-2">🔥</span> Top 10 in India Today
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {trending.map((item) => <MovieCard key={item.id} item={item} router={router} />)}
                    </div>
                  </div>
                )}

                {/* Recommendations Section */}
                {recommendations.length > 0 && (
                  <div>
                    <h3 className="text-2xl font-semibold mb-6 flex items-center">
                      <span className="text-red-600 mr-2">✨</span> Recommended for You
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {recommendations.map((item) => <MovieCard key={item.id} item={item} router={router} />)}
                    </div>
                  </div>
                )}

                {/* All Content Section */}
                <div>
                  <h3 className="text-2xl font-semibold mb-6">All Movies</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {contents.map((item) => <MovieCard key={item.id} item={item} router={router} />)}
                  </div>
                </div>

              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

// Movie Card Component
function MovieCard({ item, router }: { item: any, router: any }) {
  const addToWatchlist = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const token = localStorage.getItem('accessToken');
    
    try {
      const res = await fetch('http://localhost:5001/api/playlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ contentId: item.id })
      });
      if (res.ok) alert('Added to Watchlist!');
      else alert('Already in watchlist!');
    } catch (err) {
      alert('Error adding to watchlist');
    }
  };

  return (
    <div className="relative group cursor-pointer transition-transform duration-300 hover:scale-105">
      <div onClick={() => router.push(`/watch/${item.id}`)}>
        <div className="aspect-[2/3] bg-gray-800 rounded-md overflow-hidden border border-gray-700 shadow-xl">
          <img 
            src="https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg" 
            alt={item.title}
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
          />
        </div>
        <div className="mt-2">
          <h4 className="font-semibold text-sm truncate">{item.title}</h4>
          <p className="text-xs text-gray-400">{item.releaseYear}</p>
        </div>
      </div>
      
      <button 
        onClick={addToWatchlist}
        className="absolute top-2 right-2 bg-black/70 hover:bg-red-600 text-white w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
        title="Add to Watchlist"
      >
        +
      </button>
    </div>
  );
}