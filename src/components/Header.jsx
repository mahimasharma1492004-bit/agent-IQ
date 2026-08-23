import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Sparkles, X, ShieldCheck, LogOut, CheckCircle2, ChevronDown, User, Settings as SettingsIcon } from 'lucide-react';
import { logoutApi, fetchNotificationsApi, markNotificationReadApi, markAllNotificationsReadApi, searchAgentsApi } from '../utils/apiClient';
import { useAuth } from '../context/AuthContext';

export default function Header({ 
  onRunEvaluation, 
  evalMode, 
  setEvalMode, 
  onOpenComparison, 
  onLogout,
  onNavigateToAgentDetail,
  onNavigateToReports,
  onNavigateToSettings
}) {
  const { user, logout } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Notification states
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Search states
  const [searchVal, setSearchVal] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  
  const searchContainerRef = useRef(null);
  const isDemo = evalMode === 'demo';

  // Load notifications
  const loadNotifications = async () => {
    try {
      const data = await fetchNotificationsApi();
      setNotifications(data);
    } catch (e) {
      console.warn('Failed to fetch notifications', e);
    }
  };

  useEffect(() => {
    if (user) {
      loadNotifications();
      // Poll notifications every 8 seconds for real-time updates
      const interval = setInterval(loadNotifications, 8000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Autocomplete Search with 300ms Debounce
  useEffect(() => {
    if (!searchVal.trim()) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const data = await searchAgentsApi(searchVal);
        setSuggestions(data);
        setShowSuggestions(true);
      } catch (err) {
        console.warn('Search query failed', err);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchVal]);

  // Close suggestion dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation inside search suggestions
  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(prev => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(prev => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (focusedIndex >= 0 && focusedIndex < suggestions.length) {
        handleSelectAgent(suggestions[focusedIndex]);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setFocusedIndex(-1);
    }
  };

  const handleSelectAgent = (agent) => {
    onNavigateToAgentDetail(agent);
    setSearchVal('');
    setShowSuggestions(false);
    setFocusedIndex(-1);
  };

  // Notification CRUD
  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationReadApi(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
    } catch (e) {
      console.warn(e);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsReadApi();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    } catch (e) {
      console.warn(e);
    }
  };

  const handleLogout = () => {
    logout();
    if (onLogout) onLogout();
  };

  const firstName = user ? user.name.split(' ')[0] : '';

  return (
    <header className="h-16 bg-white/80 dark:bg-[#020817]/80 backdrop-blur-xl border-b border-[#E2E8F0] dark:border-[#132347] px-6 flex items-center justify-between sticky top-0 z-20 font-sans transition-colors duration-300">
      {/* Title & Subtitle */}
      <div className="flex items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-100 tracking-tight flex items-center gap-2">
            AgentIQ AI
            <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
              isDemo 
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' 
                : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isDemo ? 'bg-cyan-400 animate-pulse' : 'bg-indigo-400 animate-pulse'}`} />
              {isDemo ? '● Demo Mode' : '● AI Mode'}
            </span>
          </h2>
          <p className="text-xs text-slate-400 font-normal">
            AI Agent Evaluation & Reliability Engine
          </p>
        </div>

        {onOpenComparison && (
          <button
            onClick={onOpenComparison}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 text-xs font-semibold transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>Compare Agents</span>
          </button>
        )}
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-4">
        
        {/* Instant Search Bar */}
        <div ref={searchContainerRef} className="relative hidden md:block w-64 lg:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search agents..."
            className="w-full pl-9 pr-8 py-1.5 text-xs bg-slate-900/90 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/50 transition-all font-sans"
          />
          {searchVal && (
            <button 
              onClick={() => { setSearchVal(''); setSuggestions([]); }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Autocomplete dropdown list */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden z-50 animate-in fade-in duration-100">
              <p className="px-3.5 py-1.5 text-[9px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-800">Matching Agents</p>
              <div className="max-h-56 overflow-y-auto">
                {suggestions.map((agent, index) => (
                  <div
                    key={agent.id}
                    onClick={() => handleSelectAgent(agent)}
                    onMouseEnter={() => setFocusedIndex(index)}
                    className={`px-3.5 py-2.5 text-xs font-semibold cursor-pointer flex items-center justify-between transition-colors ${
                      index === focusedIndex ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800/40'
                    }`}
                  >
                    <span>{agent.name}</span>
                    <span className="text-[10px] font-mono opacity-80">{agent.reliabilityScore}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setUserDropdownOpen(false);
            }}
            className="relative p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors border border-transparent hover:border-slate-700/50"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 px-1 py-0.5 rounded-full bg-indigo-500 text-white text-[8px] font-bold leading-none min-w-[14px] text-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-4 z-50 animate-in fade-in duration-150 font-sans">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-indigo-400" /> Notifications
                </h4>
                {unreadCount > 0 && (
                  <button 
                    onClick={handleMarkAllAsRead} 
                    className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="mt-3 space-y-2 max-h-64 overflow-y-auto text-xs pr-1">
                {notifications.length === 0 ? (
                  <p className="text-center text-slate-500 py-6 text-xs">No notifications yet.</p>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id}
                      onClick={() => handleMarkAsRead(notif.id)}
                      className={`p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-0.5 ${
                        notif.is_read 
                          ? 'bg-slate-950/40 border-slate-900 text-slate-400' 
                          : 'bg-indigo-950/20 border-indigo-900/50 text-slate-200 hover:border-indigo-500/40'
                      }`}
                    >
                      <span className="font-semibold text-xs flex items-center justify-between">
                        {notif.title}
                        {!notif.is_read && <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />}
                      </span>
                      <p className="text-[10px] text-slate-400 leading-snug">{notif.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        {user && (
          <div className="relative">
            <button
              onClick={() => {
                setUserDropdownOpen(!userDropdownOpen);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 focus:outline-none hover:bg-slate-800/40 px-2 py-1 rounded-xl transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 p-[1.5px] shadow-sm flex items-center justify-center overflow-hidden">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover rounded-full" />
                ) : (
                  <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center text-xs font-bold text-indigo-300">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <span className="text-xs font-bold text-slate-200 hidden sm:inline">{firstName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {userDropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 animate-in fade-in duration-100 font-sans">
                <div className="px-3.5 py-2.5 border-b border-slate-800">
                  <p className="text-xs font-bold text-slate-200 truncate">{user.name}</p>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">{user.email}</p>
                </div>
                <div className="py-1">
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      if (onNavigateToSettings) onNavigateToSettings();
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs text-slate-300 hover:bg-slate-800 rounded-xl transition-all flex items-center gap-2.5"
                  >
                    <User className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Profile Settings</span>
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3.5 py-2 text-xs text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all flex items-center gap-2.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
