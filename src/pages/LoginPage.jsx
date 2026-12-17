import React, { useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import GoogleSignInButton from '../components/auth/GoogleSignInButton';
import { useAuth } from '../context/AuthContext';
import { Button, Input } from '../components/ui';
import SEO from '../components/common/SEO';
import AuthCard from '../components/common/AuthCard';
import TwoStepLogin from '../components/common/TwoStepLogin';
import { demoAccountsEnabled, siteOwnerEmailHint } from '../config/demoAccounts';
import {
  LogIn,
  Mail,
  Lock,
  AlertCircle,
  Layers,
  ShieldCheck,
  Building,
  UserCheck,
  Users,
  Sparkles,
  Check,
  Globe,
} from 'lucide-react';

export default function LoginPage() {
  const { login, loginWithGoogle, verifyTwoFactor, user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);

  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');
  const targetPath = redirectParam || location.state?.from?.pathname || '/dashboard';

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      setServerError('Google credential not received');
      return;
    }
    setIsSubmitting(true);
    setServerError('');
    const res = await loginWithGoogle(credentialResponse.credential);
    setIsSubmitting(false);
    if (res.twoFactor) {
      setTicket(res.ticket);
    } else if (res.success) {
      navigate(targetPath, { replace: true });
    } else {
      setServerError(res.message);
    }
  };

  const demoAccounts = [
    {
      roleId: 'superadmin',
      role: 'Super Admin',
      name: 'Super Admin',
      email: 'superadmin@taskflow.dev',
      password: 'Password123!',
      badge: '👑 Invisible Observer',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
      desc: 'Centralized Platform Oversight: inspects all workspaces & owners in invisible read-only audit mode',
      icon: ShieldCheck,
      iconColor: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/40',
    },
    {
      roleId: 'owner',
      role: 'Workspace Owner',
      name: 'Alex Vance',
      email: 'owner@taskflow.dev',
      password: 'Password123!',
      badge: '🏢 Owner (1 WS)',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800',
      desc: 'Owns "Acme Innovations" (1 WS quota), 2 active projects, invites members',
      icon: Building,
      iconColor: 'text-indigo-600 bg-indigo-50 dark:text-indigo-400 dark:bg-indigo-950/40',
    },
    {
      roleId: 'supervisor',
      role: 'Project Supervisor',
      name: 'Elena Rostova',
      email: 'supervisor@taskflow.dev',
      password: 'Password123!',
      badge: '👔 Supervisor',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800',
      desc: 'Inspects deliverables, approves (+15 pts) or rejects with mandatory notes',
      icon: UserCheck,
      iconColor: 'text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-950/40',
    },
    {
      roleId: 'member',
      role: 'Team Member',
      name: 'David Kim',
      email: 'member@taskflow.dev',
      password: 'Password123!',
      badge: '💻 Contributor',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
      desc: 'Runs live project timers, completes 24h tasks & submits for review',
      icon: Users,
      iconColor: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/40',
    },
    {
      roleId: 'siteowner',
      role: 'Site Owner',
      name: 'Website owner',
      email: siteOwnerEmailHint(),
      password: '', // never kept in the browser code: type the password you set in the server settings
      badge: '🌐 Website owner',
      badgeColor: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800',
      desc: 'Edits the developer details shown on Home and About. Type the password from your server settings.',
      icon: Globe,
      iconColor: 'text-sky-600 bg-sky-50 dark:text-sky-400 dark:bg-sky-950/40',
    },
  ];

  // If already authenticated, redirect to destination
  if (user) {
    return <Navigate to={targetPath} replace />;
  }

  const validate = () => {
    const errors = {};
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setServerError('');
    setSelectedRole(null);
  };

  const fillAccount = (account) => {
    setFormData({
      email: account.email,
      password: account.password,
    });
    setSelectedRole(account.roleId);
    setFormErrors({});
    setServerError('');
    // A card without a password (the Site Owner) only fills the email: the person types the password
    if (!account.password) setTimeout(() => document.getElementById('password')?.focus(), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setServerError('');

    const res = await login(formData.email, formData.password);
    setIsSubmitting(false);

    if (res.twoFactor) {
      setTicket(res.ticket);
    } else if (res.success) {
      navigate(targetPath, { replace: true });
    } else {
      setServerError(res.message);
    }
  };

  if (ticket) {
    return (
      <TwoStepLogin
        ticket={ticket}
        verify={verifyTwoFactor}
        onDone={() => navigate(targetPath, { replace: true })}
        onCancel={() => setTicket(null)}
      />
    );
  }

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 antialiased max-w-xl mx-auto">
      <SEO
        title="Sign In | TaskFlow"
        description="Sign in to your TaskFlow account with your email or demo credentials."
      />
      <div className="sm:mx-auto sm:w-full text-center">
        {/* Card Icon */}
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-lg shadow-indigo-200 mx-auto mb-4">
          <Layers className="w-6 h-6" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight dark:text-slate-100">
          Sign in to your account
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Select an enterprise role below or enter your credentials
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full">
        <div className="bg-white dark:bg-slate-900 py-8 px-6 shadow-sm border border-slate-200/80 dark:border-slate-800 rounded-3xl sm:px-10 space-y-6 transition-colors">
          {location.state?.notice && (
            <div role="status" className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 rounded-xl text-emerald-800 dark:text-emerald-300 text-sm">
              {location.state.notice}
            </div>
          )}
          {serverError && (
            <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-start gap-2.5 text-rose-800 dark:text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5 dark:text-rose-400" />
              <span>{serverError}</span>
            </div>
          )}

          {/* Google Sign In Button */}
          <div className="space-y-3">
            <div className="flex justify-center w-full">
              <GoogleSignInButton
                onSuccess={handleGoogleSuccess}
                onError={() => setServerError('Google sign-in was cancelled or failed')}
                theme="outline"
                shape="pill"
                text="signin_with"
                width="100%"
              />
            </div>
            <div className="relative flex items-center justify-center">
              <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
              <span className="bg-white dark:bg-slate-900 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
                or sign in with credentials
              </span>
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <Input
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="alex@company.com"
              value={formData.email}
              onChange={handleChange}
              error={formErrors.email}
              leftIcon={Mail}
              required
            />

            <Input
              label="Password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              error={formErrors.password}
              leftIcon={Lock}
              required
            />

            <div className="-mt-1 text-right">
              <Link
                to="/forgot-password"
                className="inline-flex items-center min-h-[44px] text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
              >
                Forgot password?
              </Link>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                className="w-full shadow-md shadow-indigo-100"
                leftIcon={LogIn}
              >
                Sign In
              </Button>
            </div>
          </form>



          {/* Demonstration Accounts Quick-Fill Picker (hidden in production unless VITE_SHOW_DEMO_ACCOUNTS=true) */}
          {demoAccountsEnabled() && (
          <div className="space-y-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Pre-Seeded Demo Accounts</span>
              </div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                Click to 1-Click Fill
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {demoAccounts.map((account) => {
                const isSelected = selectedRole === account.roleId;
                const IconComponent = account.icon;
                return (
                  <button
                    key={account.roleId}
                    type="button"
                    onClick={() => fillAccount(account)}
                    className={`p-3 rounded-2xl text-left border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50/60 hover:bg-white dark:border-slate-800 dark:hover:border-slate-700 dark:bg-slate-800/60 dark:hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5">
                        <div className={`p-1 rounded-lg ${account.iconColor}`}>
                          <IconComponent className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-black text-slate-800 dark:text-slate-100">
                          {account.role}
                        </span>
                      </div>
                      {isSelected ? (
                        <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      ) : (
                        <span
                          className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md border ${account.badgeColor}`}
                        >
                          {account.badge.split(' ')[0]}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed dark:text-slate-400">
                      {account.desc}
                    </p>
                    <div className="text-[10px] font-semibold text-slate-400 truncate">
                      {account.email || 'Your Site Owner email'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          )}

          <div className="border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-indigo-600 font-semibold hover:text-indigo-500 transition-colors dark:text-indigo-400"
            >
              Create free account
            </Link>
            <span className="block mt-2">
              New here?{' '}
              <Link to="/how-to-use" className="text-indigo-600 font-semibold hover:text-indigo-500 transition-colors dark:text-indigo-400">
                See how TaskFlow works
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
