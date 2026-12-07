'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('VIEWER'); // Default Viewer
  const [error, setError] = useState('');
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      router.push('/login');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <form onSubmit={handleRegister} className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <h1 className="text-3xl font-bold text-red-600 mb-6 text-center">Create Account</h1>
        {error && <div className="bg-red-500 text-white p-3 rounded mb-4">{error}</div>}
        
        <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="w-full p-3 mb-3 rounded bg-gray-700 text-white border border-gray-600 focus:border-red-500 outline-none" />
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 mb-3 rounded bg-gray-700 text-white border border-gray-600 focus:border-red-500 outline-none" required />
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 mb-3 rounded bg-gray-700 text-white border border-gray-600 focus:border-red-500 outline-none" required />
        
        <select value={role} onChange={e => setRole(e.target.value)} className="w-full p-3 mb-6 rounded bg-gray-700 text-white border border-gray-600 focus:border-red-500 outline-none">
          <option value="VIEWER">Viewer (Watch Only)</option>
          <option value="ADMIN">Admin (Upload Content)</option>
        </select>

        <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded transition">Sign Up</button>
        <p className="text-center mt-4 text-gray-400 text-sm">Already have an account? <a href="/login" className="text-red-500 hover:underline">Login</a></p>
      </form>
    </div>
  );
}