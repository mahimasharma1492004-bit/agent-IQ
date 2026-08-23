import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginProps {
  onLoginSuccess: (user: any) => void;
  onNavigateToSignup: () => void;
  onNavigateToForgotPassword: () => void;
}

export default function Login({ onLoginSuccess, onNavigateToSignup, onNavigateToForgotPassword }: LoginProps) {
  const { login, googleLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Real-time validations
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isPasswordValid = password.length >= 8;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmailValid || !isPasswordValid) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const data = await login(email, password);
      onLoginSuccess(data.user);
    } catch (err: any) {
      setErrorMessage(err.message || 'Login failed. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setErrorMessage(null);

    // Simulate Google OAuth popup timeout
    await new Promise(r => setTimeout(r, 800));

    try {
      const simulatedGoogleUser = {
        name: 'Mahima Patel',
        email: 'mahima.patel@gmail.com',
        googleId: 'g_1234567890',
        avatarUrl: 'https://lh3.googleusercontent.com/a/ACg8ocLz3KjJp8f4y_uF7g'
      };
      const data = await googleLogin(
        simulatedGoogleUser.name, 
        simulatedGoogleUser.email, 
        simulatedGoogleUser.googleId,
        simulatedGoogleUser.avatarUrl
      );
      onLoginSuccess(data.user);
    } catch (err: any) {
      setErrorMessage(err.message || 'Google authentication failed.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full p-8 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-2xl space-y-6 relative overflow-hidden">
        {/* Decorative subtle background glowing balls */}
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Logo Header */}
        <div className="text-center space-y-2 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-400 p-[1px] mx-auto shadow-lg flex items-center justify-center">
            <div className="w-full h-full bg-[#090D16] rounded-[15px] flex items-center justify-center font-extrabold text-[#818CF8] text-lg">
              IQ
            </div>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">Welcome to AgentIQ AI</h2>
          <p className="text-xs text-slate-400">Test AI Before You Trust AI</p>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {/* Email input */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-400">Email Address</label>
            <input
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading || isGoogleLoading}
              className={`w-full px-4 py-3 rounded-2xl bg-slate-950 border text-xs focus:outline-none focus:ring-1 transition-all ${
                email && !isEmailValid 
                  ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/30' 
                  : 'border-slate-800 focus:border-indigo-500/60 focus:ring-indigo-500/30'
              }`}
            />
            {email && !isEmailValid && (
              <p className="text-[10px] text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Please enter a valid email format
              </p>
            )}
          </div>

          {/* Password input */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-400">Password</label>
              <button
                type="button"
                onClick={onNavigateToForgotPassword}
                className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading || isGoogleLoading}
                className={`w-full pl-4 pr-10 py-3 rounded-2xl bg-slate-950 border text-xs focus:outline-none focus:ring-1 transition-all ${
                  password && !isPasswordValid 
                    ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/30' 
                    : 'border-slate-800 focus:border-indigo-500/60 focus:ring-indigo-500/30'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {password && !isPasswordValid && (
              <p className="text-[10px] text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Password must be at least 8 characters
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || isGoogleLoading || !isEmailValid || !isPasswordValid}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs tracking-wide shadow-md shadow-indigo-900/30 hover:shadow-indigo-600/40 flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Sign In</span>
          </button>
        </form>

        <div className="relative flex py-2 items-center z-10 text-xs">
          <div className="flex-grow border-t border-slate-800" />
          <span className="flex-shrink mx-4 text-slate-500 font-semibold uppercase tracking-wider text-[9px]">Or continue with</span>
          <div className="flex-grow border-t border-slate-800" />
        </div>

        {/* Google Authentication Button */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading || isGoogleLoading}
          className="w-full py-3 rounded-2xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 font-semibold text-xs flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all relative z-10"
        >
          {isGoogleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
          )}
          <span>Continue with Google</span>
        </button>

        {/* Direct Navigation Footer */}
        <div className="text-center text-xs text-slate-400 relative z-10 pt-2">
          <span>Don't have an account? </span>
          <button
            onClick={onNavigateToSignup}
            className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Sign Up Free
          </button>
        </div>
      </div>
    </div>
  );
}
