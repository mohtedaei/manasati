'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { doc, getDoc } from 'firebase/firestore';
import {
  Loader2,
  LogIn,
  LogOut,
  ShieldAlert,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { useFirebaseAuth } from '@/components/FirebaseProvider';
import { db } from '@/lib/firebase';

const BOOTSTRAPPED_ADMIN_EMAIL = 'mohtedaei@gmail.com';
const emptySubscribe = () => () => {};

function useIsEmbeddedFrame(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    },
    () => false
  );
}

function useCurrentHostname(): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => window.location.hostname || '',
    () => ''
  );
}

function formatAuthError(code: string | undefined, hostname: string): string {
  switch (code) {
    case 'auth/unauthorized-domain':
      return `النطاق الحالي (${hostname || 'غير معروف'}) غير مضاف في قائمة النطاقات المصرح بها (Authorized domains) في إعدادات Firebase Authentication.`;
    case 'auth/popup-blocked':
      return 'قام المتصفح بحظر النافذة المنبثقة لتسجيل الدخول. افتح اللوحة في تبويب مستقل أو استخدم تسجيل الدخول عبر إعادة التوجيه.';
    case 'auth/operation-not-supported-in-this-environment':
    case 'auth/web-storage-unsupported':
      return 'البيئة المدمجة الحالية تمنع حفظ جلسة النافذة المنبثقة. يرجى فتح لوحة التحكم في تبويب مستقل لتسجيل الدخول بنجاح.';
    case 'auth/cancelled-popup-request':
      return 'تم إلغاء نافذة تسجيل الدخول قبل اكتمالها. حاول مرة أخرى أو افتح اللوحة في تبويب مستقل.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بخدمة المصادقة. تحقق من اتصال الإنترنت وحاول مجدداً.';
    default:
      return code
        ? `تعذر إتمام تسجيل الدخول عبر Google (${code}). جرّب فتح اللوحة في تبويب مستقل.`
        : 'تعذر إتمام تسجيل الدخول عبر Google. يرجى المحاولة مرة أخرى.';
  }
}

interface AdminAuthGateProps {
  children: (props: {
    adminEmail: string;
    adminName: string;
    adminUid: string;
    logOut: () => Promise<void>;
  }) => React.ReactNode;
}

export default function AdminAuthGate({ children }: AdminAuthGateProps) {
  const {
    user,
    authReady,
    redirectError,
    signInWithGoogle,
    signInWithGoogleRedirect,
    logOut,
  } = useFirebaseAuth();
  const isEmbedded = useIsEmbeddedFrame();
  const hostname = useCurrentHostname();
  const [resolvedRole, setResolvedRole] = useState<{
    uid: string;
    allowed: boolean;
  } | null>(null);
  const [authError, setAuthError] = useState('');
  const [showRedirectFallback, setShowRedirectFallback] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const uid = user?.uid ?? null;
  const email = user?.email ?? null;
  const emailVerified = user?.emailVerified ?? false;
  const isBootstrappedOwner = Boolean(
    uid && emailVerified && email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
  );
  const needsFirestoreCheck = Boolean(
    authReady && uid && emailVerified && !isBootstrappedOwner
  );

  useEffect(() => {
    if (!needsFirestoreCheck || !uid) return;
    let active = true;

    getDoc(doc(db, 'admins', uid))
      .then((snap) => {
        if (active) {
          setResolvedRole({ uid, allowed: snap.exists() });
        }
      })
      .catch(() => {
        if (active) {
          setResolvedRole({ uid, allowed: false });
        }
      });

    return () => {
      active = false;
    };
  }, [needsFirestoreCheck, uid]);

  const checkingRole =
    !authReady || (needsFirestoreCheck && resolvedRole?.uid !== uid);
  const isAuthorized =
    isBootstrappedOwner ||
    Boolean(
      uid &&
        emailVerified &&
        resolvedRole?.uid === uid &&
        resolvedRole.allowed
    );

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code !== 'auth/popup-closed-by-user') {
        setAuthError(formatAuthError(code, hostname));
        setShowRedirectFallback(true);
      } else {
        setAuthError('أُغلقت نافذة Google قبل إتمام الدخول. يمكنك فتح اللوحة في تبويب مستقل أو المحاولة مجدداً.');
        setShowRedirectFallback(true);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleRedirectSignIn = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      await signInWithGoogleRedirect();
    } catch (err) {
      const code = (err as { code?: string })?.code;
      setAuthError(formatAuthError(code, hostname));
      setSigningIn(false);
    }
  };

  if (checkingRole) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-slate-600">
          <Loader2 className="w-7 h-7 animate-spin text-[#1D4ED8]" />
          <p className="text-sm font-medium">جارٍ التحقق من جلسة الإدارة...</p>
        </div>
      </div>
    );
  }

  const displayedError =
    authError || (redirectError ? formatAuthError(redirectError, hostname) : '');

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white border border-slate-300/80 rounded-2xl p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-5">
            <Image
              src="/assets/aistudio/_______1_836ee70a.png"
              alt="شعار منصة مهتدائي"
              width={136}
              height={55}
              className="h-9 w-auto object-contain"
              referrerPolicy="no-referrer"
              priority
            />
            <span className="text-xs font-mono text-slate-500">ADMIN PORTAL</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#0B0F17]">
              لوحة التحكم الإدارية
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              سجّل الدخول بحساب الإدارة المعتمد لإدارة طلبات التنضيد، معرض الكتب، الخدمات، وأسعار الحاسبة مباشرة.
            </p>
          </div>

          {isEmbedded && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed space-y-2.5">
              <p>
                أنت تتصفح اللوحة داخل نافذة المعاينة المدمجة، وقد تحجب بعض المتصفحات نافذة تسجيل دخول Google بداخلها. يُفضّل فتح اللوحة في تبويب مستقل:
              </p>
              <a
                href="/admin"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-[#1D4ED8] hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>فتح لوحة التحكم في نافذة جديدة مستقلة</span>
              </a>
            </div>
          )}

          {displayedError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium leading-relaxed space-y-1.5"
            >
              <p>{displayedError}</p>
              {hostname && displayedError.includes('Authorized domains') && (
                <p dir="ltr" className="font-mono text-[11px] bg-white/80 px-2 py-1 rounded border border-rose-200">
                  {hostname}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 text-sm font-semibold text-white bg-[#0B0F17] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
            >
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>تسجيل الدخول عبر حساب Google الإداري</span>
            </button>

            {(showRedirectFallback || !isEmbedded) && (
              <button
                type="button"
                onClick={handleRedirectSignIn}
                disabled={signingIn}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-700 bg-[#F5F4F0] border border-slate-300 hover:border-[#1D4ED8] hover:text-[#1D4ED8] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>أو الدخول عبر إعادة التوجيه المباشر (بدون نافذة منبثقة)</span>
              </button>
            )}
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#0B0F17] font-medium transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>العودة إلى الموقع العام</span>
            </Link>
            <span className="text-slate-400">محمي بصلاحيات Firestore</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white border border-slate-300/80 rounded-2xl p-8 space-y-5 text-center">
          <div className="w-12 h-12 mx-auto rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-xl font-bold text-[#0B0F17]">
              الحساب غير مخوّل لدخول الإدارة
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              أنت مسجل حالياً بالبريد الإلكتروني{' '}
              <span dir="ltr" className="font-mono text-xs font-semibold text-[#0B0F17]">
                {user.email}
              </span>
              ، وهو غير مدرج ضمن قائمة مدراء منصة مهتدائي.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>تبديل الحساب</span>
            </button>
            <button
              type="button"
              onClick={() => logOut()}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-[#F5F4F0] border border-slate-300 hover:bg-slate-200/70 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#0B0F17]"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>العودة إلى الموقع الرئيسي</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {children({
        adminEmail: user.email || '',
        adminName: user.displayName || 'مدير المنصة',
        adminUid: user.uid,
        logOut,
      })}
    </>
  );
}
