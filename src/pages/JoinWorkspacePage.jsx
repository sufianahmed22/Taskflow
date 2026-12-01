import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import api from '../api/axios';
import { Button, Avatar, Badge } from '../components/ui';
import SEO from '../components/common/SEO';
import {
  Building2,
  Users,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Shield,
  LogIn,
  UserPlus,
} from 'lucide-react';

export default function JoinWorkspacePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { user } = useAuth();
  const { fetchWorkspaces, switchWorkspace } = useWorkspace();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [inviteData, setInviteData] = useState(null);
  const [error, setError] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!token) {
      setError('No invitation token was provided in the link.');
      setLoading(false);
      return;
    }

    const fetchInviteDetails = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get(`/invitations/${token}`);
        setInviteData(res.data.data.invitation);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'This invitation link is invalid, expired, or has been revoked.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInviteDetails();
  }, [token]);

  const handleAcceptInvite = async () => {
    if (!token) return;
    try {
      setIsJoining(true);
      setError('');
      const res = await api.post(`/invitations/${token}/accept`);
      setSuccessMsg(res.data.message || 'Successfully joined workspace!');
      await fetchWorkspaces();
      if (res.data.data?.workspace) {
        switchWorkspace(res.data.data.workspace);
      }
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept invitation.');
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <SEO
        title="Join Workspace | TaskFlow"
        description="Accept your workspace invitation to collaborate with your team."
      />

      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 p-8 shadow-xl text-center space-y-6">
        {loading ? (
          <div className="py-12 space-y-3">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate-600">Verifying invitation link...</p>
          </div>
        ) : error ? (
          <div className="space-y-5 py-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-800">Invitation Invalid</h2>
              <p className="text-xs text-slate-500 mt-2">{error}</p>
            </div>
            <div className="pt-2">
              <Link to="/dashboard">
                <Button variant="secondary" size="sm" className="w-full">
                  Return to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-inner">
              <Building2 className="w-8 h-8" />
            </div>

            <div>
              <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-1">
                Workspace Invitation
              </p>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                {inviteData?.workspace?.name || 'TaskFlow Workspace'}
              </h1>
              {inviteData?.workspace?.description && (
                <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                  {inviteData.workspace.description}
                </p>
              )}
            </div>

            {/* Invited By Info */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center justify-between text-left">
              <div className="flex items-center gap-3">
                <Avatar name={inviteData?.invitedBy?.name} size="sm" />
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    {inviteData?.invitedBy?.name || 'Workspace Owner'}
                  </p>
                  <p className="text-[11px] text-slate-400">Invited you to join</p>
                </div>
              </div>
              <Badge variant={inviteData?.role || 'member'} size="sm">
                Role: {inviteData?.role || 'member'}
              </Badge>
            </div>

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2 text-left">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Action Buttons based on Auth state */}
            {user ? (
              <div className="space-y-3 pt-2">
                <Button
                  variant="primary"
                  size="md"
                  className="w-full justify-center"
                  rightIcon={ArrowRight}
                  onClick={handleAcceptInvite}
                  isLoading={isJoining}
                >
                  Accept & Join Workspace
                </Button>
                <p className="text-[11px] text-slate-400">
                  Joining as <strong>{user.email}</strong>
                </p>
              </div>
            ) : (
              <div className="space-y-3 pt-2">
                <Link
                  to={`/login?redirect=${encodeURIComponent(`/join?token=${token}`)}`}
                  className="block"
                >
                  <Button variant="primary" size="md" className="w-full justify-center" leftIcon={LogIn}>
                    Log In to Accept Invitation
                  </Button>
                </Link>
                <Link
                  to={`/register?redirect=${encodeURIComponent(`/join?token=${token}`)}`}
                  className="block"
                >
                  <Button variant="secondary" size="md" className="w-full justify-center" leftIcon={UserPlus}>
                    Create Account to Join
                  </Button>
                </Link>
                <p className="text-[11px] text-slate-400">
                  You'll be automatically enrolled into this workspace upon sign-in.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
