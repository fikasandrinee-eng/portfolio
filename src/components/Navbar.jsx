import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FiSun, FiMoon, FiClock, FiGrid, FiCpu, FiCoffee, FiTrendingUp } from 'react-icons/fi';
import { getUserDoc, getUserBySlug } from '../firebase/db';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, userData } = useAuth();
  const role = userData?.role || 'software_engineering';
  const { theme, toggleTheme, careerMode, toggleCareerMode } = useTheme();
  const [time, setTime] = useState(new Date());

  // Real-time clock update
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    const hrs = String(date.getHours()).padStart(2, '0');
    const mins = String(date.getMinutes()).padStart(2, '0');
    const secs = String(date.getSeconds()).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const [ownerName, setOwnerName] = useState('PORTFOLIO');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const u = params.get('u');
    const pathParts = window.location.pathname.split('/');
    const pathSlug = pathParts[1] === 'portfolio' ? pathParts[2] : null;
    const isDemoParam = params.get('demo') === 'true';
    
    if (u) {
      const fetchOwner = async () => {
        if (u === 'demo-software-engineer') { setOwnerName('Alex Rivera'); return; }
        if (u === 'demo-food-beverage') { setOwnerName('Chef Pierre'); return; }
        if (u === 'demo-accounting-management') { setOwnerName('Sarah Jenkins'); return; }
        const d = await getUserDoc(u);
        if (d?.fullName || d?.name) {
          setOwnerName(d.fullName || d.name);
        }
      };
      fetchOwner();
    } else if (pathSlug) {
      if (pathSlug === 'alex-rivera') {
        setOwnerName('Alex Rivera');
      } else if (pathSlug === 'chef-pierre') {
        setOwnerName('Chef Pierre');
      } else if (pathSlug === 'sarah-jenkins') {
        setOwnerName('Sarah Jenkins');
      } else {
        const fetchOwner = async () => {
          const d = await getUserBySlug(pathSlug);
          if (d?.fullName || d?.name) {
            setOwnerName(d.fullName || d.name);
          }
        };
        fetchOwner();
      }
    } else if (isDemoParam) {
      const demoName = careerMode === 'software_engineering' ? 'Alex Rivera' : careerMode === 'accounting_management' ? 'Sarah Jenkins' : 'Chef Pierre';
      setOwnerName(demoName);
    } else {
      setOwnerName('PORTFOLIO');
    }
  }, [location.pathname, location.search, careerMode]);

  const isDefaultBrand = ownerName === 'SYLIVIE' || ownerName === 'PORTFOLIO';
  const nameParts = ownerName.trim().split(/\s+/);
  const firstName = nameParts[0] || 'S';
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : nameParts[0];
  const displayLastName = isDefaultBrand ? 'PORTFOLIO' : lastName;

  const handleNavClick = (sectionId) => {
    // 1. If the element exists on current page, scroll directly to it
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    // 2. If element does not exist on current page (e.g. Gateway landing page):
    const previewsEl = document.getElementById('previews');
    if (previewsEl && sectionId !== 'home') {
      previewsEl.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // 3. Otherwise, determine target route to navigate to
    const params = new URLSearchParams(window.location.search);
    const u = params.get('u');
    const pathParts = window.location.pathname.split('/');
    const pathSlug = pathParts[1] === 'portfolio' ? pathParts[2] : null;

    let targetPath = '/';
    if (u) {
      targetPath = `/?u=${u}#${sectionId}`;
    } else if (pathSlug) {
      targetPath = `/portfolio/${pathSlug}#${sectionId}`;
    } else {
      const lastViewed = localStorage.getItem('lastViewedPortfolio');
      if (lastViewed && lastViewed.startsWith('slug:')) {
        targetPath = `/portfolio/${lastViewed.replace('slug:', '')}#${sectionId}`;
      } else if (lastViewed && lastViewed.startsWith('uid:')) {
        targetPath = `/?u=${lastViewed.replace('uid:', '')}#${sectionId}`;
      } else {
        targetPath = `/portfolio/alex-rivera#${sectionId}`;
      }
    }

    navigate(targetPath);

    setTimeout(() => {
      const targetEl = document.getElementById(sectionId);
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  const hasPortfolioContext = !!new URLSearchParams(window.location.search).get('u') || window.location.pathname.includes('/portfolio/');

  return (
    <nav className="sticky top-0 z-50 w-full glass border-b border-zinc-850 px-6 py-4 flex items-center justify-between transition-all duration-300">
      {/* Professional Logo - clicks go to dashboard if logged in, else login page if viewing a portfolio */}
      <div 
        onClick={() => {
          if (!hasPortfolioContext) return; // Block logo click on gateway landing/loading page
          
          const params = new URLSearchParams(window.location.search);
          const u = params.get('u');
          const pathParts = window.location.pathname.split('/');
          const pathSlug = pathParts[1] === 'portfolio' ? pathParts[2] : null;
          
          if (currentUser) {
            navigate('/dashboard');
            return;
          }
          
          if (u) {
            navigate(`/login?u=${u}`);
          } else if (pathSlug) {
            navigate(`/login?slug=${pathSlug}`);
          }
        }}
        className={`flex items-center gap-2 select-none ${hasPortfolioContext ? 'cursor-pointer group' : 'cursor-default'}`}
      >
        <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700/50 flex items-center justify-center p-1.5 glow-green-sm group-hover:scale-105 group-hover:border-emerald-500/50 transition-all duration-300">
          <img src="/media/logo/logo.png" alt="Portfolio Logo" className="w-full h-full object-contain" />
        </div>
        <span className="font-sans font-extrabold text-xl tracking-wider bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent group-hover:from-emerald-400 group-hover:to-emerald-300 transition-all duration-300 light:from-zinc-900 light:to-zinc-600 uppercase">
          {displayLastName}
        </span>
      </div>

      {/* Navigation Links */}
      <div className="hidden md:flex items-center gap-8 font-mono text-sm tracking-widest text-zinc-400 dark:text-zinc-400 light:text-zinc-600">
        <button 
          onClick={() => handleNavClick('home')} 
          className="hover:text-emerald-400 transition-colors duration-200 cursor-pointer"
        >
          // home
        </button>
        <button 
          onClick={() => handleNavClick('about')} 
          className="hover:text-emerald-400 transition-colors duration-200 cursor-pointer"
        >
          // about
        </button>
        <button 
          onClick={() => handleNavClick('skills')} 
          className="hover:text-emerald-400 transition-colors duration-200 cursor-pointer"
        >
          // skills
        </button>
        <button 
          onClick={() => handleNavClick('experience')} 
          className="hover:text-emerald-400 transition-colors duration-200 cursor-pointer"
        >
          // experience
        </button>
        <button 
          onClick={() => handleNavClick('documents')} 
          className="hover:text-emerald-400 transition-colors duration-200 cursor-pointer"
        >
          // documents
        </button>
      </div>

      {/* Live Clock, Theme Toggle & Action Buttons */}
      <div className="flex items-center gap-3">
        {/* Career Mode Switcher - Only show for visitors (no currentUser) */}
        {!currentUser && (
          <button
            onClick={toggleCareerMode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800/50 hover:border-emerald-500/40 text-zinc-400 hover:text-emerald-400 font-mono text-xs tracking-wider transition-all duration-300 cursor-pointer select-none light:bg-white light:border-zinc-200"
            title={`Switch Career Mode (Active: ${
              careerMode === 'software_engineering' 
                ? 'Software Engineering' 
                : careerMode === 'accounting_management' 
                ? 'Accounting Management' 
                : 'Food & Beverage'
            })`}
          >
            {careerMode === 'software_engineering' && (
              <>
                <FiCpu size={14} className="text-emerald-400" />
                <span className="hidden sm:inline">SW ENG</span>
              </>
            )}
            {careerMode === 'food_beverage' && (
              <>
                <FiCoffee size={14} className="text-emerald-400" />
                <span className="hidden sm:inline">FOOD & BEV</span>
              </>
            )}
            {careerMode === 'accounting_management' && (
              <>
                <FiTrendingUp size={14} className="text-emerald-400" />
                <span className="hidden sm:inline">ACCT MGMT</span>
              </>
            )}
          </button>
        )}

        {/* Show Current Role Badge for logged-in users */}
        {currentUser && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-900 text-zinc-500 font-mono text-[10px] tracking-widest uppercase">
             {role === 'software_engineering' ? <FiCpu size={12} /> : role === 'accounting_management' ? <FiTrendingUp size={12} /> : <FiCoffee size={12} />}
             <span>{role === 'software_engineering' ? 'SW-ENG' : role === 'accounting_management' ? 'ACCT' : 'F&B'}</span>
          </div>
        )}

        {/* Real-time Clock Widget */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900/80 border border-zinc-800/40 text-emerald-400 font-mono text-xs font-semibold glow-green-sm tracking-wider select-none">
          <FiClock className="animate-pulse" />
          <span>{formatTime(time)}</span>
        </div>

        {/* Light/Dark Toggle */}
        <button 
          onClick={toggleTheme}
          className="p-2.5 rounded-xl bg-zinc-900 border border-zinc-800/50 hover:border-emerald-500/40 hover:text-emerald-400 text-zinc-400 transition-all duration-200 cursor-pointer"
          title={theme === 'dark' ? 'Activate Light Mode' : 'Activate Dark Mode'}
        >
          {theme === 'dark' ? <FiSun size={16} /> : <FiMoon size={16} />}
        </button>

        {/* Dashboard button removed — access portal only via direct URL /dashboard */}
      </div>
    </nav>
  );
}
