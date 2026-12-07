'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [contents, setContents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState(''); // <-- Role ke liye naya state
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
      setLoading(false);
      return;
    }
    
    setIsLoggedIn(true);
    setUserRole(JSON.parse(userStr).role); // User ka role set karein

    fetch('http://localhost:5001/api/content', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401) {
          localStorage.removeItem('accessToken');
          setIsLoggedIn(false);
          throw new Error('Unauthorized');
        }
        return res.json();
      })
      .then(data => {
        if (data.content) setContents(data.content);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    router.push('/login');
  };

  return (
    <main className="min-h-screen bg-gray-900 text-white">
      {/* Navbar */}
      <header className="fixed w-full top-0 z-50 flex justify-between items-center px-8 py-4 bg-gradient-to-b from-black/90 to-transparent">
        <h1 className="text-3xl font-bold text-red-600 tracking-wider cursor-pointer" onClick={() => router.push('/')}>
          STREAMSPHERE
        </h1>
        
        {isLoggedIn ? (
          <div className="flex items-center space-x-4">
            {/* Agar Admin hai toh ye button dikhega */}
            {userRole === 'ADMIN' && (
              <button 
                onClick={() => router.push('/admin')} 
                className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded text-sm font-semibold transition border border-gray-600"
              >
                Admin Panel
              </button>
            )}
            
            <button 
              onClick={() => router.push('/profile')} 
              className="text-gray-300 hover:text-white font-semibold transition text-sm"
            >
              My History
            </button>
            
            <button 
              onClick={handleLogout} 
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm font-semibold transition"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="flex space-x-4">
            <a href="/register" className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded text-sm font-semibold transition">
              Register
            </a>
            <a href="/login" className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded text-sm font-semibold transition">
              Sign In
            </a>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <div className="relative h-[60vh] w-full bg-[url('https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg')] bg-cover bg-center">
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent"></div>
        <div className="absolute bottom-10 left-8 z-10 max-w-xl">
          <h2 className="text-5xl font-bold mb-4 drop-shadow-lg">Inception</h2>
          <p className="text-gray-300 mb-6 text-lg drop-shadow-md">
            A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.
          </p>
          <button 
            onClick={() => contents.length > 0 ? router.push(`/watch/${contents[0].id}`) : null}
            className="bg-white text-black px-6 py-2 rounded font-bold hover:bg-gray-200 transition"
          >
            ▶ Play
          </button>
        </div>
      </div>

      {/* Content Grid */}
      <div className="px-8 py-10 relative z-20 -mt-20">
        <h3 className="text-2xl font-semibold mb-6">Trending Now</h3>
        
        {loading ? (
          <p className="text-gray-400">Loading content...</p>
        ) : !isLoggedIn ? (
          <div className="bg-gray-800 p-8 rounded-lg text-center">
            <p className="text-xl mb-4">Sign in to view the catalog.</p>
            <a href="/login" className="text-red-500 font-semibold hover:underline">Click here to Login</a>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {contents.map((item) => (
              <a 
                href={`/watch/${item.id}`} 
                key={item.id} 
                className="relative group cursor-pointer transition-transform duration-300 hover:scale-105"
              >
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
              </a>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}