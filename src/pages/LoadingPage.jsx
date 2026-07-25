import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase/config';
import { 
  getDocuments, 
  getProjects, 
  getGallery, 
  deleteUserPortfolioData
} from '../firebase/db';
import { FiCpu, FiAlertCircle, FiTrash2, FiLoader } from 'react-icons/fi';

export default function LoadingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { logout: authLogout, role } = useAuth();
  
  const action = searchParams.get('action');
  const [statusText, setStatusText] = useState('Initializing system pipeline...');
  const [errorText, setErrorText] = useState('');
  const [deleting, setDeleting] = useState(false);

  // Parse state passed from AdminSidebar for deletion (re-auth info etc.)
  const stateData = location.state || {};

  useEffect(() => {
    if (action === 'register') {
      setStatusText('PREPARING SECURE REGISTRATION GATEWAY...');
      const timer = setTimeout(() => {
        navigate('/login?register=true', { replace: true });
      }, 1500);
      return () => clearTimeout(timer);
    } 
    
    if (action === 'delete') {
      const executeDeletion = async () => {
        if (deleting) return;
        setDeleting(true);
        setStatusText('WIPING SYSTEM DATA & VAULT STORAGE...');

        try {
          const user = auth.currentUser;
          if (!user) {
            throw new Error("No authenticated session found to perform deletion.");
          }

          const targetUid = user.uid;
          const userRole = stateData.role || role || 'software_engineering';

          // 1. Fetch all user uploaded documents and projects/gallery to delete physical files
          setStatusText('PURGING PHYSICAL CREDENTIAL VAULT...');
          const docs = await getDocuments(targetUid);
          const projects = (userRole === 'software_engineering' || userRole === 'accounting_management') 
            ? await getProjects(targetUid, userRole) 
            : [];
          const gallery = (userRole === 'food_beverage') 
            ? await getGallery(targetUid) 
            : [];

          // Collect all local physical file URLs
          const fileUrls = [];
          docs.forEach(d => {
            if (d.fileURL) fileUrls.push(d.fileURL);
          });
          projects.forEach(p => {
            if (p.photoURL) fileUrls.push(p.photoURL);
          });
          gallery.forEach(g => {
            if (g.photoURL) fileUrls.push(g.photoURL);
          });
          if (user.photoURL && !user.photoURL.includes('default') && user.photoURL.startsWith('/media/')) {
            fileUrls.push(user.photoURL);
          }

          // Delete files physically from disk via Vite configureServer API
          const fileDeletePromises = fileUrls.map(async (url) => {
            try {
              await fetch('/api/delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fileURL: url })
              });
            } catch (e) {
              console.error("Failed to delete local physical file:", url, e);
            }
          });
          await Promise.all(fileDeletePromises);

          // 2. Purge Firestore databases collections
          setStatusText('REMOVING FIRESTORE ARCHIVAL RECORDS...');
          await deleteUserPortfolioData(targetUid);

          // 3. Delete user account from Firebase Auth
          setStatusText('TERMINATING FIREBASE AUTHENTICATION ACCOUNT...');
          await user.delete();

          setStatusText('ACCOUNT TERMINATED. REDIRECTING...');
          setTimeout(() => {
            navigate('/', { replace: true });
          }, 1500);

        } catch (err) {
          console.error("Account deletion failed:", err);
          setErrorText(err.message || "An unexpected error occurred during account deletion.");
          // Attempt logout fallback to prevent stuck logged-in state
          try {
            await authLogout();
          } catch (_) {}
        }
      };

      executeDeletion();
    }
  }, [action]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-zinc-950 px-4 relative">
      
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md glass p-8 rounded-2xl relative z-10 shadow-2xl border border-zinc-800/60 text-center animate-fade-in">
        {errorText ? (
          <div className="space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 mx-auto flex items-center justify-center text-red-400">
              <FiAlertCircle size={28} />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-wider text-zinc-150 uppercase">DELETION SYSTEM ERROR</h2>
              <p className="text-zinc-500 text-xs font-mono mt-2 leading-relaxed text-left">
                {errorText}
              </p>
            </div>
            <button
              onClick={() => navigate('/', { replace: true })}
              className="w-full py-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/20 transition-all font-mono text-xs cursor-pointer"
            >
              BACK TO MAIN GATEWAY
            </button>
          </div>
        ) : (
          <div className="space-y-6 py-8">
            <div className="w-20 h-20 rounded-2xl bg-zinc-900 border border-emerald-500/30 mx-auto flex items-center justify-center glow-green-sm relative p-3">
              <img 
                src="/media/logo/logo.png" 
                alt="Sylivie Logo" 
                className="w-full h-full object-contain animate-pulse" 
              />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-lg font-bold tracking-widest text-zinc-150 uppercase font-mono">
                {action === 'delete' ? 'SECURE ACCOUNT DELETION' : 'PREPARING ENVIRONMENT'}
              </h2>
              <div className="flex items-center justify-center gap-2 text-zinc-500 font-mono text-[10px] tracking-wider uppercase animate-pulse">
                <span>{statusText}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
