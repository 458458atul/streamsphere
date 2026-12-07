'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function WatchPage() {
  const params = useParams();
  const router = useRouter();
  
  // Nayi video ka URL set kiya hai
  const [playbackUrl, setPlaybackUrl] = useState('http://localhost:5001/uploads/videos/1796678263003-856441351.mp4?v=999');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [lastSavedTime, setLastSavedTime] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }
    setLoading(false);
  }, [router]);

  // Progress save karne ka function
  const handleTimeUpdate = async (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    const currentTime = Math.floor(video.currentTime);

    // Har 5 second me progress save karein
    if (currentTime > 0 && currentTime % 5 === 0 && currentTime !== lastSavedTime) {
      setLastSavedTime(currentTime);
      
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      try {
        await fetch('http://localhost:5001/api/history', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            contentId: params.id,
            progress: currentTime
          })
        });
        console.log(`Progress saved: ${currentTime}s`);
      } catch (err) {
        console.error('Failed to save progress');
      }
    }
  };

  if (loading) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading Video...</div>;

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <header className="p-4 bg-gray-900 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-red-600 cursor-pointer" onClick={() => router.push('/')}>STREAMSPHERE</h1>
        <button onClick={() => router.back()} className="text-gray-300 hover:text-white">← Back to Home</button>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        {error ? (
          <div className="bg-red-600 text-white p-4 rounded">{error}</div>
        ) : (
          <div className="w-full max-w-5xl aspect-video bg-gray-900 border border-gray-700 rounded-lg overflow-hidden">
             <video 
               src={playbackUrl} 
               controls 
               autoPlay 
               onTimeUpdate={handleTimeUpdate}
               className="w-full h-full object-contain"
             >
               Your browser does not support the video tag.
             </video>
          </div>
        )}
      </div>
    </div>
  );
}