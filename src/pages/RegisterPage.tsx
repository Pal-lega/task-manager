import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, Leaf } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';

interface RegisterPageProps {
  onSwitchToLogin: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage({ onSwitchToLogin }: RegisterPageProps) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      setError('Password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register(cleanName, cleanEmail, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FFF5EA] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-5xl rounded-3xl overflow-hidden glass-card grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Illustration Column */}
        <div className="hidden lg:flex lg:col-span-6 relative bg-[#E5EDE0] overflow-hidden flex-col justify-between">
          {!imgFailed ? (
            <img
              src="/src/assets/images/auth_botanical_desk_1797601700210.jpg"
              alt="Sunlit wooden desk with open planner and ceramic mug"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 w-full h-[108%] object-cover object-top"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#B8C9AE]/60 via-[#FFF5EA] to-[#F5B99B]/50" />
          )}

          <div className="relative z-10 p-8 bg-gradient-to-b from-[#30351F]/65 via-[#30351F]/25 to-transparent text-[#FFF5EA]">
            <div className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#FFF5EA] text-[#30351F] flex items-center justify-center">
                <Leaf className="w-4 h-4" />
              </div>
              <span className="font-display text-lg font-semibold">MyTasks</span>
            </div>
            <p className="mt-4 font-display text-2xl leading-snug max-w-xs text-balance">
              Build a gentle daily rhythm with focused sprints and clear priorities.
            </p>
          </div>
        </div>

        {/* Form Column */}
        <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center bg-[#FFFBF6]/90">
          <div className="lg:hidden flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-xl bg-[#30351F] text-[#F5B99B] flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </div>
            <span className="font-display text-lg font-semibold text-[#30351F]">MyTasks</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#30351F]">
            Create your workspace
          </h1>
          <p className="mt-1.5 text-sm text-[#806B58]">
            Your tasks stay private to your account.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="px-4 py-3 rounded-xl bg-[#A63A2B]/10 border border-[#A63A2B]/20 text-sm text-[#8F2424]"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-[#30351F] mb-1.5">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/25 text-[#30351F] placeholder-[#806B58]/60 focus:outline-none focus:ring-2 focus:ring-[#30351F]/25 focus:border-[#30351F]"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-[#30351F] mb-1.5">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/25 text-[#30351F] placeholder-[#806B58]/60 focus:outline-none focus:ring-2 focus:ring-[#30351F]/25 focus:border-[#30351F]"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-[#30351F] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters with letters & numbers"
                  className="w-full pl-4 pr-11 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/25 text-[#30351F] placeholder-[#806B58]/60 focus:outline-none focus:ring-2 focus:ring-[#30351F]/25 focus:border-[#30351F]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#806B58] hover:text-[#30351F]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#30351F] mb-1.5">
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/25 text-[#30351F] placeholder-[#806B58]/60 focus:outline-none focus:ring-2 focus:ring-[#30351F]/25 focus:border-[#30351F]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#30351F] text-[#FFF5EA] text-sm font-medium hover:bg-[#242817] disabled:opacity-60 cozy-transition"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Create Account</span>
            </button>
          </form>

          <p className="mt-6 text-sm text-[#806B58] text-center">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="font-semibold text-[#30351F] underline underline-offset-4 hover:text-[#806B58] cozy-transition"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
