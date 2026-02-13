import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmojiPatternSelector from './EmojiPatternSelector';
import { NODE_API_BASE_URL } from '../../config';
import axios from 'axios';
import { useAuth } from '../../auth/AuthContext';

function FarmerLogin() {
  const navigate = useNavigate();
  const { setUser, login } = useAuth();
  const [name, setName] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [pattern, setPattern] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isValid = useMemo(() => {
    if (!name.trim()) return false;
    if (!/^\d{4}$/.test(aadhaar)) return false;
    if (pattern.length !== 4) return false;
    return true;
  }, [name, aadhaar, pattern]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await login('farmer', {
        name,
        aadhaar_last4: aadhaar,
        emoji_pattern: pattern,
      });
      if (res.ok) {
        navigate('/farmer');
      } else {
        setError(res.error || 'Login failed. Please check your details.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50/50 flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-4xl bg-white shadow-2xl rounded-3xl border border-emerald-100/50 overflow-hidden">
        <div className="flex flex-col md:flex-row">
          <div className="lg:w-2/5 bg-emerald-600 p-10 text-white flex flex-col justify-center items-center text-center">
            <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mb-6 backdrop-blur-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C10 14.52 12 13 13 12" /><path d="M11 20H2" /><path d="m7 15 4 5" /></svg>
            </div>
            <h2 className="text-3xl font-bold mb-4">ಅಕ್ಷಯ ಕೃಷಿ</h2>
            <p className="text-emerald-50 text-lg font-medium opacity-90">Secure login for Karnataka's resilient farmers.</p>
            <div className="mt-12 space-y-4 text-emerald-100 text-sm">
              <p>✓ Personalized Crop Advisories</p>
              <p>✓ Early Weather Warnings</p>
              <p>✓ Smart Irrigation Tools</p>
            </div>
          </div>

          <div className="flex-1 p-8 sm:p-12">
            <div className="mb-8 text-center md:text-left">
              <h1 className="text-3xl font-extrabold text-gray-900 mb-2">Farmer Login</h1>
              <p className="text-gray-500 font-medium">Welcome back to your digital farm assistant</p>
            </div>

            {error && (
              <div className="mb-6 text-sm text-red-600 bg-red-50 border border-red-100 px-4 py-3 rounded-xl flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Your Registered Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter name as per registration"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all shadow-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">Aadhaar Last 4 Digits</label>
                    <input
                      type="text"
                      value={aadhaar}
                      maxLength={4}
                      onChange={(e) => setAadhaar(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                      placeholder="0 0 0 0"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm tracking-[0.5em] text-center font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all shadow-sm"
                      required
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <EmojiPatternSelector
                    title="Security Emoji Pattern"
                    pattern={pattern}
                    onChange={setPattern}
                    helper="Enter your unique 4-emoji sequence."
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4 mt-8 pt-6 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={!isValid || submitting}
                  className={`w-full py-4 rounded-2xl text-sm font-bold text-white shadow-xl transition-all
                    ${isValid && !submitting ? 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-200 active:scale-[0.98]' : 'bg-gray-300 cursor-not-allowed'}`}
                >
                  {submitting ? 'Authenticating...' : 'Enter Dashboard'}
                </button>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-2">
                  <button
                    type="button"
                    onClick={() => navigate('/farmer/signup')}
                    className="text-sm font-bold text-emerald-600 hover:text-emerald-700"
                  >
                    New here? Create account
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="text-sm font-bold text-gray-400 hover:text-gray-600"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FarmerLogin;
