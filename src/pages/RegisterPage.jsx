import React, { useState } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import GoogleSignInButton from '../components/auth/GoogleSignInButton';
import { useAuth } from '../context/AuthContext';
import { Button, Input } from '../components/ui';
import SEO from '../components/common/SEO';
import {
  UserPlus,
  User,
  Mail,
  Lock,
  AlertCircle,
  Layers,
  Building2,
  CheckCircle2,
  Briefcase,
  Users,
} from 'lucide-react';

export default function RegisterPage() {
  const { register, loginWithGoogle, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const redirectParam = searchParams.get('redirect');
  const targetPath = redirectParam || '/dashboard';

  const [accountType, setAccountType] = useState(redirectParam?.includes('/join') ? 'member' : 'owner'); // Default to member if joining
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      setServerError('Google credential not received');
      return;
    }
    setIsSubmitting(true);
    setServerError('');
    const res = await loginWithGoogle(credentialResponse.credential, accountType);
    setIsSubmitting(false);
    if (res.success) {
      navigate(targetPath, { replace: true });
    } else {
      setServerError(res.message);
    }
  };

  // If already authenticated, redirect
  if (user) {
    return <Navigate to={targetPath} replace />;
  }

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Full name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long';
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setServerError('');

    const res = await register(
      formData.name,
      formData.email,
      formData.password,
      accountType
    );
    setIsSubmitting(false);

    if (res.success) {
      navigate(targetPath, { replace: true });
    } else {
      setServerError(res.message);
    }
  };

  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 antialiased">
      <SEO
        title="Create Account | TaskFlow"
        description="Choose your role as a Workspace Owner or Team Member and start managing deliverables with TaskFlow."
      />

      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center">
        {/* Brand Icon */}
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-lg shadow-indigo-200 dark:shadow-none mx-auto mb-4">
          <Layers className="w-6 h-6" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          Create your TaskFlow account
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Select your account role and get started with workspaces, projects, and visual task boards
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white dark:bg-slate-900 py-8 px-6 sm:px-10 shadow-sm border border-slate-200/80 dark:border-slate-800 rounded-3xl transition-colors">
          {serverError && (
            <div className="mb-5 p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-start gap-2.5 text-rose-800 dark:text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5 dark:text-rose-400" />
              <span>{serverError}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Account Role Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Select Your Account Type <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Option 1: Workspace Owner */}
                <div
                  onClick={() => setAccountType('owner')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    accountType === 'owner'
                      ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/30 text-indigo-950 dark:text-indigo-200 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </div>
                    {accountType === 'owner' && (
                      <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Workspace Owner
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                    Can create 1 workspace, 2 active projects, manage team members, and assign supervisors.
                  </p>
                </div>

                {/* Option 2: Team Member / User */}
                <div
                  onClick={() => setAccountType('member')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    accountType === 'member'
                      ? 'border-indigo-600 bg-indigo-50/60 dark:bg-indigo-950/30 text-indigo-950 dark:text-indigo-200 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                    {accountType === 'member' && (
                      <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Team Member / User
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                    Participates in assigned projects & tasks, tracks time, and submits deliverables for supervisor review.
                  </p>
                </div>
              </div>
            </div>

            {/* Google One-Click Sign-up */}
            <div className="space-y-3 pt-1">
              <div className="flex justify-center w-full">
                <GoogleSignInButton
                  onSuccess={handleGoogleSuccess}
                  onError={() => setServerError('Google signup was cancelled or failed')}
                  theme="outline"
                  shape="pill"
                  text="signup_with"
                  width="100%"
                />
              </div>
              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-200 dark:border-slate-800 w-full" />
                <span className="bg-white dark:bg-slate-900 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
                  or register with email
                </span>
              </div>
            </div>

            <Input
              label="Full Name"
              name="name"
              type="text"
              placeholder="e.g. Alex Johnson"
              value={formData.name}
              onChange={handleChange}
              error={formErrors.name}
              leftIcon={User}
              required
            />

            <Input
              label="Email address"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="e.g. alex@company.com"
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
              placeholder="At least 8 characters"
              value={formData.password}
              onChange={handleChange}
              error={formErrors.password}
              helperText="Must be 8 or more characters"
              leftIcon={Lock}
              required
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                className="w-full shadow-md shadow-indigo-100 dark:shadow-none"
                leftIcon={UserPlus}
              >
                Create Account as {accountType === 'owner' ? 'Workspace Owner' : 'Team Member'}
              </Button>
            </div>
          </form>

          <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-5 text-center text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-indigo-600 dark:text-indigo-400 font-semibold hover:text-indigo-500 transition-colors"
            >
              Sign in
            </Link>
            <span className="block mt-2">
              Not sure which account to choose?{' '}
              <Link to="/how-to-use#getting-started" className="text-indigo-600 dark:text-indigo-400 font-semibold hover:text-indigo-500 transition-colors">
                Read how it works
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
