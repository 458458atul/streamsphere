'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, { {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');

      localStorage.setItem('accessToken', data.accessToken);
      localStorage.setItem('user', JSON.stringify(data.user));

      router.push('/');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[url('https://assets.nflxext.com/ffe/siteui/vlv3/f85718e6-9d70-4a2a-916d-993808a63055/web/IN-en-20240812-TRIFECTA-perspective_6e1c1a64-5813-40e6-9183-57780433f8d4_large.jpg')] bg-cover bg-center">
      
      {/* Background Overlay */}
      <div className="absolute inset-0 bg-black/60"></div>
      
      {/* Login Form Container */}
      <div className="relative z-10 w-full max-w-md p-8 bg-black/80 rounded-lg shadow-2xl">
        
        <h1 className="text-3xl font-bold text-red-600 mb-8">Sign In</h1>
        
        {error && <div className="bg-orange-500 text-white p-3 rounded mb-4 text-sm">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 rounded bg-gray-700/50 text-white border border-gray-600 focus:border-white outline-none"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 rounded bg-gray-700/50 text-white border border-gray-600 focus:border-white outline-none"
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded transition mt-4"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        
        {/* Register Ka Link Add Kiya Hai */}
        <p className="text-center mt-6 text-gray-400 text-sm">
          New to StreamSphere?{' '}
          <a href="/register" className="text-red-500 hover:underline font-semibold">
            Sign up now
          </a>
        </p>

      </div>
    </div>
  );
}