import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

function ResearcherLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // More descriptive validation
  const validationError = useMemo(() => {
    if (!email.trim()) return 'Email is required';
    if (!email.includes('@')) return 'Please enter a valid email';
    if (!password) return 'Password is required';
    return null;
  }, [email, password]);

  const isValid = !validationError;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid || submitting) return;

    setSubmitting(true);
    setError('');

    try {
      const result = await login('researcher', { email, password });
      if (result.ok) {
        navigate('/researcher');
      } else {
        setError(result.error || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError('A connection error occurred. Please ensure the backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-md bg-white shadow-lg rounded-2xl border border-slate-200 p-8">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-100 rounded-xl mb-3 text-indigo-600">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3.3 3.3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3.3 3.3 0 0 1 3-3h7z" /></svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Researcher Login</h1>
          <p className="text-sm text-slate-500">Access your research dashboard</p>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
            <input
              type="email"
              placeholder="researcher@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              required
            />
          </div>

          {!isValid && (email || password) && (
            <p className="text-[11px] text-amber-600 font-medium text-center">{validationError}</p>
          )}

          <button
            type="submit"
            disabled={!isValid || submitting}
            className={`w-full mt-6 py-2.5 rounded-lg text-sm font-semibold text-white transition-all shadow-sm
              ${isValid && !submitting ? 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98]' : 'bg-slate-300 cursor-not-allowed'}`}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>

          <div className="flex items-center justify-center gap-4 text-xs mt-4 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate('/researcher/signup')}
              className="text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Create Account
            </button>
            <span className="text-slate-300">•</span>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-slate-500 hover:text-slate-700 font-medium"
            >
              Home
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ResearcherLogin;
