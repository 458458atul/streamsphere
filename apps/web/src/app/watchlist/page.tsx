'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function WatchlistPage() {
  const [items, setItems] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    fetch('http://localhost:5001/api/playlist', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.playlist && data.playlist.items) {
          setItems(data.playlist.items);
        }
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-red-600 cursor-pointer" onClick={() => router.push('/')}>STREAMSPHERE</h1>
        <button onClick={() => router.push('/')} className="bg-gray-800 px-4 py-2 rounded">← Back to Home</button>
      </header>
      <h2 className="text-2xl font-semibold mb-6">My Watchlist</h2>
      
      {items.length === 0 ? <p className="text-gray-400">Your watchlist is empty.</p> : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map(item => (
            <div key={item.id} onClick={() => router.push(`/watch/${item.content.id}`)} className="bg-gray-800 rounded-lg overflow-hidden cursor-pointer hover:scale-105 transition">
               <div className="h-48 bg-gray-700 flex items-center justify-center">No Image</div>
               <div className="p-3">
                 <h3 className="font-bold">{item.content.title}</h3>
               </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}