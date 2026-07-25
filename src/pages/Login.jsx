import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase/config';
import { FiMail, FiLock, FiAlertCircle, FiArrowLeft, FiCheck, FiCode, FiCoffee, FiTrendingUp, FiLoader } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { getUserDoc, getUserBySlug } from '../firebase/db';

export default function Login() {
  const { loginWithEmail, registerWithEmail, loginWithGoogle, forgotPassword, currentUser, userData, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Parse query params once on mount
  const params = new URLSearchParams(location.search);
  const fromRegister = params.get('register') === 'true'; // came from "Create Account" button
  const returnU = params.get('u');   // portfolio owner uid to go back to
  const returnSlug = params.get('slug'); // portfolio slug to go back to

  // Auth states
  const [isSignUp, setIsSignUp] = useState(fromRegister);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStatusText, setLoadingStatusText] = useState('AUTHENTICATING...');

  // Step control: 'auth' | 'selection' | 'google-role'
  const [step, setStep] = useState(fromRegister ? 'selection' : 'auth');
  const [selectedRole, setSelectedRole] = useState(null);
  const [fullName, setFullName] = useState('');

  // Google pending user (needs role selection before creating doc)
  const [pendingGoogleUser, setPendingGoogleUser] = useState(null);

  // Forgot Password modal states
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotError, setForgotError] = useState('');

  const [ownerName, setOwnerName] = useState('Portfolio');

  // Track whether we've already cleared the previous session on mount
  const hasClearedInitialSessionRef = useRef(false);
  // Track if we are currently signing out to block premature redirect
  const [isSigningOut, setIsSigningOut] = useState(false);

  // Ensure any previous session is cleared on login/register page load so Google popup prompts account picker
  useEffect(() => {
    if (auth.currentUser && !hasClearedInitialSessionRef.current) {
      hasClearedInitialSessionRef.current = true;
      setIsSigningOut(true);
      auth.signOut()
        .catch(err => console.error("Sign out error on login mount:", err))
        .finally(() => setIsSigningOut(false));
    }
  }, []);

  // Load portfolio owner name for the header display
  useEffect(() => {
    if (returnU) {
      getUserDoc(returnU).then(d => {
        if (d?.fullName || d?.name) setOwnerName(d.fullName || d.name);
      }).catch(() => {});
    } else if (returnSlug) {
      getUserBySlug(returnSlug).then(d => {
        if (d?.fullName || d?.name) setOwnerName(d.fullName || d.name);
      }).catch(() => {});
    }
  }, [returnU, returnSlug]);

  const nameParts = ownerName.trim().split(/\s+/);
  const firstName = nameParts[0] || 'S';
  const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : nameParts[0];
  const initial = firstName[0]?.toUpperCase() || 'P';

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setAuthError('');
  };

  // Build the "back" URL for the arrow button
  const backUrl = returnSlug
    ? `/portfolio/${returnSlug}`
    : returnU
    ? `/?u=${returnU}`
    : '/';

  // ── Redirect when AuthContext has fully resolved userData ──────────────────
  // Guard: do NOT redirect while we are still in the process of signing out the previous session
  useEffect(() => {
    if (authLoading) return;
    if (isSigningOut) return;  // Wait until previous session is fully cleared
    if (currentUser && userData?.role) {
      navigate('/dashboard', { replace: true });
    }
  }, [currentUser, userData, authLoading, isSigningOut, navigate]);

  // ── Email / Password submit ─────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    setLoadingStatusText(isSignUp ? 'CREATING PORTFOLIO VAULT...' : 'VERIFYING CREDENTIALS...');

    try {
      if (isSignUp) {
        if (!selectedRole) {
          setStep('selection');
          setLoading(false);
          return;
        }
        await registerWithEmail(email, password, fullName, selectedRole);
        setLoadingStatusText('ACCOUNT CREATED. INITIALIZING PORTFOLIO...');
      } else {
        await loginWithEmail(email, password);
        setLoadingStatusText('AUTHENTICATED. OPENING DASHBOARD...');
      }
    } catch (err) {
      console.error(err);
      let msg = 'Authentication failed. Please verify your details.';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid email or password. Please try again.';
      } else if (err.code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists. Try signing in.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password must be at least 6 characters.';
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'Too many attempts. Please wait a moment and try again.';
      }
      setAuthError(msg);
      setLoading(false);
    }
  };

  // ── Google Sign-In / Registration ─────────────────────────────────────────
  const handleGoogleSignIn = async () => {
    setAuthError('');
    setLoading(true);
    setLoadingStatusText('AUTHENTICATING WITH GOOGLE...');

    try {
      // Use selectedRole if user selected a role on registration step
      const roleToApply = selectedRole || null;
      const result = await loginWithGoogle(roleToApply);

      if (!result) {
        setLoading(false);
        return;
      }

      // Check if user document with role now exists (with 5s safety timeout)
      const existingDoc = await Promise.race([
        getUserDoc(result.uid),
        new Promise(resolve => setTimeout(() => resolve(null), 5000))
      ]);
      
      if (existingDoc?.role) {
        setLoadingStatusText('REGISTRATION COMPLETE. OPENING DASHBOARD...');
        return;
      }

      // New Google user without role — show role selection
      setPendingGoogleUser(result);
      setStep('google-role');
      setLoading(false);
    } catch (err) {
      console.error(err);
      if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
        setAuthError('Google Sign-In failed. Please try again.');
      }
      setLoading(false);
    }
  };

  // ── Complete Google registration after role selected ────────────────────────
  const handleCompleteGoogleRegistration = async (role) => {
    if (!pendingGoogleUser || !role) return;
    setLoading(true);
    setLoadingStatusText('BUILDING USER VAULT & SEEDING PROFILE...');
    try {
      await loginWithGoogle(role);
      setLoadingStatusText('REGISTRATION SUCCESSFUL. REDIRECTING...');
    } catch (err) {
      console.error(err);
      setAuthError('Failed to complete registration. Please try again.');
      setLoading(false);
    }
  };

  const handleSendResetEmail = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotSent(false);
    try {
      await forgotPassword(forgotEmail);
      setForgotSent(true);
    } catch (err) {
      console.error(err);
      setForgotError('Failed to send reset email. Ensure the address is correct.');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-zinc-950 px-4 relative dark:bg-zinc-950 light:bg-zinc-50">
      
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Main Login Card */}
      <div className="w-full max-w-md glass p-8 rounded-2xl relative z-10 shadow-2xl border border-zinc-800/60 transition-all duration-300 light:border-zinc-200">
        
        {/* Back Arrow — always visible */}
        <button
          onClick={() => navigate(backUrl)}
          className="absolute top-4 left-4 p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/20 transition-all cursor-pointer light:bg-white light:border-zinc-200"
          title="Back to Portfolio"
        >
          <FiArrowLeft size={16} />
        </button>

        {/* Loading Overlay inside Card */}
        {loading ? (
          <div className="py-16 space-y-6 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mx-auto flex items-center justify-center text-emerald-400 glow-green-sm relative">
              <FiLoader size={28} className="animate-spin" />
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-bold tracking-widest text-zinc-100 uppercase font-mono">
                PLEASE WAIT
              </h3>
              <p className="text-zinc-500 font-mono text-xs tracking-wider uppercase animate-pulse">
                {loadingStatusText}
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="text-center mt-6 mb-8">
              <div
                onClick={() => navigate(backUrl)}
                className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 mx-auto flex items-center justify-center p-2 glow-green-sm mb-4 cursor-pointer hover:border-emerald-500/50 transition-all light:bg-white light:border-zinc-200"
              >
                <img src="/media/logo/logo.png" alt="Sylivie Logo" className="w-full h-full object-contain" />
              </div>
              <h2 className="text-xl font-bold tracking-wider text-zinc-100 light:text-zinc-900 uppercase">
                {step === 'selection' || step === 'google-role'
                  ? 'Select Profession'
                  : isSignUp
                  ? 'REGISTER ACCOUNT'
                  : (lastName.toUpperCase() + ' LOGIN')}
              </h2>
              <p className="text-zinc-500 text-xs font-mono mt-1">
                {step === 'selection' || step === 'google-role'
                  ? 'Choose your industry to customize the experience'
                  : isSignUp
                  ? 'Create your portfolio account'
                  : `Authenticate to access ${lastName}'s control panel`}
              </p>
            </div>

            {/* Step: Role Selection (signup OR new Google user) */}
            {(step === 'selection' || step === 'google-role') && (
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-sm font-bold text-zinc-300 mb-4 text-center">What best describes your profession?</h3>

                {[
                  { role: 'software_engineering', label: 'Software Engineering', sub: 'Developer, Cloud, Tech', icon: <FiCode size={20} /> },
                  { role: 'food_beverage', label: 'Food & Beverage Industry', sub: 'Chef, Service, Hospitality', icon: <FiCoffee size={20} /> },
                  { role: 'accounting_management', label: 'Accounting Management', sub: 'CPA, Tax, Finance & Strategy', icon: <FiTrendingUp size={20} /> },
                ].map(({ role, label, sub, icon }) => (
                  <div
                    key={role}
                    onClick={() => {
                      if (step === 'google-role') {
                        handleCompleteGoogleRegistration(role);
                      } else {
                        setSelectedRole(role);
                        setStep('auth');
                      }
                    }}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all hover:border-emerald-500/40 group ${selectedRole === role ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-zinc-900/50 border-zinc-800/60'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-950 flex items-center justify-center text-emerald-400 group-hover:glow-green-sm">
                        {icon}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-zinc-200">{label}</h4>
                        <p className="text-[10px] text-zinc-500 font-mono">{sub}</p>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Back to Login — for email registration flow */}
                {step === 'selection' && !fromRegister && (
                  <button
                    onClick={() => { setIsSignUp(false); setStep('auth'); resetForm(); setSelectedRole(null); }}
                    className="w-full py-3 text-xs font-mono text-zinc-500 hover:text-zinc-200 cursor-pointer"
                  >
                    BACK TO LOGIN
                  </button>
                )}
              </div>
            )}

            {/* Step: Auth Form (Login or Register) */}
            {step === 'auth' && (
              <>
                {authError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2.5 text-red-400 text-xs font-mono mb-6 animate-shake">
                    <FiAlertCircle size={16} />
                    <span>{authError}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  {isSignUp && (
                    <div className="space-y-1.5 text-left">
                      <label className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Enter your full name"
                        value={fullName}
                        autoComplete="off"
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-emerald-500/40 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-all light:bg-white light:border-zinc-200 light:text-zinc-900"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">Email Address</label>
                    <div className="relative flex items-center">
                      <FiMail className="absolute left-4 text-zinc-500 pointer-events-none" />
                      <input
                        type="email"
                        required
                        placeholder="admin@example.com"
                        value={email}
                        autoComplete="off"
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-emerald-500/40 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-all light:bg-white light:border-zinc-200 light:text-zinc-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase">Credentials Key</label>
                      {!isSignUp && (
                        <button
                          type="button"
                          onClick={() => { setShowForgotModal(true); setForgotSent(false); setForgotError(''); }}
                          className="text-[10px] font-mono text-emerald-400 hover:underline cursor-pointer"
                        >
                          FORGOT KEY?
                        </button>
                      )}
                    </div>
                    <div className="relative flex items-center">
                      <FiLock className="absolute left-4 text-zinc-500 pointer-events-none" />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={password}
                        autoComplete="new-password"
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 focus:border-emerald-500/40 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition-all light:bg-white light:border-zinc-200 light:text-zinc-900"
                      />
                    </div>
                  </div>

                  {isSignUp && selectedRole && (
                    <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono">
                      <FiCheck size={14} />
                      <span>
                        Selected: {selectedRole === 'software_engineering' ? 'Software Engineering' : selectedRole === 'accounting_management' ? 'Accounting Management' : 'Food & Beverage'}
                      </span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold font-mono text-xs tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 glow-green-sm"
                  >
                    <span>{isSignUp ? (selectedRole ? 'COMPLETE REGISTRATION' : 'CHOOSE PROFESSION FIRST') : 'VERIFY & SIGN IN'}</span>
                  </button>
                </form>

                {/* Separator + Google button — available on both login & registration */}
                <div className="relative my-6 flex items-center justify-center">
                  <div className="absolute inset-0 w-full border-t border-zinc-800 dark:border-zinc-800 light:border-zinc-200"></div>
                  <span className="relative z-10 px-3 bg-zinc-900 text-[10px] font-mono text-zinc-500 uppercase light:bg-white">Or</span>
                </div>
                
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 hover:text-emerald-400 text-zinc-300 font-mono text-xs tracking-wider transition-all flex items-center justify-center gap-2.5 cursor-pointer light:bg-white light:border-zinc-200 light:text-zinc-700"
                >
                  <FcGoogle size={18} />
                  <span>{isSignUp ? 'CREATE ACCOUNT WITH GOOGLE' : 'SIGN IN WITH GOOGLE'}</span>
                </button>

                {/* Switch between Sign In / Sign Up toggle */}
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      if (isSignUp) {
                        setIsSignUp(false);
                        setStep('auth');
                        resetForm();
                      } else {
                        setIsSignUp(true);
                        setStep('selection');
                        resetForm();
                      }
                    }}
                    className="text-xs font-mono text-zinc-500 hover:text-emerald-400 transition-colors cursor-pointer"
                  >
                    {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Register"}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl relative light:bg-white light:border-zinc-200">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-emerald-400 transition-colors"
            >
              ✕
            </button>
            <h3 className="font-bold text-sm text-zinc-100 light:text-zinc-900 tracking-wider mb-2">FORGOT PASSWORD KEY</h3>
            <p className="text-zinc-500 text-xs mb-4">Enter your email and we'll send a password recovery link.</p>

            {forgotSent ? (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-mono text-center mb-4">
                Recovery email sent. Check your inbox.
              </div>
            ) : (
              <form onSubmit={handleSendResetEmail} className="space-y-4">
                <input
                  type="email"
                  required
                  placeholder="name@domain.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500/40 text-sm text-zinc-200 placeholder-zinc-700 outline-none light:bg-white light:border-zinc-200 light:text-zinc-900"
                />
                {forgotError && <p className="text-red-400 text-[10px] font-mono">{forgotError}</p>}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold font-mono text-xs tracking-wider hover:bg-emerald-400 transition-all cursor-pointer"
                >
                  SEND RESET LINK
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
