'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }

    // Backend se history fetch karein
    fetch('http://localhost:5001/api/history', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.history) setHistory(data.history);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      {/* Header with Back to Home button */}
      <header className="flex justify-between items-center mb-8">
        <h1 
          className="text-3xl font-bold text-red-600 cursor-pointer" 
          onClick={() => router.push('/')}
        >
          STREAMSPHERE
        </h1>
        <button 
          onClick={() => router.push('/')} 
          className="text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded transition"
        >
          ← Back to Home
        </button>
      </header>

      <h2 className="text-2xl font-semibold mb-6">My Watch History</h2>

      {loading ? (
        <p>Loading...</p>
      ) : history.length === 0 ? (
        <p className="text-gray-400">You haven't watched anything yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {history.map((item) => (
            <div key={item.id} className="bg-gray-800 p-4 rounded-lg shadow-lg">
              <h3 className="font-bold text-lg text-white">{item.content?.title || 'Unknown Movie'}</h3>
              <p className="text-sm text-gray-400">Progress: {item.progress} seconds</p>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-700 h-2 mt-3 rounded overflow-hidden">
                <div 
                  className="bg-red-600 h-2 rounded" 
                  style={{ width: `${Math.min((item.progress / 10) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}