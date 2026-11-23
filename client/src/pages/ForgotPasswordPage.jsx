import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { GitFork, ArrowRight, Lock, Phone, Sparkles, Check, AlertCircle } from 'lucide-react';

export const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [stage, setStage] = useState(1); // 1 = request, 2 = verify & reset, 3 = success
  const [identifier, setIdentifier] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devInfo, setDevInfo] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.forgotPassword(identifier);
      if (res.success) {
        setDevInfo(res);
        setPhone(identifier);
        setStage(2);
      }
    } catch (err) {
      setError(err.message || 'Failed to process password reset.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.resetPassword({
        phone: phone.trim(),
        code: code.trim(),
        newPassword,
      });
      if (res.success) {
        setStage(3);
      }
    } catch (err) {
      setError(err.message || 'Password reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF7F2]">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-cream-300 shadow-xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-forest-900 text-gold-400 flex items-center justify-center mx-auto shadow-md">
            <GitFork className="w-6 h-6 rotate-180" />
          </div>
          <h2 className="font-serif text-3xl font-extrabold text-forest-950">
            {stage === 3 ? 'Password Updated' : 'Reset your password'}
          </h2>
          <p className="text-sm text-forest-700">
            {stage === 1 && 'Enter your phone number or email to receive reset instructions'}
            {stage === 2 && 'Enter the reset code and choose a new password'}
            {stage === 3 && 'Your account security has been restored'}
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {stage === 1 && (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Phone Number or Email
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="+1234567890 or eleanor@digitalfamily.com"
                className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-sm bg-cream-50/40 text-forest-950"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              {loading ? 'Sending...' : 'Send Reset Code'}
            </button>
          </form>
        )}

        {stage === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            {devInfo?.devCode && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-amber-800">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Development Reset Code:</span>
                </div>
                <p>
                  Use test code: <strong className="font-mono text-sm bg-amber-200 px-2 py-0.5 rounded">{devInfo.devCode}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => setCode(devInfo.devCode)}
                  className="text-xs font-semibold text-amber-700 underline"
                >
                  Click to fill code
                </button>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Phone Number
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-sm bg-cream-50/40 text-forest-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Reset Code
              </label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="6-digit code"
                className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-sm bg-cream-50/40 text-forest-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-sm bg-cream-50/40 text-forest-950"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}

        {stage === 3 && (
          <div className="text-center space-y-5 py-4">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <Check className="w-7 h-7" />
            </div>
            <p className="text-sm text-forest-800">
              Your password has been securely reset. You can now log in with your new password.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="w-full py-3.5 px-4 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Go to Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="text-center text-xs text-forest-700">
          Remember your credentials?{' '}
          <Link to="/login" className="font-bold text-forest-950 hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
