import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SignupProps {
  onSignupSuccess: (user: any) => void;
  onNavigateToLogin: () => void;
}

export default function Signup({ onSignupSuccess, onNavigateToLogin }: SignupProps) {
  const { signup } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form checks
  const isNameValid = name.trim().length > 0;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const isPasswordValid = password.length >= 8;
  const isConfirmValid = password === confirmPassword;

  const isFormValid = isNameValid && isEmailValid && isPasswordValid && isConfirmValid;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const data = await signup(name, email, password);
      onSignupSuccess(data.user);
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Email might exist.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full p-8 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-2xl space-y-6 relative overflow-hidden">
        {/* Glowing balls */}
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center space-y-2 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-400 p-[1px] mx-auto shadow-lg flex items-center justify-center">
            <div className="w-full h-full bg-[#090D16] rounded-[15px] flex items-center justify-center font-extrabold text-[#818CF8] text-lg">
              IQ
            </div>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">Create Your Account</h2>
          <p className="text-xs text-slate-400">Get started with secure Agent evaluation</p>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
          {/* Full Name */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-400">Full Name</label>
            <input
              type="text"
              placeholder="Alex Johnson"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isLoading}
              className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition-all"
            />
          </div>

          {/* Email */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-400">Email Address</label>
            <input
              type="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              className={`w-full px-4 py-3 rounded-2xl bg-slate-950 border text-xs focus:outline-none focus:ring-1 transition-all ${
                email && !isEmailValid 
                  ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/30' 
                  : 'border-slate-800 focus:border-indigo-500/60 focus:ring-indigo-500/30'
              }`}
            />
            {email && !isEmailValid && (
              <p className="text-[10px] text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Valid email format required
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-400">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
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
                <AlertCircle className="w-3 h-3" /> Password must be 8 or more characters
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-400">Confirm Password</label>
            <input
              type="password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
              className={`w-full px-4 py-3 rounded-2xl bg-slate-950 border text-xs focus:outline-none focus:ring-1 transition-all ${
                confirmPassword && !isConfirmValid 
                  ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/30' 
                  : 'border-slate-800 focus:border-indigo-500/60 focus:ring-indigo-500/30'
              }`}
            />
            {confirmPassword && !isConfirmValid && (
              <p className="text-[10px] text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Passwords do not match
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || !isFormValid}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-bold text-xs tracking-wide shadow-md shadow-indigo-900/30 hover:shadow-indigo-600/40 flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Sign Up</span>
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 relative z-10 pt-2">
          <span>Already have an account? </span>
          <button
            onClick={onNavigateToLogin}
            className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
