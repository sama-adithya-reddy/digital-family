import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  GitFork,
  ArrowRight,
  ShieldCheck,
  Check,
  Phone,
  Mail,
  Lock,
  User,
  AlertCircle,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

export const SignupPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form states
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Dev OTP info
  const [devOtpInfo, setDevOtpInfo] = useState(null);
  const [cooldown, setCooldown] = useState(0);

  // Cooldown countdown effect
  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  // Step 1: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !phone.trim()) {
      setError('Please provide both your full name and phone number.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.requestOtp(phone);
      if (res.success) {
        setDevOtpInfo(res.data);
        setCooldown(30);
        setStep(2);
      }
    } catch (err) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (!otpCode || otpCode.trim().length !== 6) {
      setError('Please enter the complete 6-digit OTP code.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.verifyOtp(phone, otpCode);
      if (res.success) {
        setStep(3);
      }
    } catch (err) {
      setError(err.message || 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setError('');
    setLoading(true);
    try {
      const res = await api.requestOtp(phone);
      if (res.success) {
        setDevOtpInfo(res.data);
        setCooldown(30);
      }
    } catch (err) {
      setError(err.message || 'Failed to resend OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Complete Registration
  const handleCompleteRegistration = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName,
        phone,
        email,
        password,
        confirmPassword,
      });
      setStep(4);
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#FAF7F2]">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-cream-300 shadow-xl">
        {/* Step Indicator Header */}
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-forest-900 text-gold-400 flex items-center justify-center mx-auto shadow-md">
            <GitFork className="w-6 h-6 rotate-180" />
          </div>
          <h2 className="font-serif text-3xl font-extrabold text-forest-950">
            {step === 4 ? 'Welcome to Digital Family' : 'Start your family tree'}
          </h2>
          <p className="text-sm text-forest-700">
            {step === 1 && 'Step 1 of 3: Personal details'}
            {step === 2 && 'Step 2 of 3: Phone number verification'}
            {step === 3 && 'Step 3 of 3: Security & credentials'}
            {step === 4 && 'Your generational journey begins today'}
          </p>

          {/* Stepper Dots */}
          {step < 4 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <div className={`w-8 h-1.5 rounded-full transition-all ${step >= 1 ? 'bg-forest-900' : 'bg-cream-300'}`} />
              <div className={`w-8 h-1.5 rounded-full transition-all ${step >= 2 ? 'bg-forest-900' : 'bg-cream-300'}`} />
              <div className={`w-8 h-1.5 rounded-full transition-all ${step >= 3 ? 'bg-forest-900' : 'bg-cream-300'}`} />
            </div>
          )}
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: Name & Phone */}
        {step === 1 && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Eleanor Vance"
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-sm bg-cream-50/40 text-forest-950"
                />
                <User className="w-4 h-4 text-forest-400 absolute right-3.5 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 234 567 8900"
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-sm bg-cream-50/40 text-forest-950"
                />
                <Phone className="w-4 h-4 text-forest-400 absolute right-3.5 top-3.5" />
              </div>
              <p className="text-[11px] text-forest-600 mt-1.5">
                We will send an OTP code for verification. Your number remains private.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Continue to Verification</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: OTP Verification */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {/* Development OTP Banner */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-amber-800">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Development Mode OTP Simulator:</span>
              </div>
              <p>
                In production, an SMS provider will send this code to your carrier. In development mode, your generated OTP is:{' '}
                <strong className="text-sm font-mono tracking-widest bg-amber-200 px-2 py-0.5 rounded text-amber-950">
                  {devOtpInfo?.devOtpCode || '123456'}
                </strong>
              </p>
              <button
                type="button"
                onClick={() => setOtpCode(devOtpInfo?.devOtpCode || '')}
                className="text-xs font-semibold text-amber-700 underline hover:text-amber-900"
              >
                Click to Auto-fill OTP Code
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Enter 6-Digit OTP Code
              </label>
              <input
                type="text"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                className="w-full px-4 py-3 text-center tracking-widest font-mono text-xl rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 bg-cream-50/40 text-forest-950"
              />
            </div>

            <div className="flex items-center justify-between text-xs text-forest-700 pt-1">
              <span>Didn't receive the code?</span>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={cooldown > 0 || loading}
                className="font-bold text-forest-900 hover:underline disabled:opacity-50 flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Verify & Proceed</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 3: Email & Password */}
        {step === 3 && (
          <form onSubmit={handleCompleteRegistration} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="eleanor@digitalfamily.com"
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-sm bg-cream-50/40 text-forest-950"
                />
                <Mail className="w-4 h-4 text-forest-400 absolute right-3.5 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-sm bg-cream-50/40 text-forest-950"
                />
                <Lock className="w-4 h-4 text-forest-400 absolute right-3.5 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-forest-800 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  className="w-full px-4 py-3 rounded-xl border border-cream-300 focus:outline-hidden focus:ring-2 focus:ring-forest-800 text-sm bg-cream-50/40 text-forest-950"
                />
                <Lock className="w-4 h-4 text-forest-400 absolute right-3.5 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Create Account</span>
                  <Check className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 4: Welcome & Transition */}
        {step === 4 && (
          <div className="text-center space-y-6 py-4 animate-in fade-in duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
              <Check className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-2xl font-bold text-forest-950">
                Welcome, {fullName}!
              </h3>
              <p className="text-sm text-forest-700 max-w-sm mx-auto">
                Your account is ready. Your family tree starts with you — let's add your first family members.
              </p>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full py-3.5 px-4 rounded-xl bg-forest-900 hover:bg-forest-800 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Go to My Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="text-center text-xs text-forest-700">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-forest-950 hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
