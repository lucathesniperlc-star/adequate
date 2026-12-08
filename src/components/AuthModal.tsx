import { useState } from 'react';
import { Check, KeyRound, LogOut, Mail, Phone, ShieldCheck, Smartphone, X } from 'lucide-react';
import type { AuthSession, UserProfile } from '../types';
import { formatUsernameHandle, validatePhoneOtpCode } from '../utils/careEngine';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  authSession: AuthSession;
  user: UserProfile;
  onCompleteAuth: (payload: {
    session: AuthSession;
    userUpdates?: Partial<UserProfile>;
  }) => void;
  onSignOut: () => void;
}

type AuthTab = 'email' | 'phone' | 'providers' | 'mfa';

const DEMO_OTP_CODE = '482910';

export function AuthModal({
  open,
  onClose,
  authSession,
  user,
  onCompleteAuth,
  onSignOut,
}: AuthModalProps) {
  const [flowMode, setFlowMode] = useState<'signin' | 'signup'>('signin');
  const [tab, setTab] = useState<AuthTab>('email');

  // Email flow
  const [fullName, setFullName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState('');

  // Phone OTP flow
  const [phone, setPhone] = useState(user.phone);
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const nowStamp = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 6) {
      setErrorMsg('Please enter a password of at least 6 characters.');
      return;
    }
    if (flowMode === 'signup' && !fullName.trim()) {
      setErrorMsg('Please enter your display name to create an account.');
      return;
    }

    const nextName = flowMode === 'signup' ? fullName.trim() : user.name;
    onCompleteAuth({
      session: {
        signedIn: true,
        provider: 'Email',
        identifier: trimmedEmail,
        lastLoginAt: nowStamp(),
      },
      userUpdates: {
        authMethod: 'Email',
        email: trimmedEmail,
        name: nextName,
        username: flowMode === 'signup' ? formatUsernameHandle(nextName) : user.username,
      },
    });
    setPassword('');
    onClose();
  };

  const handleSendOtp = () => {
    setErrorMsg(null);
    if (phone.replace(/\D/g, '').length < 7) {
      setErrorMsg('Enter a valid phone number with at least 7 digits before requesting an OTP.');
      return;
    }
    setOtpSent(true);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const result = validatePhoneOtpCode(phone, otpInput, DEMO_OTP_CODE);
    if (!result.valid) {
      setErrorMsg(result.error);
      return;
    }
    onCompleteAuth({
      session: {
        signedIn: true,
        provider: 'Phone OTP',
        identifier: result.normalizedPhone,
        lastLoginAt: nowStamp(),
      },
      userUpdates: {
        authMethod: 'Phone OTP',
        phone: result.normalizedPhone,
      },
    });
    setOtpInput('');
    setOtpSent(false);
    onClose();
  };

  const handleProviderAuth = (
    provider: 'Google' | 'Apple' | 'Social Login',
    socialProvider?: AuthSession['socialProvider']
  ) => {
    setErrorMsg(null);
    const label = socialProvider ? `${socialProvider} (${user.username})` : user.email || user.username;
    onCompleteAuth({
      session: {
        signedIn: true,
        provider,
        socialProvider,
        identifier: label,
        lastLoginAt: nowStamp(),
      },
      userUpdates: {
        authMethod: provider,
      },
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0A2540]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign up and login"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0D1B2E] navy:bg-white border border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#B7C9E0] shadow-xl overflow-hidden text-[#0B2239] dark:text-[#F2F7FC] navy:text-[#091D3E]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0A2540] dark:bg-[#0A1626] navy:bg-[#091D3E] text-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#7CC6A5] navy:text-[#93C5FD]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-medium tracking-tight">Solaia Account Access</h2>
              <p className="text-xs text-[#B4CFE8]">
                {authSession.signedIn
                  ? `Signed in via ${authSession.socialProvider || authSession.provider} · ${authSession.identifier}`
                  : 'Signed out — sign in or create an account to sync preferences'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account access modal"
            className="p-2 rounded-lg text-[#C7DCF0] hover:bg-[#143C63] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Sign in / Create account toggle */}
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-lg bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8]">
              <button
                type="button"
                onClick={() => {
                  setFlowMode('signin');
                  setErrorMsg(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  flowMode === 'signin'
                    ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                    : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlowMode('signup');
                  setErrorMsg(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  flowMode === 'signup'
                    ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                    : 'text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
                }`}
              >
                Create Account
              </button>
            </div>

            {authSession.signedIn && (
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3A161A] whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            )}
          </div>

          {/* Method tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-lg bg-[#EDF3FA] dark:bg-[#13263E] navy:bg-[#E7EFF8]">
            <button
              type="button"
              onClick={() => {
                setTab('email');
                setErrorMsg(null);
              }}
              className={`py-2 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap ${
                tab === 'email'
                  ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                  : 'bg-transparent text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
              }`}
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Email</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('phone');
                setErrorMsg(null);
              }}
              className={`py-2 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap ${
                tab === 'phone'
                  ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                  : 'bg-transparent text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
              }`}
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Phone OTP</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('providers');
                setErrorMsg(null);
              }}
              className={`py-2 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap ${
                tab === 'providers'
                  ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                  : 'bg-transparent text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Social</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('mfa');
                setErrorMsg(null);
              }}
              className={`py-2 px-2 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap ${
                tab === 'mfa'
                  ? 'bg-white dark:bg-[#1C3452] navy:bg-white text-[#0B2239] dark:text-white navy:text-[#091D3E] shadow-xs'
                  : 'bg-transparent text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>MFA &amp; Biometric</span>
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg border border-[#B91C1C]/35 bg-[#FEF2F2] dark:bg-[#3A161A]/60 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
              {errorMsg}
            </div>
          )}

          {/* Tab 1: Email */}
          {tab === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              {flowMode === 'signup' && (
                <div>
                  <label htmlFor="auth-fullname" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                    Full Name
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Jordan Patel"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
                  />
                </div>
              )}
              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
                />
              </div>
              <div>
                <label htmlFor="auth-password" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Password (min. 6 characters)
                </label>
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-sm font-medium transition-colors"
              >
                {flowMode === 'signup' ? 'Create Account with Email' : 'Sign In with Email'}
              </button>
            </form>
          )}

          {/* Tab 2: Phone OTP */}
          {tab === 'phone' && (
            <form onSubmit={handleVerifyOtp} className="space-y-3.5">
              <div>
                <label htmlFor="auth-phone" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                  Mobile Phone Number
                </label>
                <div className="flex gap-2">
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (415) 555-0194"
                    className="flex-1 px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white font-mono-num"
                  />
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="px-3.5 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] hover:bg-[#EDF3FA] dark:hover:bg-[#172E4A] navy:hover:bg-[#E7EFF8] text-xs font-medium whitespace-nowrap"
                  >
                    {otpSent ? 'Resend Code' : 'Send OTP'}
                  </button>
                </div>
              </div>

              {otpSent && (
                <div className="space-y-3 p-3.5 rounded-xl bg-[#F1F6FA] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#0F6B46] dark:text-[#7CC6A5] navy:text-[#0F356B] font-medium flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      SMS code dispatched
                    </span>
                    <span className="font-mono-num text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                      Demo OTP: <strong>{DEMO_OTP_CODE}</strong>
                    </span>
                  </div>
                  <div>
                    <label htmlFor="auth-otp-code" className="block text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F] mb-1">
                      6-Digit Verification Code
                    </label>
                    <input
                      id="auth-otp-code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="482910"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white font-mono-num tracking-widest"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-lg bg-[#0F6B46] hover:bg-[#0A4F34] navy:bg-[#0F356B] navy:hover:bg-[#09234A] text-white text-sm font-medium flex items-center justify-center gap-1.5"
                  >
                    <KeyRound className="w-4 h-4" aria-hidden="true" />
                    <span>Verify OTP &amp; Continue</span>
                  </button>
                </div>
              )}
            </form>
          )}

          {/* Tab 3: Google, Apple, and Social login */}
          {tab === 'providers' && (
            <div className="space-y-3">
              <p className="text-xs text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                Continue directly with Google, Apple, or a connected social profile without creating a separate password.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleProviderAuth('Google')}
                  className="px-4 py-2.5 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#13263E] navy:bg-white hover:bg-[#EDF3FA] dark:hover:bg-[#1A3352] navy:hover:bg-[#E7EFF8] text-sm font-medium flex items-center justify-center gap-2"
                >
                  <span>Continue with Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleProviderAuth('Apple')}
                  className="px-4 py-2.5 rounded-lg bg-[#0A2540] hover:bg-[#071A2E] navy:bg-[#091D3E] text-white text-sm font-medium flex items-center justify-center gap-2"
                >
                  <span>Continue with Apple</span>
                </button>
              </div>

              <div className="pt-2 border-t border-[#D5E2EE] dark:border-[#1C3452] navy:border-[#D5E1F0] space-y-2">
                <p className="text-xs font-medium text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                  Social Login Providers
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['Instagram', 'Facebook', 'Line', 'Pinterest'] as const).map((social) => (
                    <button
                      key={social}
                      type="button"
                      onClick={() => handleProviderAuth('Social Login', social)}
                      className="px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] hover:border-[#0F6B46] dark:hover:border-[#7CC6A5] navy:hover:border-[#0F356B] text-xs font-medium transition-colors"
                    >
                      {social}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: MFA & Biometric Lock */}
          {tab === 'mfa' && (
            <div className="space-y-4 text-xs">
              <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F4F8FB] dark:bg-[#13263E] navy:bg-[#F3F6FA] border border-[#D5E2EE] dark:border-[#244266] navy:border-[#B7C9E0] cursor-pointer">
                <div>
                  <p className="font-semibold text-sm">Two-Factor Authentication (MFA)</p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    Protect health logs, financial cashflow &amp; child profiles with 2FA.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(authSession.mfaEnabled)}
                  onChange={(e) =>
                    onCompleteAuth({
                      session: {
                        ...authSession,
                        mfaEnabled: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
                />
              </label>

              <div>
                <label htmlFor="mfa-method" className="block font-medium mb-1">
                  Primary MFA Channel
                </label>
                <select
                  id="mfa-method"
                  value={authSession.mfaMethod || 'Authenticator App'}
                  onChange={(e) =>
                    onCompleteAuth({
                      session: {
                        ...authSession,
                        mfaEnabled: true,
                        mfaMethod: e.target.value as AuthSession['mfaMethod'],
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] bg-white dark:bg-[#0B1728] navy:bg-white text-sm"
                >
                  <option value="Authenticator App">Authenticator App (TOTP)</option>
                  <option value="SMS">SMS Security Code</option>
                  <option value="Email">Email Verification</option>
                </select>
              </div>

              <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[#C6D8E8] dark:border-[#244266] navy:border-[#9EB8D9] cursor-pointer">
                <div>
                  <p className="font-semibold">Biometric Passkey Unlock (Face ID / Touch ID)</p>
                  <p className="text-[#3D5E80] dark:text-[#9FB8D3] navy:text-[#1E3A5F]">
                    Require biometric unlock when opening private health or pet insurance passports.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(authSession.biometricEnabled)}
                  onChange={(e) =>
                    onCompleteAuth({
                      session: {
                        ...authSession,
                        biometricEnabled: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 accent-[#0F6B46] navy:accent-[#0F356B]"
                />
              </label>

              <div className="p-3 rounded-lg border border-[#D5E2EE] dark:border-[#244266] flex items-center justify-between">
                <span>
                  Backup Recovery Codes:{' '}
                  <strong className="font-mono-num">{authSession.recoveryCodesRemaining ?? 8} remaining</strong>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onCompleteAuth({
                      session: {
                        ...authSession,
                        recoveryCodesRemaining: 10,
                      },
                    })
                  }
                  className="px-2.5 py-1 rounded border border-[#C6D8E8] dark:border-[#244266] hover:bg-[#EDF3FA] dark:hover:bg-[#13263E] font-medium"
                >
                  Rotate Codes (10)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
