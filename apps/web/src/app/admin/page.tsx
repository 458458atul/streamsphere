'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('MOVIE');
  const [releaseYear, setReleaseYear] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const token = localStorage.getItem('accessToken');
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      // 1. Content Create karein
      const contentRes = await fetch('http://localhost:5001/api/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description, type, releaseYear: parseInt(releaseYear) }),
      });

      const contentData = await contentRes.json();
      if (!contentRes.ok) throw new Error(contentData.error);

      const contentId = contentData.content.id;

      // 2. File Upload karein (agar file hai)
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('contentId', contentId);
        formData.append('type', 'VIDEO');

        const mediaRes = await fetch('http://localhost:5001/api/media/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });

        const mediaData = await mediaRes.json();
        if (!mediaRes.ok) throw new Error(mediaData.error);
      }

      setMessage('Video uploaded successfully!');
      setTitle('');
      setDescription('');
      setReleaseYear('');
      setFile(null);
    } catch (err: any) {
      setMessage(err.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-red-600">Admin Dashboard</h1>
        <button onClick={() => router.push('/')} className="bg-gray-700 px-4 py-2 rounded">Back to Home</button>
      </header>

      <div className="max-w-2xl mx-auto bg-gray-800 p-6 rounded-lg shadow-xl">
        <h2 className="text-xl font-semibold mb-4">Upload New Content</h2>
        
        {message && <div className="bg-green-600 p-2 rounded mb-4 text-sm">{message}</div>}

        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Title</label>
            <input type="text" required value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:border-red-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm mb-1">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:border-red-500 outline-none" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-1">Type</label>
              <select value={type} onChange={e => setType(e.target.value)} className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:border-red-500 outline-none">
                <option value="MOVIE">Movie</option>
                <option value="SERIES">Series</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Release Year</label>
              <input type="number" value={releaseYear} onChange={e => setReleaseYear(e.target.value)} className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:border-red-500 outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm mb-1">Video File (MP4)</label>
            <input type="file" accept="video/mp4" onChange={e => setFile(e.target.files?.[0] || null)} className="w-full p-2 text-sm text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-red-600 file:text-white hover:file:bg-red-700" />
          </div>
          
          <button type="submit" disabled={loading} className="w-full bg-red-600 hover:bg-red-700 font-bold py-2 rounded mt-4 transition disabled:opacity-50">
            {loading ? 'Uploading...' : 'Upload Content'}
          </button>
        </form>
      </div>
    </div>
  );
}