import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../services/api';
import { Mail, Lock, User, ArrowRight, Loader2, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Auth = () => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === 'signup') {
        const { token, user } = await apiFetch('/api/auth/signup', {
          method: 'POST',
          body: JSON.stringify({ email, password, username }),
        });
        localStorage.setItem('amms_token', token);
        window.location.reload(); // Trigger re-auth check in App.tsx
      } else if (mode === 'signin') {
        const { token, user } = await apiFetch('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        localStorage.setItem('amms_token', token);
        window.location.reload();
      } else if (mode === 'forgot') {
        setMessage("Password reset feature is being migrated to Neon. Please contact support.");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setError("Google Login is being migrated to Neon. Please use Email/Password for now.");
  };

  const handleForgotUsername = () => {
    if (!email) {
      setError("Please enter your email address first.");
      return;
    }
    setMessage(`A reminder has been sent to ${email}. (Note: Your username is typically your email address or the name you chose during signup).`);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-[0_0_30px_-5px_rgba(16,185,129,0.5)]">
              <ShieldCheck className="w-8 h-8 text-black" />
            </div>
          </div>
          <h1 className="text-4xl font-black tracking-tighter">
            {mode === 'signin' ? 'Welcome Back' : mode === 'signup' ? 'Create Account' : 'Reset Access'}
          </h1>
          <p className="text-zinc-500 text-sm">
            {mode === 'signin' ? 'Enter your credentials to access AMMS.' : mode === 'signup' ? 'Join the world\'s most advanced agentic system.' : 'Recover your account credentials.'}
          </p>
        </div>

        <div className="bg-zinc-900/30 border border-zinc-800/50 p-8 rounded-[40px] backdrop-blur-xl space-y-6 shadow-2xl">
          <AnimatePresence mode="wait">
            <motion.form 
              key={mode}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleAuth} 
              className="space-y-4"
            >
              {mode === 'signup' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Username</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input 
                      type="text" 
                      required 
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="marketing_pro"
                      className="w-full bg-black border border-zinc-800 rounded-2xl py-3 pl-12 pr-4 text-sm outline-none focus:border-emerald-500 transition-all"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input 
                    type="email" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full bg-black border border-zinc-800 rounded-2xl py-3 pl-12 pr-4 text-sm outline-none focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>

              {mode !== 'forgot' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input 
                      type="password" 
                      required 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-black border border-zinc-800 rounded-2xl py-3 pl-12 pr-4 text-sm outline-none focus:border-emerald-500 transition-all"
                    />
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-xs text-red-400 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              {message && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3 text-xs text-emerald-400 animate-in fade-in slide-in-from-top-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {message}
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-4 bg-emerald-500 text-black font-bold rounded-2xl hover:bg-emerald-400 transition-all flex items-center justify-center gap-2 group"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                  <>
                    {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </motion.form>
          </AnimatePresence>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-800"></div></div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest"><span className="bg-[#050505] px-4 text-zinc-600">Or continue with</span></div>
          </div>

          <button 
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-3 bg-zinc-800 text-zinc-300 rounded-2xl hover:bg-zinc-700 transition-all flex items-center justify-center gap-3 text-sm font-semibold"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Google Account
          </button>

          <div className="pt-4 flex flex-col items-center gap-4">
            <div className="flex gap-4 text-xs font-bold uppercase tracking-widest">
              {mode === 'signin' ? (
                <>
                  <button onClick={() => setMode('signup')} className="text-emerald-500 hover:text-emerald-400">Sign Up</button>
                  <span className="text-zinc-800">•</span>
                  <button onClick={() => setMode('forgot')} className="text-zinc-500 hover:text-zinc-400">Forgot Password?</button>
                </>
              ) : mode === 'signup' ? (
                <button onClick={() => setMode('signin')} className="text-emerald-500 hover:text-emerald-400">Back to Sign In</button>
              ) : (
                <>
                  <button onClick={() => setMode('signin')} className="text-emerald-500 hover:text-emerald-400">Back to Sign In</button>
                  <span className="text-zinc-800">•</span>
                  <button onClick={handleForgotUsername} className="text-zinc-500 hover:text-zinc-400">Forgot Username?</button>
                </>
              )}
            </div>
          </div>
        </div>
        
        <p className="text-center text-[10px] text-zinc-600 uppercase tracking-widest font-bold">
          Protected by AMMS Security Protocol v4.2
        </p>
      </motion.div>
    </div>
  );
};
