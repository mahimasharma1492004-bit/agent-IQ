import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Cpu, 
  Key, 
  Save, 
  Check, 
  RefreshCw, 
  AlertTriangle, 
  User, 
  Shield, 
  Lock, 
  LogOut, 
  Laptop, 
  Sun, 
  Moon, 
  Eye, 
  EyeOff,
  CloudLightning
} from 'lucide-react';
import { clearDemoData } from '../utils/storage';
import { useAuth } from '../context/AuthContext';

export default function Settings({ evalMode, setEvalMode, onResetDemoData }) {
  const { user, updateProfile, updateTheme, updatePassword, logoutAll, logout } = useAuth();
  
  // Edit Profile states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editAvatarUrl, setEditAvatarUrl] = useState(user?.avatar_url || '');
  const [profileSuccessMsg, setProfileSuccessMsg] = useState(false);
  const [profileErrorMsg, setProfileErrorMsg] = useState(null);

  // Change Password states
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState(null);

  // System Settings inputs
  const [apiKey, setApiKey] = useState('ag_live_89f7a213904e84b2c019d');
  const [savedAlert, setSavedAlert] = useState(false);

  if (!user) return null;

  // Split name to display first and last name
  const nameParts = user.name.trim().split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  const isGoogleAccount = !!user.google_id;
  const loginMethod = isGoogleAccount ? 'Google Auth' : 'Email & Password';
  const memberSince = user.created_at ? new Date(user.created_at).toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' }) : 'August 23, 2026';
  const lastLoginFormatted = user.last_login ? new Date(user.last_login).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : 'Just now';

  // Toggle Theme
  const handleThemeChange = async (pref) => {
    try {
      await updateTheme(pref);
    } catch (e) {
      console.warn('Failed to update theme on server', e);
    }
  };

  // Edit Profile Submission
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim()) return;

    setProfileErrorMsg(null);
    setProfileSuccessMsg(false);

    try {
      await updateProfile(editName, editAvatarUrl || null);
      setProfileSuccessMsg(true);
      setIsEditingProfile(false);
      setTimeout(() => setProfileSuccessMsg(false), 3000);
    } catch (err) {
      setProfileErrorMsg(err.message || 'Failed to update profile.');
    }
  };

  // Password Submission
  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    setPasswordError(null);
    setPasswordSuccess(false);

    try {
      await updatePassword(oldPassword, newPassword);
      setPasswordSuccess(true);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsChangingPassword(false);
      setTimeout(() => setPasswordSuccess(false), 3000);
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password.');
    }
  };

  // Logouts
  const handleLogoutAll = async () => {
    if (window.confirm('Are you sure you want to log out from all devices? All active sessions will be terminated.')) {
      try {
        await logoutAll();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all demo data and restore initial agents/evaluations?')) {
      clearDemoData();
      onResetDemoData();
    }
  };

  const handleSystemSettingsSave = (e) => {
    e.preventDefault();
    setSavedAlert(true);
    setTimeout(() => setSavedAlert(false), 2000);
  };

  return (
    <div className="max-w-4xl space-y-6 animate-in fade-in duration-300 font-sans pb-12 transition-colors duration-300">
      
      {/* Title Header */}
      <div>
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2 transition-colors duration-300">
          <SettingsIcon className="w-5 h-5 text-indigo-400" />
          Account & System Settings
        </h2>
        <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5 transition-colors duration-300">
          Manage your personal profile, credentials, visual themes, and local sandbox modes.
        </p>
      </div>

      {/* 1. Account Information Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#06122D] border border-[#E2E8F0] dark:border-[#132347] space-y-5 transition-all duration-300 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#132347] pb-3 transition-colors duration-300">
          <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2 transition-colors duration-300">
            <User className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
            Account Information
          </h3>
          {!isEditingProfile && (
            <button
              onClick={() => {
                setEditName(user.name);
                setEditAvatarUrl(user.avatar_url || '');
                setIsEditingProfile(true);
              }}
              className="px-3 py-1 rounded-xl bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-[#132347] hover:border-indigo-500 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white transition-all duration-300"
            >
              Edit Profile
            </button>
          )}
        </div>

        {profileSuccessMsg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 dark:text-emerald-400 text-xs flex items-center gap-2 font-semibold">
            <Check className="w-4 h-4" /> Profile updated successfully!
          </div>
        )}

        {profileErrorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" /> {profileErrorMsg}
          </div>
        )}

        {isEditingProfile ? (
          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#64748B]">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-[#132347] focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-200 transition-colors duration-300"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#64748B]">Profile Photo Image URL</label>
                <input
                  type="text"
                  placeholder="https://example.com/avatar.jpg"
                  value={editAvatarUrl}
                  onChange={(e) => setEditAvatarUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-[#132347] focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-200 transition-colors duration-300"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-[#132347] text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 text-xs font-semibold transition-colors duration-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors duration-300"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col sm:flex-row gap-6 items-center">
            {/* Profile Avatar */}
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 p-[2px] shadow-md flex items-center justify-center shrink-0 overflow-hidden">
              {user.avatar_url ? (
                <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover rounded-full" />
              ) : (
                <div className="w-full h-full bg-slate-100 dark:bg-slate-950 rounded-full flex items-center justify-center text-2xl font-bold text-slate-600 dark:text-indigo-300 transition-colors duration-300">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Profile Fields Display */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 text-xs">
              <div>
                <span className="text-[#64748B] font-semibold block uppercase tracking-wider text-[9px]">Full Name</span>
                <span className="text-[#0F172A] dark:text-[#F8FAFC] font-bold mt-0.5 block transition-colors duration-300">{user.name}</span>
              </div>
              <div>
                <span className="text-[#64748B] font-semibold block uppercase tracking-wider text-[9px]">Email Address</span>
                <span className="text-[#0F172A] dark:text-[#F8FAFC] font-bold mt-0.5 block transition-colors duration-300">{user.email}</span>
              </div>
              <div>
                <span className="text-[#64748B] font-semibold block uppercase tracking-wider text-[9px]">First Name</span>
                <span className="text-[#475569] dark:text-[#94A3B8] font-medium mt-0.5 block transition-colors duration-300">{firstName || '—'}</span>
              </div>
              <div>
                <span className="text-[#64748B] font-semibold block uppercase tracking-wider text-[9px]">Last Name</span>
                <span className="text-[#475569] dark:text-[#94A3B8] font-medium mt-0.5 block transition-colors duration-300">{lastName || '—'}</span>
              </div>
              <div>
                <span className="text-[#64748B] font-semibold block uppercase tracking-wider text-[9px]">Account Provider</span>
                <span className="text-[#475569] dark:text-[#94A3B8] font-medium mt-0.5 block transition-colors duration-300">{loginMethod}</span>
              </div>
              <div>
                <span className="text-[#64748B] font-semibold block uppercase tracking-wider text-[9px]">Joined Date</span>
                <span className="text-[#475569] dark:text-[#94A3B8] font-medium mt-0.5 block transition-colors duration-300">{memberSince}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Appearance Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#06122D] border border-[#E2E8F0] dark:border-[#132347] space-y-4 transition-all duration-300 shadow-sm">
        <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2 transition-colors duration-300">
          <Sun className="w-4 h-4 text-amber-500" />
          Appearance Settings
        </h3>
        <p className="text-xs text-[#475569] dark:text-[#94A3B8] transition-colors duration-300">
          Customize your experience by toggling between system-default sync modes or explicit theme styles.
        </p>

        {/* 3-Option Toggle */}
        <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-[#E2E8F0] dark:border-[#132347] max-w-sm transition-colors duration-300">
          <button
            type="button"
            onClick={() => handleThemeChange('system')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
              user.theme_preference === 'system' || !user.theme_preference
                ? 'bg-[#4F46E5] text-white font-bold shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>System</span>
          </button>
          <button
            type="button"
            onClick={() => handleThemeChange('light')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
              user.theme_preference === 'light'
                ? 'bg-[#4F46E5] text-white font-bold shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Light</span>
          </button>
          <button
            type="button"
            onClick={() => handleThemeChange('dark')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
              user.theme_preference === 'dark'
                ? 'bg-[#4F46E5] text-white font-bold shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Dark</span>
          </button>
        </div>
      </div>

      {/* 3. Security Section Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#06122D] border border-[#E2E8F0] dark:border-[#132347] space-y-4 transition-all duration-300 shadow-sm">
        <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2 transition-colors duration-300">
          <Shield className="w-4 h-4 text-emerald-500" />
          Security & Access Settings
        </h3>

        {passwordSuccess && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 dark:text-emerald-400 text-xs flex items-center gap-2 font-semibold">
            <Check className="w-4 h-4" /> Password changed successfully!
          </div>
        )}

        {passwordError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" /> {passwordError}
          </div>
        )}

        {isChangingPassword ? (
          <form onSubmit={handleSavePassword} className="space-y-4 text-xs max-w-md">
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#64748B]">Current Password</label>
                <input
                  type="password"
                  required
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-[#132347] focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-200 transition-colors duration-300"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#64748B]">New Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-[#132347] focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-200 transition-colors duration-300"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-[#64748B]">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-[#132347] focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-200 transition-colors duration-300"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsChangingPassword(false)}
                className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-[#132347] text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 text-xs font-semibold transition-colors duration-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors duration-300"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Update Password</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {isGoogleAccount ? (
              <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-[#132347] text-slate-500 dark:text-slate-400 text-xs font-semibold flex items-center gap-2 transition-colors duration-300">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                <span>Managed by Google</span>
              </div>
            ) : (
              <button
                onClick={() => setIsChangingPassword(true)}
                className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 border border-[#E2E8F0] dark:border-[#132347] hover:border-slate-300 dark:hover:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-all duration-300 flex items-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                <span>Change Password</span>
              </button>
            )}

            <button
              onClick={logout}
              className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-900 border border-[#E2E8F0] dark:border-[#132347] hover:border-slate-300 dark:hover:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-all duration-300 flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5 text-amber-500" />
              <span>Logout Current Device</span>
            </button>

            <button
              onClick={handleLogoutAll}
              className="px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-300 transition-all duration-300 flex items-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
              <span>Logout from All Devices</span>
            </button>
          </div>
        )}
      </div>

      {/* 4. Account Details Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#06122D] border border-[#E2E8F0] dark:border-[#132347] space-y-4 transition-all duration-300 shadow-sm">
        <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2 transition-colors duration-300">
          <CloudLightning className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          Technical Account Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-[#E2E8F0] dark:border-[#132347] flex flex-col gap-0.5 transition-colors duration-300">
            <span className="text-[#64748B] font-semibold uppercase tracking-wider text-[8px]">User Unique ID</span>
            <span className="text-slate-700 dark:text-slate-300 font-mono select-all truncate transition-colors duration-300">{user.id || '—'}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-[#E2E8F0] dark:border-[#132347] flex flex-col gap-0.5 transition-colors duration-300">
            <span className="text-[#64748B] font-semibold uppercase tracking-wider text-[8px]">Session Login Method</span>
            <span className="text-slate-700 dark:text-slate-300 font-semibold transition-colors duration-300">{loginMethod}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-[#E2E8F0] dark:border-[#132347] flex flex-col gap-0.5 transition-colors duration-300">
            <span className="text-[#64748B] font-semibold uppercase tracking-wider text-[8px]">Last Session Handshake</span>
            <span className="text-slate-700 dark:text-slate-300 font-semibold transition-colors duration-300">{lastLoginFormatted}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-[#E2E8F0] dark:border-[#132347] flex flex-col gap-0.5 transition-colors duration-300">
            <span className="text-[#64748B] font-semibold uppercase tracking-wider text-[8px]">Registration Time</span>
            <span className="text-slate-700 dark:text-slate-300 font-semibold transition-colors duration-300">{memberSince}</span>
          </div>
        </div>
      </div>

      {/* 5. Platform System Configurations */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#06122D] border border-[#E2E8F0] dark:border-[#132347] space-y-4 transition-all duration-300 shadow-sm">
        <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2 transition-colors duration-300">
          <SettingsIcon className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          Evaluation Platform Configurations
        </h3>

        <form onSubmit={handleSystemSettingsSave} className="space-y-4 text-xs">
          <div className="space-y-3">
            <label className="block text-[11px] font-semibold text-[#64748B]">Sandbox API Provider Key</label>
            <div className="flex gap-2">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-[#E2E8F0] dark:border-[#132347] text-indigo-600 dark:text-indigo-300 focus:outline-none focus:border-indigo-500 font-mono transition-colors duration-300"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold transition-all duration-200"
              >
                Save
              </button>
            </div>
            {savedAlert && (
              <span className="text-[10px] text-emerald-500 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> API configuration updated.
              </span>
            )}
          </div>
        </form>

        <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#132347] flex items-center justify-between text-xs transition-colors duration-300">
          <div className="space-y-0.5">
            <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-300">Prototype Demo Reset</span>
            <p className="text-[10px] text-[#475569] dark:text-[#94A3B8] leading-snug transition-colors duration-300">Reset leaderboard rankings, seed configurations, and test logs.</p>
          </div>
          <button
            onClick={handleReset}
            className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-500/20 hover:border-rose-500/30 font-semibold transition-colors duration-200"
          >
            Reset Database
          </button>
        </div>
      </div>
    </div>
  );
}
