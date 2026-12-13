import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  sendPasswordResetEmail, 
  onAuthStateChanged,
  updatePassword,
  updateEmail,
  browserLocalPersistence,
  setPersistence
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';
import { registerUserDoc, getUserDoc, updateUserDoc } from '../firebase/db';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set local session persistence
  useEffect(() => {
    setPersistence(auth, browserLocalPersistence)
      .catch((error) => console.error("Error setting persistence: ", error));
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          console.log("Auth state change: User is signed in", user.uid);
          // Check doc
          let userDoc = await getUserDoc(user.uid);
          
          // If first login with Google, we might need to register with a default or prompt
          // but for email registration, we call register from the UI
          if (!userDoc) {
             console.log("No user document found. Authenticated via:", user.providerData?.[0]?.providerId);
             // If Google user, we can create a default or handle elsewhere. 
             // In this platform, we want to ensure ROLE is captured.
             // We'll leave it null so the UI can prompt for selection if needed.
          }
          
          setUserData(userDoc);
          setCurrentUser(user);
        } else {
          setCurrentUser(null);
          setUserData(null);
        }
      } catch (error) {
        console.error("Critical error in Auth observer: ", error);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const registerWithEmail = async (email, password, fullName, role) => {
    // Create Firebase Auth user
    const result = await createUserWithEmailAndPassword(auth, email, password);
    const user = result.user;
    // Create Firestore user doc + profile doc
    await registerUserDoc(user.uid, { fullName, email, role });
    // Let onAuthStateChanged handle setting currentUser + userData
    return user;
  };

  const loginWithEmail = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
    // Let onAuthStateChanged handle setting currentUser + userData
  };

  const loginWithGoogle = async (role = null) => {
    try {
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Check if a user doc exists already
      const existingDoc = await getUserDoc(user.uid);

      if (existingDoc) {
        // Existing user — update role if missing
        if (!existingDoc.role && role) {
          const updated = { ...existingDoc, role };
          await updateUserDoc(user.uid, updated);
          setUserData(updated);
        } else {
          setUserData(existingDoc);
        }
      } else if (role) {
        // Brand new Google user with a role selected — create their doc
        const newDoc = await registerUserDoc(user.uid, {
          fullName: user.displayName || user.email.split('@')[0],
          email: user.email,
          photoURL: user.photoURL,
          role
        });
        setUserData(newDoc);
      }
      // If no role yet, return user so Login.jsx can prompt role selection

      return user;
    } catch (error) {
      console.error("Google Auth error: ", error);
      throw error;
    }
  };

  const logout = async () => {
    setCurrentUser(null);
    setUserData(null);
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const forgotPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  const changePassword = (newPass) => {
    if (auth.currentUser) {
      return updatePassword(auth.currentUser, newPass);
    }
    return Promise.reject("No user authenticated");
  };

  const changeEmail = (newMail) => {
    if (auth.currentUser) {
      return updateEmail(auth.currentUser, newMail);
    }
    return Promise.reject("No user authenticated");
  };

  const loginAsDeveloper = () => {
    const devUser = {
      uid: 'dev-local-uid',
      email: 'developer@local.test',
      displayName: 'Local Developer'
    };
    setCurrentUser(devUser);
    setUserData({ role: 'admin', ...devUser });
    setLoading(false);
  };

  const refreshUserData = async (optimisticData = null) => {
    if (optimisticData) {
      setUserData(prev => ({ ...prev, ...optimisticData }));
    }
    if (auth.currentUser) {
      const docData = await getUserDoc(auth.currentUser.uid);
      if (docData) {
        setUserData(docData);
      }
      setCurrentUser(auth.currentUser);
    }
  };

  const value = React.useMemo(() => ({
    currentUser,
    userData,
    role: userData?.role,
    loading,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    logout,
    forgotPassword,
    changePassword,
    changeEmail,
    loginAsDeveloper,
    refreshUserData
  }), [currentUser, userData, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
