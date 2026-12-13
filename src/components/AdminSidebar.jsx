import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth, googleProvider } from '../firebase/config';
import { reauthenticateWithCredential, EmailAuthProvider, signInWithPopup } from 'firebase/auth';

import { 
  FiPieChart, 
  FiUser, 
  FiFileText, 
  FiEdit, 
  FiActivity, 
  FiArrowLeft, 
  FiLogOut,
  FiTrash2,
  FiAlertTriangle,
  FiLock,
  FiX
} from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';

export default function AdminSidebar({ activeTab, setActiveTab }) {
  const { currentUser, userData, logout } = useAuth();
  const role = userData?.role || 'software_engineering';
  const navigate = useNavigate();

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fullName = userData?.fullName || userData?.name || currentUser?.displayName || 'Administrator';
  const nameParts = fullName.trim().split(/\s+/);
  const firstName = nameParts[0] || 'A';
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : nameParts[0];
  const initial = firstName[0].toUpperCase();

  const handleLogout = async () => {
    try {
      const lastViewed = localStorage.getItem('lastViewedPortfolio');
      const slug = userData?.slug;
      const uid = currentUser?.uid;
      await logout();
      
      if (lastViewed) {
        localStorage.removeItem('lastViewedPortfolio');
        if (lastViewed.startsWith('slug:')) {
          navigate(`/portfolio/${lastViewed.substring(5)}`);
          return;
        } else if (lastViewed.startsWith('uid:')) {
          navigate(`/?u=${lastViewed.substring(4)}`);
          return;
        }
      }

      if (slug) {
        navigate(`/portfolio/${slug}`);
      } else if (uid) {
        navigate(`/?u=${uid}`);
      } else {
        navigate('/');
      }
    } catch (e) {
      console.error("Failed to sign out: ", e);
    }
  };

  const openDeleteModal = () => {
    setDeleteConfirmText('');
    setDeletePassword('');
    setDeleteError('');
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setDeleteConfirmText('');
    setDeletePassword('');
    setDeleteError('');
    setDeleteLoading(false);
  };

  const handleConfirmDelete = async (e) => {
    e.preventDefault();
    setDeleteError('');

    if (deleteConfirmText !== 'DELETE') {
      setDeleteError("Please type 'DELETE' exactly to confirm deletion.");
      return;
    }

    setDeleteLoading(true);

    try {
      const providerData = auth.currentUser?.providerData || [];
      const isEmailProvider = providerData.some(p => p.providerId === 'password');
      const isGoogleProvider = providerData.some(p => p.providerId === 'google.com');

      if (isEmailProvider) {
        if (!deletePassword) {
          setDeleteError("Your current password is required for verification.");
          setDeleteLoading(false);
          return;
        }
        const credential = EmailAuthProvider.credential(currentUser.email, deletePassword);
        await reauthenticateWithCredential(auth.currentUser, credential);
      } else if (isGoogleProvider) {
        await signInWithPopup(auth, googleProvider);
      }

      // Re-authentication succeeded — proceed to account termination pipeline page
      closeDeleteModal();
      navigate('/loading?action=delete', { state: { role } });

    } catch (err) {
      console.error("Re-authentication error:", err);
      let msg = "Re-authentication failed. Please check your credentials and try again.";
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = "Incorrect password. Account deletion cancelled.";
      } else if (err.code === 'auth/popup-closed-by-user') {
        msg = "Google authentication window was closed.";
      }
      setDeleteError(msg);
      setDeleteLoading(false);
    }
  };

  const providerData = auth.currentUser?.providerData || [];
  const isEmailProvider = providerData.some(p => p.providerId === 'password');
  const isGoogleProvider = providerData.some(p => p.providerId === 'google.com');

  const navItems = [
    { id: 'overview', label: 'Dashboard Stats', icon: <FiPieChart size={18} /> },
    { id: 'profile', label: 'Profile Mgmt', icon: <FiUser size={18} /> },
    { id: 'content', label: 'Portfolio Content', icon: <FiEdit size={18} /> },
    { id: 'documents', label: 'Documents & CV', icon: <FiFileText size={18} /> },
    { id: 'logs', label: 'Activity Logs', icon: <FiActivity size={18} /> },
  ];

  return (
    <aside className="w-full lg:w-64 glass-panel border-r border-zinc-800/40 lg:min-h-screen p-6 flex flex-col justify-between dark:border-zinc-800/40 light:border-zinc-200">
      <div className="flex flex-col gap-8">
        
          <div 
            onClick={() => setActiveTab('content')}
            className="flex items-center gap-3 border-b border-zinc-850 dark:border-zinc-850 light:border-zinc-200 pb-6 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700/50 flex items-center justify-center p-1.5 glow-green-sm group-hover:border-emerald-500/50 transition-all">
              <img src="/media/logo/logo.png" alt="Portfolio Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm text-zinc-100 light:text-zinc-900 tracking-wider uppercase group-hover:text-emerald-400 transition-colors">{lastName || 'ADMIN'}</h2>
              <p className="text-zinc-500 text-[10px] font-mono">PORTFOLIO MGMT v1.0</p>
            </div>
          </div>

        {/* User Status Summary */}
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-zinc-950/40 border border-zinc-900/60 light:bg-zinc-100 light:border-zinc-200">
          <img 
            src={userData?.photoURL || currentUser?.photoURL || '/media/profile/profile.png'} 
            alt="Profile Avatar" 
            className="w-9 h-9 rounded-full border border-zinc-800/60 object-cover" 
            onError={(e) => { e.target.src = '/media/profile/profile.png'; }}
          />
          <div className="overflow-hidden">
            <h4 className="text-xs font-bold text-zinc-200 light:text-zinc-800 truncate">{userData?.name || currentUser?.displayName || 'Administrator'}</h4>
            <p className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest">
              {role === 'software_engineering' ? 'Software Eng' : role === 'accounting_management' ? 'Corporate Finance' : 'Gastronomy'}
            </p>
          </div>
        </div>

        {/* Nav Link Navigation */}
        <nav className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 pb-2 lg:pb-0">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-mono text-xs tracking-wider border cursor-pointer shrink-0 transition-all duration-200 ${
                activeTab === item.id 
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400 glow-green-sm' 
                  : 'bg-transparent border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Footer Navigation: Home, Logout & Delete Account */}
      <div className="flex flex-col gap-2 mt-8 border-t border-zinc-850 dark:border-zinc-850 light:border-zinc-200 pt-6">
        <Link
          to={`/?u=${currentUser?.uid}`}
          className="flex items-center gap-3 px-4 py-3 rounded-xl font-mono text-xs tracking-wider text-zinc-400 hover:text-emerald-400 hover:bg-zinc-900/40 transition-all"
        >
          <FiArrowLeft size={16} />
          <span>VIEW PORTFOLIO</span>
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl font-mono text-xs tracking-wider text-red-400 hover:text-red-350 hover:bg-red-500/5 transition-all cursor-pointer text-left"
        >
          <FiLogOut size={16} />
          <span>SIGN OUT</span>
        </button>
        <button
          onClick={openDeleteModal}
          className="flex items-center gap-3 px-4 py-3 rounded-xl font-mono text-xs tracking-wider text-red-600 hover:text-red-500 hover:bg-red-500/10 transition-all cursor-pointer text-left border border-red-950/20"
        >
          <FiTrash2 size={16} />
          <span>DELETE ACCOUNT</span>
        </button>
      </div>

      {/* Custom Delete Account Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md bg-zinc-950 border border-red-500/30 rounded-2xl p-6 md:p-8 shadow-2xl relative space-y-6 text-left light:bg-white light:border-red-300">
            
            {/* Close X button */}
            <button 
              onClick={closeDeleteModal}
              disabled={deleteLoading}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-200 transition-colors p-1 cursor-pointer"
            >
              <FiX size={18} />
            </button>

            {/* Warning Icon & Title */}
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 shrink-0">
                <FiAlertTriangle size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-zinc-100 dark:text-zinc-100 light:text-zinc-950 font-mono tracking-tight uppercase">
                  PERMANENT ACCOUNT DELETION
                </h3>
                <p className="text-zinc-400 text-xs leading-relaxed">
                  This action will permanently purge your portfolio account, user metadata, uploaded resumes, certificates, and project images.
                </p>
              </div>
            </div>

            {/* Error Message if any */}
            {deleteError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-mono text-xs">
                {deleteError}
              </div>
            )}

            <form onSubmit={handleConfirmDelete} className="space-y-4">
              
              {/* Type DELETE confirmation */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono tracking-wider text-zinc-400 uppercase">
                  Type <span className="text-red-400 font-bold">DELETE</span> to confirm:
                </label>
                <input
                  type="text"
                  required
                  placeholder="Type DELETE"
                  value={deleteConfirmText}
                  onChange={e => setDeleteConfirmText(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-red-500/50 text-xs font-mono text-zinc-200 outline-none transition-all light:bg-zinc-50 light:border-zinc-300 light:text-zinc-900"
                />
              </div>

              {/* Email user password re-auth */}
              {isEmailProvider && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono tracking-wider text-zinc-400 uppercase">
                    Enter your current password:
                  </label>
                  <div className="relative flex items-center">
                    <FiLock className="absolute left-4 text-zinc-500 pointer-events-none" size={14} />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={deletePassword}
                      onChange={e => setDeletePassword(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-red-500/50 text-xs text-zinc-200 outline-none transition-all light:bg-zinc-50 light:border-zinc-300 light:text-zinc-900"
                    />
                  </div>
                </div>
              )}

              {/* Google user prompt notice */}
              {isGoogleProvider && (
                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-850 flex items-center gap-3 text-xs text-zinc-300">
                  <FcGoogle size={18} />
                  <span>Google sign-in popup will request authorization.</span>
                </div>
              )}

              {/* Modal Buttons: Cancel and Continue/Delete */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={deleteLoading}
                  className="flex-1 py-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 font-mono text-xs tracking-wider transition-all cursor-pointer text-center light:bg-zinc-100 light:border-zinc-300 light:text-zinc-800"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={deleteLoading || deleteConfirmText !== 'DELETE'}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold font-mono text-xs tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  {deleteLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <span>DELETE ACCOUNT</span>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </aside>
  );
}
