import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Lock, User, Mail, Phone, ArrowRight, RefreshCw, Shield, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Tab = 'login' | 'register';

export const Login: React.FC = () => {
  const [tab, setTab] = useState<Tab>('login');

  // Login fields
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register fields
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  // ─── Login ───────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername || !loginPassword) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      if (!response.ok) {
        const errBody = await response.json().catch(() => null);
        throw new Error(errBody?.message || 'Invalid username or password');
      }
      const data = await response.json();
      login(data.token, { id: data.id, username: data.username, email: data.email, role: data.role });
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ─── Register ────────────────────────────────────────────
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername || !regEmail || !regPassword || !regConfirmPassword) {
      setError('Please fill in all required fields');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: regUsername, email: regEmail, password: regPassword, phone: regPhone }),
      });
      if (!response.ok) {
        const errBody = await response.json().catch(() => null);
        throw new Error(errBody?.message || 'Registration failed. Please try again.');
      }
      const data = await response.json();
      login(data.token, { id: data.id, username: data.username, email: data.email, role: data.role });
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (t: Tab) => {
    setTab(t);
    setError('');
    setSuccess('');
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 relative overflow-hidden font-sans">
      {/* Animated Background Blobs */}
      <div className="absolute top-[-15%] left-[-10%] w-[55%] h-[55%] bg-blue-600/15 rounded-full blur-[160px] animate-pulse" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[55%] h-[55%] bg-indigo-500/15 rounded-full blur-[160px] animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-[40%] left-[50%] w-[30%] h-[30%] bg-violet-600/10 rounded-full blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md mx-4 relative z-10"
      >
        {/* Header / Branding */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-500/20 mb-4 overflow-hidden border border-slate-800">
            <img src="/logo.png" alt="THE RIDERS" className="w-full h-full object-contain p-2" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            THE RIDERS MENS WEAR
          </h1>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" /> Premium Men's Wear POS System
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl bg-slate-900/70 border border-slate-800 backdrop-blur-xl shadow-2xl overflow-hidden">
          {/* Tab Bar */}
          <div className="flex border-b border-slate-800">
            {(['login', 'register'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => switchTab(t)}
                className={`flex-1 py-4 text-sm font-semibold transition-all duration-200 relative ${
                  tab === t ? 'text-white' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {t === 'login' ? 'Sign In' : 'Create Account'}
                {tab === t && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="p-8">
            {/* Error / Success Banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm flex items-start gap-2.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-1.5 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
              {success && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginBottom: 20 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-sm flex items-start gap-2.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <span>{success}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {/* ── LOGIN FORM ── */}
              {tab === 'login' && (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleLogin}
                  className="space-y-5"
                >
                  {/* Username */}
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                      Username
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-500 pointer-events-none" />
                      <input
                        id="login-username"
                        type="text"
                        value={loginUsername}
                        onChange={(e) => setLoginUsername(e.target.value)}
                        placeholder="Enter your username"
                        autoComplete="username"
                        className="w-full pl-11 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-100 placeholder-slate-600 transition-all duration-200 text-sm"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-500 pointer-events-none" />
                      <input
                        id="login-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        className="w-full pl-11 pr-12 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-100 placeholder-slate-600 transition-all duration-200 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((v) => !v)}
                        className="absolute right-4 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                        tabIndex={-1}
                        aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      >
                        {showLoginPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Remember + Forgot */}
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <label className="flex items-center gap-2 cursor-pointer hover:text-slate-300 transition-colors">
                      <input type="checkbox" className="rounded bg-slate-800 border-slate-700 accent-blue-500" />
                      Remember me
                    </label>
                    <button type="button" className="hover:text-blue-400 transition-colors">
                      Forgot Password?
                    </button>
                  </div>

                  <button
                    id="login-submit"
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-semibold shadow-lg shadow-blue-500/25 active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 text-sm mt-1 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <><RefreshCw className="w-4 h-4 animate-spin" /> Signing in...</>
                    ) : (
                      <><ArrowRight className="w-4 h-4" /> Sign In to Terminal</>
                    )}
                  </button>

                  {/* Quick Access Presets */}
                  <div className="pt-4 border-t border-slate-800/80">
                    <p className="text-xs text-center text-slate-600 mb-3">Quick access credentials (demo):</p>
                    <div className="grid grid-cols-3 gap-2">
                      {['Admin', 'Manager', 'Cashier'].map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            setLoginUsername(role.toLowerCase());
                            setLoginPassword('password123');
                            setError('');
                          }}
                          className="py-2 rounded-lg bg-slate-800/40 border border-slate-800 text-[11px] font-semibold text-slate-400 hover:bg-slate-800 hover:text-slate-200 hover:border-slate-700 transition-all duration-200"
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.form>
              )}

              {/* ── REGISTER FORM ── */}
              {tab === 'register' && (
                <motion.form
                  key="register"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleRegister}
                  className="space-y-4"
                >
                  {/* Username */}
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                      Username <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-500 pointer-events-none" />
                      <input
                        id="reg-username"
                        type="text"
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder="Choose a username"
                        autoComplete="username"
                        className="w-full pl-11 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-100 placeholder-slate-600 transition-all duration-200 text-sm"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                      Email <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-500 pointer-events-none" />
                      <input
                        id="reg-email"
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="Enter your email"
                        autoComplete="email"
                        className="w-full pl-11 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-100 placeholder-slate-600 transition-all duration-200 text-sm"
                      />
                    </div>
                  </div>

                  {/* Phone (optional) */}
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                      Phone <span className="text-slate-600">(optional)</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-500 pointer-events-none" />
                      <input
                        id="reg-phone"
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="Enter your phone number"
                        autoComplete="tel"
                        className="w-full pl-11 pr-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-100 placeholder-slate-600 transition-all duration-200 text-sm"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                      Password <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-500 pointer-events-none" />
                      <input
                        id="reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Create a password (min 6 chars)"
                        autoComplete="new-password"
                        className="w-full pl-11 pr-12 py-3 bg-slate-950/60 border border-slate-800 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-100 placeholder-slate-600 transition-all duration-200 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((v) => !v)}
                        className="absolute right-4 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                        tabIndex={-1}
                        aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                      >
                        {showRegPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label className="text-xs font-semibold text-slate-400 block mb-2 uppercase tracking-wider">
                      Confirm Password <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-500 pointer-events-none" />
                      <input
                        id="reg-confirm-password"
                        type={showRegConfirm ? 'text' : 'password'}
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        autoComplete="new-password"
                        className={`w-full pl-11 pr-12 py-3 bg-slate-950/60 border rounded-xl focus:outline-none focus:ring-2 text-slate-100 placeholder-slate-600 transition-all duration-200 text-sm ${
                          regConfirmPassword && regPassword !== regConfirmPassword
                            ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                            : 'border-slate-800 focus:border-blue-500 focus:ring-blue-500/20'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegConfirm((v) => !v)}
                        className="absolute right-4 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                        tabIndex={-1}
                        aria-label={showRegConfirm ? 'Hide confirm password' : 'Show confirm password'}
                      >
                        {showRegConfirm ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                      </button>
                    </div>
                    {regConfirmPassword && regPassword !== regConfirmPassword && (
                      <p className="text-xs text-red-400 mt-1.5 ml-1">Passwords do not match</p>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 flex items-center gap-1.5 pt-1">
                    <Sparkles className="w-3 h-3 text-blue-500/60" />
                    New accounts are created with Cashier access. An admin can upgrade your role.
                  </p>

                  <button
                    id="register-submit"
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-semibold shadow-lg shadow-blue-500/25 active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <><RefreshCw className="w-4 h-4 animate-spin" /> Creating Account...</>
                    ) : (
                      <><Sparkles className="w-4 h-4" /> Create Account & Sign In</>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>

        <p className="text-center text-xs text-slate-700 mt-5">
          © 2026 THE RIDERS MENS WEAR · Secure POS Terminal
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
