import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { updateUserDoc, logActivity, updateProfile as updateProfileDoc } from '../../firebase/db';
import { updateProfile as firebaseUpdateProfile } from 'firebase/auth';
import { FiUser, FiMail, FiLock, FiCamera, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

export default function ProfileMgmt() {
  const { currentUser, userData, changePassword, changeEmail, refreshUserData } = useAuth();
  
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(currentUser?.photoURL || '/media/profile/profile.png');

  // Keep avatarPreview in sync when currentUser photo changes (e.g. after save + refresh)
  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(currentUser?.photoURL || '/media/profile/profile.png');
    }
  }, [currentUser?.photoURL]);
  
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });

  // Custom Local File Upload API helper
  const handleUpload = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        try {
          const fileExt = file.name.split('.').pop() || 'png';
          const filename = `${currentUser.uid}_profile_${Date.now()}.${fileExt}`;
          const response = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              filename: filename,
              category: 'profile',
              base64Data: reader.result
            })
          });
          const data = await response.json();
          if (data.success) {
            resolve(data.fileURL);
          } else {
            reject(new Error(data.error || 'Upload failed'));
          }
        } catch (e) {
          reject(e);
        }
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setNotification({ show: false, message: '', type: 'success' });

    try {
      let finalPhotoURL = currentUser?.photoURL;

      // 1. Check if avatar was changed and upload it
      if (avatarFile) {
        const oldPhotoURL = userData?.photoURL || currentUser?.photoURL;
        finalPhotoURL = await handleUpload(avatarFile);
        if (oldPhotoURL && oldPhotoURL.startsWith('/media/profile/') && !oldPhotoURL.endsWith('/profile.png')) {
          try {
            await fetch('/api/delete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ fileURL: oldPhotoURL })
            });
          } catch (delErr) {
            console.error("Failed to delete old avatar file:", delErr);
          }
        }
      }

      // 2. Update Firebase Authentication Profile
      await firebaseUpdateProfile(currentUser, {
        displayName: displayName,
        photoURL: finalPhotoURL
      });

      // 3. Update User Document in Firestore (/users/{uid})
      await updateUserDoc(currentUser.uid, {
        fullName: displayName,
        photoURL: finalPhotoURL
      });

      // 3b. Also update the profile document (/profile/{uid}) so portfolio page shows updated photo
      await updateProfileDoc(currentUser.uid, {
        photoURL: finalPhotoURL
      });

      // 4. Update Email in Firebase Auth if modified
      if (email !== currentUser.email) {
        await changeEmail(email);
        await updateUserDoc(currentUser.uid, { email: email });
      }

      // 5. Update Password in Firebase Auth if specified
      if (newPassword) {
        if (newPassword !== confirmPassword) {
          throw new Error("Passwords do not match");
        }
        await changePassword(newPassword);
        setNewPassword('');
        setConfirmPassword('');
      }

      await logActivity('Updated profile settings and avatars.', currentUser.uid);
      await refreshUserData();

      // Sync local UI state — clear the file input and update avatar preview
      setAvatarFile(null);
      if (avatarFile) setAvatarPreview(finalPhotoURL);

      setNotification({
        show: true,
        message: 'Profile configuration updated successfully!',
        type: 'success'
      });
    } catch (err) {
      console.error(err);
      setNotification({
        show: true,
        message: err.message || 'Error updating configurations. Check credential security.',
        type: 'error'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl text-left space-y-8">
      
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-100 dark:text-zinc-100 light:text-zinc-950 font-mono tracking-tight uppercase">Profile Management</h1>
        <p className="text-zinc-500 text-xs font-mono mt-1">Configure profile avatars, personal data and credentials access key.</p>
      </div>

      {/* Alert Banner */}
      {notification.show && (
        <div className={`p-4 rounded-xl border font-mono text-xs tracking-wider flex items-center gap-3 ${
          notification.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 glow-green-sm' :
          'bg-red-500/10 border-red-500/30 text-red-400'
        }`}>
          {notification.type === 'success' ? <FiCheckCircle size={18} /> : <FiAlertCircle size={18} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Profile Editor Panel */}
      <div className="glass p-6 md:p-8 rounded-2xl border border-zinc-800/50 light:border-zinc-200">
        
        <form onSubmit={handleUpdateProfile} className="space-y-6">
          
          {/* Avatar Upload Container */}
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-zinc-850 dark:border-zinc-850 light:border-zinc-200">
            <div className="w-24 h-24 rounded-full relative bg-zinc-900 border border-zinc-850 group overflow-hidden">
              <img 
                src={avatarPreview} 
                alt="Avatar Preview" 
                className="w-full h-full object-cover group-hover:opacity-75 transition-opacity" 
                onError={(e) => { e.target.src = '/media/profile/profile.png'; }}
              />
              <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer text-emerald-400 text-[10px] font-mono">
                <FiCamera size={18} className="mb-1" />
                <span>CHANGE</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleAvatarChange}
                />
              </label>
            </div>
            <div className="text-center sm:text-left space-y-1">
              <h3 className="font-bold text-zinc-200 light:text-zinc-900 text-sm">Account Display Avatar</h3>
              <p className="text-zinc-500 text-xs max-w-xs leading-normal">
                Supported formats: JPG, PNG. Image will overwrite `/media/profile/profile.png` directly.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Display Name Input */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Full Name</label>
              <div className="relative flex items-center">
                <FiUser className="absolute left-4 text-zinc-500 pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 focus:border-emerald-500/30 text-sm text-zinc-200 outline-none transition-all light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>
            </div>

            {/* Email Input */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Credentials Email</label>
              <div className="relative flex items-center">
                <FiMail className="absolute left-4 text-zinc-500 pointer-events-none" />
                <input
                  type="email"
                  required
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 focus:border-emerald-500/30 text-sm text-zinc-200 outline-none transition-all light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-zinc-850 dark:border-zinc-850 light:border-zinc-200">
            {/* New Password */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">New Password key</label>
              <div className="relative flex items-center">
                <FiLock className="absolute left-4 text-zinc-500 pointer-events-none" />
                <input
                  type="password"
                  placeholder="Leave blank to preserve current"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 focus:border-emerald-500/30 text-sm text-zinc-200 outline-none transition-all light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Confirm Password key</label>
              <div className="relative flex items-center">
                <FiLock className="absolute left-4 text-zinc-500 pointer-events-none" />
                <input
                  type="password"
                  placeholder="Repeat new password key"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-850 focus:border-emerald-500/30 text-sm text-zinc-200 outline-none transition-all light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
              </div>
            </div>
          </div>

          {/* Submit Trigger */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono text-xs tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer glow-green-sm"
          >
            {submitting ? (
              <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span>SAVE CONFIGURATIONS</span>
            )}
          </button>
        </form>

      </div>

    </div>
  );
}
