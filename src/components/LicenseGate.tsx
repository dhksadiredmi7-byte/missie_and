import React, { useState } from 'react';
import { Clock, LogOut, RefreshCw, ShieldAlert, ShieldOff, WifiOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatLicenseDateTime } from '../licensing/licenseEngine';
import { BUSINESS_INFO } from '../data/businessInfo';
import { PrimaryButton } from './CommonUI';

interface LicenseGateProps {
  children: React.ReactNode;
}

export const LicenseGate: React.FC<LicenseGateProps> = ({ children }) => {
  const {
    firebaseUser,
    isOwnerAdmin,
    license,
    licenseEval,
    licenseGateState,
    licenseError,
    language,
    reverifyLicense,
    signOut,
  } = useStore();
  const [checking, setChecking] = useState(false);
  const isBn = language === 'BN';

  // Signed-out users and verified owner admins are never locked
  if (!firebaseUser || isOwnerAdmin) {
    return <>{children}</>;
  }

  // Active trial or permanent paid license unlocks full app
  if (licenseGateState === 'ACTIVE' || licenseGateState === 'PERMANENT') {
    return <>{children}</>;
  }

  const handleRecheck = async () => {
    setChecking(true);
    try {
      await reverifyLicense();
    } finally {
      setChecking(false);
    }
  };

  // Initial verification loading screen
  if (licenseGateState === 'IDLE' || licenseGateState === 'CHECKING') {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-mg-canvas px-6 text-mg-primary">
        <div className="w-full max-w-[360px] text-center space-y-3">
          <img
            src="/company-logo-round.png"
            alt="AmishGhar logo"
            referrerPolicy="no-referrer"
            className="mg-logo-anim mx-auto h-16 w-16 rounded-full border border-[#E0A458]/50 bg-white object-contain p-0.5"
          />
          <p className="text-2xl font-bold tracking-tight">AmishGhar</p>
          <p className="text-xs font-medium text-mg-secondary">
            {isBn ? 'লাইসেন্স যাচাই করা হচ্ছে…' : 'Verifying license with server…'}
          </p>
          <div className="mx-auto mt-2 h-1.5 w-36 rounded-full mg-shimmer" aria-hidden="true" />
        </div>
      </div>
    );
  }

  const isSuspended = licenseGateState === 'SUSPENDED';
  const isExpired = licenseGateState === 'EXPIRED';

  const icon = isSuspended ? (
    <ShieldOff className="h-7 w-7 text-mg-alert" strokeWidth={1.75} />
  ) : isExpired ? (
    <Clock className="h-7 w-7 text-[#E0A458]" strokeWidth={1.75} />
  ) : (
    <WifiOff className="h-7 w-7 text-mg-alert" strokeWidth={1.75} />
  );

  const eyebrow = isSuspended
    ? isBn
      ? 'অ্যাক্সেস স্থগিত'
      : 'Access Suspended'
    : isExpired
    ? isBn
      ? 'ট্রায়াল শেষ'
      : 'Trial Expired'
    : isBn
    ? 'যাচাইকরণ ব্যর্থ'
    : 'Verification Required';

  const title = isSuspended
    ? isBn
      ? 'এই অ্যাকাউন্টটি স্থগিত করা হয়েছে'
      : 'Your license is suspended'
    : isExpired
    ? isBn
      ? 'আপনার ৭ দিনের ট্রায়াল শেষ হয়েছে'
      : 'Your 7-day trial has ended'
    : isBn
    ? 'লাইসেন্স যাচাই করা যায়নি'
    : 'Could not verify license';

  const description = isSuspended
    ? isBn
      ? 'মালিক আপনার অ্যাকাউন্টের অ্যাক্সেস সাময়িকভাবে বন্ধ করেছেন। পুনরায় চালু করতে যোগাযোগ করুন।'
      : 'Access has been remotely suspended by the owner. Contact the owner to reactivate your license.'
    : isExpired
    ? isBn
      ? 'সার্ভারের সময় অনুযায়ী আপনার ট্রায়াল মেয়াদ শেষ হয়েছে। চালিয়ে যেতে ট্রায়াল বাড়ান বা স্থায়ী লাইসেন্স নিন।'
      : 'Based on authoritative server time, your trial period has expired. Extend your trial or upgrade to a permanent license to continue.'
    : licenseError ||
      (isBn
        ? 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
        : 'Please check your connection and retry license verification.');

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-mg-canvas px-4 py-8 text-mg-primary">
      <div className="mg-neon-glow-subtle mg-screen-enter w-full max-w-[400px] overflow-hidden rounded-[24px] border border-[#E0A458]/45 bg-mg-surface p-6 shadow-xl space-y-5">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E0A458]/40 bg-mg-surface-alt">
            {icon}
          </div>
          <p className="text-[11px] font-semibold tracking-wider text-mg-accent uppercase">
            {eyebrow}
          </p>
          <h1 className="text-[22px] font-bold leading-snug text-mg-primary">{title}</h1>
          <p className="text-[13px] leading-relaxed text-mg-secondary mg-wrap-anywhere">
            {description}
          </p>
        </div>

        {(license || licenseEval) && (
          <div className="divide-y divide-[var(--mg-border)] overflow-hidden rounded-[16px] border border-mg bg-mg-surface-alt/60 text-xs">
            <DetailRow
              label={isBn ? 'অ্যাকাউন্ট' : 'Account'}
              value={license?.email || firebaseUser.email || '—'}
            />
            {license && license.activatedAtMs > 0 && (
              <DetailRow
                label={isBn ? 'শুরুর তারিখ' : 'Activated'}
                value={formatLicenseDateTime(license.activatedAtMs)}
              />
            )}
            {license && license.expiresAtMs > 0 && (
              <DetailRow
                label={isBn ? 'মেয়াদ' : 'Expired on'}
                value={formatLicenseDateTime(license.expiresAtMs)}
              />
            )}
            {licenseEval && licenseEval.serverTimeMs > 0 && (
              <DetailRow
                label={isBn ? 'সার্ভার সময়' : 'Server time'}
                value={formatLicenseDateTime(licenseEval.serverTimeMs)}
              />
            )}
            {license?.notes && (isSuspended || isExpired) && (
              <div className="flex items-start gap-2 px-3.5 py-2.5">
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mg-accent" strokeWidth={1.8} />
                <p className="min-w-0 flex-1 text-[11px] leading-snug text-mg-secondary mg-wrap-anywhere">
                  {license.notes}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="space-y-2.5">
          <PrimaryButton
            type="button"
            onClick={() => void handleRecheck()}
            disabled={checking}
            className="h-[46px] w-full text-sm"
          >
            <span className="inline-flex items-center justify-center gap-2">
              <RefreshCw
                className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`}
                strokeWidth={1.85}
              />
              <span>
                {checking
                  ? isBn
                    ? 'যাচাই হচ্ছে…'
                    : 'Checking…'
                  : isBn
                  ? 'স্ট্যাটাস পুনরায় যাচাই করুন'
                  : 'Check Status Again'}
              </span>
            </span>
          </PrimaryButton>

          <button
            type="button"
            onClick={() => void signOut()}
            className="mg-press flex h-[44px] w-full items-center justify-center gap-2 rounded-full border border-mg bg-mg-surface text-xs font-semibold text-mg-secondary hover:text-mg-primary cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>{isBn ? 'সাইন আউট' : 'Sign out'}</span>
          </button>
        </div>

        <div className="space-y-1.5 border-t border-mg pt-3 text-center">
          <p className="text-[11px] font-semibold text-mg-primary">
            {BUSINESS_INFO.fullTitle}
          </p>
          <p className="text-[11px] text-mg-secondary tabular-nums">
            <a href={BUSINESS_INFO.primaryPhoneHref} className="hover:text-mg-primary">
              {BUSINESS_INFO.primaryPhone}
            </a>
            {' · '}
            <a href={BUSINESS_INFO.secondaryPhoneHref} className="hover:text-mg-primary">
              {BUSINESS_INFO.secondaryPhone}
            </a>
          </p>
          <p className="text-[10px] text-mg-secondary/80">
            {isBn
              ? 'সার্ভারের সময় দিয়ে স্বয়ংক্রিয়ভাবে যাচাইকৃত'
              : 'Verified against Cloud Firestore server time'}
          </p>
        </div>
      </div>
    </div>
  );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex items-start justify-between gap-3 px-3.5 py-2.5">
    <span className="shrink-0 font-medium text-mg-secondary">{label}</span>
    <span className="min-w-0 text-right font-semibold text-mg-primary mg-wrap-anywhere tabular-nums">
      {value}
    </span>
  </div>
);
