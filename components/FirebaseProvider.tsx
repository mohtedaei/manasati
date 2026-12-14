'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  signInWithGoogle,
  signInWithGoogleRedirect,
  resolveAuthRedirect,
  logOut,
} from '@/lib/firebase';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  redirectError: string;
  signInWithGoogle: typeof signInWithGoogle;
  signInWithGoogleRedirect: typeof signInWithGoogleRedirect;
  logOut: typeof logOut;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  authReady: false,
  redirectError: '',
  signInWithGoogle,
  signInWithGoogleRedirect,
  logOut,
});

export function useFirebaseAuth() {
  return useContext(FirebaseContext);
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class FirestoreErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع أثناء الاتصال بقاعدة البيانات.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#F5F4F0] text-[#0B0F17] flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-white border border-slate-300/80 rounded-2xl p-8 text-center space-y-4">
            <h2 className="font-display text-xl font-bold text-[#0B0F17]">
              تعذر إكمال العملية مع قاعدة البيانات
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              يرجى التحقق من صلاحيات الحساب أو إعادة تحميل الصفحة للمحاولة مجدداً.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [redirectError, setRedirectError] = useState('');

  useEffect(() => {
    let mounted = true;
    resolveAuthRedirect().catch((err: unknown) => {
      if (!mounted) return;
      const code = (err as { code?: string })?.code;
      if (code && code !== 'auth/popup-closed-by-user') {
        setRedirectError(code);
      }
    });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!mounted) return;
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return (
    <FirestoreErrorBoundary>
      <FirebaseContext.Provider
        value={{
          user,
          authReady,
          redirectError,
          signInWithGoogle,
          signInWithGoogleRedirect,
          logOut,
        }}
      >
        {children}
      </FirebaseContext.Provider>
    </FirestoreErrorBoundary>
  );
}
