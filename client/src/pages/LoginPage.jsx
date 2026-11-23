import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GitFork, ArrowRight, Lock, Mail, AlertCircle, Sparkles } from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(identifier, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (email, pass) => {
    setIdentifier(email);
    setPassword(pass);
    setError('');
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF7F2]">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-cream-300 shadow-xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-forest-900 text-gold-400 flex items-center justify-center mx-auto shadow-md">
            <GitFork className="w-6 h-6 rotate-180" />
          </div>
          <h2 className="font-serif text-3xl font-extrabold text-forest-950">Welcome back</h2>
          <p className="text-sm text-forest-700">Continue building your family story</p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
              Email Address or Phone Number
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="eleanor@digitalfamily.com or +1234567890"
                className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 focus:border-transparent text-sm bg-cream-50/40 text-forest-950 placeholder:text-forest-400"
              />
              <Mail className="w-4 h-4 text-forest-400 absolute right-3.5 top-3.5" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-forest-700 hover:text-forest-900 transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 focus:border-transparent text-sm bg-cream-50/40 text-forest-950 placeholder:text-forest-400"
              />
              <Lock className="w-4 h-4 text-forest-400 absolute right-3.5 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Quick Login Presets */}
        <div className="pt-4 border-t border-cream-200">
          <div className="flex items-center gap-1.5 text-xs font-bold text-forest-800 mb-2.5">
            <Sparkles className="w-3.5 h-3.5 text-gold-500" />
            <span>One-Click Demo Accounts:</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              type="button"
              onClick={() => fillDemoAccount('eleanor@digitalfamily.com', 'password123')}
              className="p-2 rounded-lg bg-forest-50 hover:bg-forest-100 text-forest-900 font-semibold border border-forest-200 text-center transition-colors"
            >
              👩 Eleanor <br />
              <span className="text-[10px] text-forest-600 font-normal">Tree Owner</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('julian@digitalfamily.com', 'password123')}
              className="p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-semibold border border-emerald-200 text-center transition-colors"
            >
              👨 Julian <br />
              <span className="text-[10px] text-emerald-700 font-normal">Brother (Verified)</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('clara@digitalfamily.com', 'password123')}
              className="p-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold border border-amber-200 text-center transition-colors"
            >
              👩 Clara <br />
              <span className="text-[10px] text-amber-700 font-normal">Cousin (Pending)</span>
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-forest-700">
          Don't have an account yet?{' '}
          <Link to="/signup" className="font-bold text-forest-950 hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
};
