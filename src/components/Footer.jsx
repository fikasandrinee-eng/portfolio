import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FiGithub, FiLinkedin, FiTwitter, FiInstagram, FiArrowUp } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { getUserDoc, getUserBySlug } from '../firebase/db';
import { useState, useEffect } from 'react';

export default function Footer() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentYear = new Date().getFullYear();
  const { userData, currentUser } = useAuth();
  const [ownerName, setOwnerName] = useState('PORTFOLIO');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const u = params.get('u');
    const pathParts = window.location.pathname.split('/');
    const pathSlug = pathParts[1] === 'portfolio' ? pathParts[2] : null;

    if (u) {
      getUserDoc(u).then(d => {
        if (d?.fullName || d?.name) setOwnerName(d.fullName || d.name);
      });
    } else if (pathSlug && pathSlug !== 'demo') {
      getUserBySlug(pathSlug).then(d => {
        if (d?.fullName || d?.name) setOwnerName(d.fullName || d.name);
      });
    } else {
      setOwnerName('PORTFOLIO');
    }
  }, [location.pathname, location.search]);

  const nameParts = ownerName.trim().split(/\s+/);
  const isDefaultBrand = ownerName === 'SYLIVIE' || ownerName === 'PORTFOLIO';
  const firstName = nameParts[0] || 'P';
  const initial = isDefaultBrand ? 'P' : (firstName[0]?.toUpperCase() || 'P');
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : nameParts[0];
  const displayLastName = isDefaultBrand ? 'PORTFOLIO' : lastName;

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (sectionId) => {
    // 1. If element exists on current page, scroll directly to it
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

  return (
    <footer className="w-full bg-zinc-950/80 border-t border-zinc-900/60 py-12 px-6 relative dark:bg-zinc-950/80 light:bg-zinc-100 light:border-zinc-200">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        
        {/* Left Side: Logo & Bio */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left gap-3">
          <div className="flex items-center gap-2">
            <span className="font-mono text-emerald-400 font-bold text-lg">&lt;{initial}/&gt;</span>
            <span className="font-sans font-extrabold text-lg tracking-wider text-white light:text-zinc-900 uppercase">
              {isDefaultBrand ? 'PORTFOLIO' : `${displayLastName} Portfolio`}
            </span>
          </div>
          <p className="text-zinc-500 text-sm max-w-sm">
            Premium, high-performance personal portfolio built with React, Three.js, and Tailwind CSS.
          </p>
        </div>

        {/* Center: Navigation Links */}
        <div className="flex flex-wrap justify-center gap-6 font-mono text-xs tracking-wider text-zinc-400 light:text-zinc-600">
          <button onClick={() => handleNavClick('home')} className="hover:text-emerald-400 cursor-pointer">HOME</button>
          <button onClick={() => handleNavClick('about')} className="hover:text-emerald-400 cursor-pointer">ABOUT</button>
          <button onClick={() => handleNavClick('skills')} className="hover:text-emerald-400 cursor-pointer">SKILLS</button>
          <button onClick={() => handleNavClick('experience')} className="hover:text-emerald-400 cursor-pointer">EXPERIENCE</button>
          <button onClick={() => handleNavClick('documents')} className="hover:text-emerald-400 cursor-pointer">DOCUMENTS</button>
        </div>

        {/* Right Side: Social Media Icons */}
        <div className="flex items-center gap-4">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-all duration-300 light:bg-white light:border-zinc-200 light:text-zinc-600">
            <FiGithub size={18} />
          </a>
          <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-all duration-300 light:bg-white light:border-zinc-200 light:text-zinc-600">
            <FiLinkedin size={18} />
          </a>
          <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-all duration-300 light:bg-white light:border-zinc-200 light:text-zinc-600">
            <FiTwitter size={18} />
          </a>
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/50 transition-all duration-300 light:bg-white light:border-zinc-200 light:text-zinc-600">
            <FiInstagram size={18} />
          </a>
        </div>
      </div>

      <div className="max-w-6xl mx-auto border-t border-zinc-900/40 light:border-zinc-200/60 mt-8 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <p className="text-zinc-600 dark:text-zinc-500 text-xs font-mono">
          &copy; {currentYear} {isDefaultBrand ? 'PORTFOLIO' : ownerName}. All rights reserved. Synced dynamically via calendar date.
        </p>
        
        {/* Back To Top Button */}
        <button 
          onClick={handleScrollToTop}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-850 hover:border-emerald-500/50 hover:text-emerald-400 text-zinc-400 text-xs font-mono transition-all duration-300 cursor-pointer light:bg-white light:border-zinc-200"
        >
          <span>BACK TO TOP</span>
          <FiArrowUp className="animate-bounce" />
        </button>
      </div>
    </footer>
  );
}
