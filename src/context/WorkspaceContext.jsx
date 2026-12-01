import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const WorkspaceContext = createContext(null);

// persistChoice={false} (used by the tutorial) means: never read or write the saved "active workspace" of the browser
export const WorkspaceProvider = ({ children, persistChoice = true }) => {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [currentWorkspace, setCurrentWorkspace] = useState(null);
  const [loadingWorkspaces, setLoadingWorkspaces] = useState(true);
  const [members, setMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [invitations, setInvitations] = useState([]);
  const [loadingInvitations, setLoadingInvitations] = useState(false);

  // Fetch workspaces for current user
  const fetchWorkspaces = useCallback(async () => {
    if (!user) {
      setWorkspaces([]);
      setCurrentWorkspace(null);
      setLoadingWorkspaces(false);
      return;
    }

    try {
      setLoadingWorkspaces(true);
      const res = await api.get('/workspaces');
      const wsList = res.data.data.workspaces || [];
      setWorkspaces(wsList);

      // Restore active workspace from localStorage or pick the first one
      const savedId = persistChoice ? localStorage.getItem('taskflow_active_workspace_id') : null;
      const found = wsList.find((w) => w._id === savedId);

      if (found) {
        setCurrentWorkspace(found);
      } else if (wsList.length > 0) {
        setCurrentWorkspace(wsList[0]);
        if (persistChoice) localStorage.setItem('taskflow_active_workspace_id', wsList[0]._id);
      } else {
        setCurrentWorkspace(null);
      }
    } catch (err) {
      console.error('Error fetching workspaces:', err);
    } finally {
      setLoadingWorkspaces(false);
    }
  }, [user, persistChoice]);

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  // Switch workspace
  const switchWorkspace = (ws) => {
    setCurrentWorkspace(ws);
    if (ws?._id && persistChoice) {
      localStorage.setItem('taskflow_active_workspace_id', ws._id);
    }
  };

  // Prepend or add workspace (used for real-time live sync for SuperAdmin)
  const addWorkspace = useCallback((newWs) => {
    if (!newWs || !newWs._id) return;
    setWorkspaces((prev) => {
      if (prev.some((w) => w._id === newWs._id)) return prev;
      return [newWs, ...prev];
    });
  }, []);

  // Fetch members of current workspace
  const fetchMembers = useCallback(async () => {
    if (!currentWorkspace?._id) {
      setMembers([]);
      return;
    }

    try {
      setLoadingMembers(true);
      const res = await api.get(`/workspaces/${currentWorkspace._id}/members`);
      setMembers(res.data.data.members || []);
    } catch (err) {
      console.error('Error fetching workspace members:', err);
    } finally {
      setLoadingMembers(false);
    }
  }, [currentWorkspace?._id]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // Fetch pending invitations of current workspace
  const fetchInvitations = useCallback(async () => {
    if (!currentWorkspace?._id) {
      setInvitations([]);
      return;
    }

    try {
      setLoadingInvitations(true);
      const res = await api.get(`/workspaces/${currentWorkspace._id}/invitations`);
      setInvitations(res.data.data.invitations || []);
    } catch (err) {
      console.error('Error fetching workspace invitations:', err);
    } finally {
      setLoadingInvitations(false);
    }
  }, [currentWorkspace?._id]);

  useEffect(() => {
    fetchInvitations();
  }, [fetchInvitations]);

  // Create new workspace
  const createWorkspace = async (name, description) => {
    if (user?.isSuperAdmin) {
      return { success: false, message: 'Super Admin cannot create workspaces. Super Admin is in read-only observation mode.' };
    }
    if (user?.accountType === 'member') {
      return { success: false, message: 'Team Member accounts cannot create workspaces. Please ask a Workspace Owner to invite you.' };
    }
    try {
      const res = await api.post('/workspaces', { name, description });
      const newWs = res.data.data.workspace;
      setWorkspaces((prev) => [newWs, ...prev]);
      switchWorkspace(newWs);
      return { success: true, workspace: newWs };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create workspace';
      return { success: false, message };
    }
  };

  // Update workspace
  const updateWorkspace = async (id, data) => {
    if (user?.isSuperAdmin) {
      return { success: false, message: 'Super Admin cannot modify workspaces.' };
    }
    try {
      const res = await api.patch(`/workspaces/${id}`, data);
      const updated = res.data.data.workspace;
      setWorkspaces((prev) =>
        prev.map((w) => (w._id === id ? { ...w, ...updated } : w))
      );
      if (currentWorkspace?._id === id) {
        setCurrentWorkspace((prev) => ({ ...prev, ...updated }));
      }
      return { success: true, workspace: updated };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update workspace';
      return { success: false, message };
    }
  };

  // Delete workspace
  const deleteWorkspace = async (id) => {
    if (user?.isSuperAdmin) {
      return { success: false, message: 'Super Admin cannot delete workspaces.' };
    }
    try {
      await api.delete(`/workspaces/${id}`);
      const remaining = workspaces.filter((w) => w._id !== id);
      setWorkspaces(remaining);
      if (currentWorkspace?._id === id) {
        switchWorkspace(remaining[0] || null);
      }
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to delete workspace';
      return { success: false, message };
    }
  };

  // Invite or Add Member (Zero-privacy leak: adds directly if registered, creates pending invite if not)
  const inviteByEmail = async (email, role = 'member') => {
    if (user?.isSuperAdmin) {
      return { success: false, message: 'Super Admin cannot add workspace members.' };
    }
    if (!currentWorkspace?._id) return { success: false, message: 'No active workspace' };
    try {
      const res = await api.post(`/workspaces/${currentWorkspace._id}/invitations`, {
        email,
        role,
      });
      const data = res.data.data;
      if (data.status === 'added' && data.membership) {
        setMembers((prev) => [...prev, data.membership]);
        return {
          success: true,
          status: 'added',
          message: res.data.message || 'Member added directly to workspace',
          member: data.membership,
        };
      } else if (data.invitation) {
        setInvitations((prev) => [data.invitation, ...prev.filter((i) => i._id !== data.invitation._id)]);
        return {
          success: true,
          status: data.status,
          message: res.data.message || 'Invitation created successfully',
          invitation: data.invitation,
        };
      }
      return { success: true, message: res.data.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to process invitation';
      return { success: false, message };
    }
  };

  // Add member (alias for inviteByEmail for seamless backwards compatibility)
  const addMember = async (email, role = 'member') => {
    return inviteByEmail(email, role);
  };

  // Generate or retrieve shareable workspace join link
  const getInviteLink = async () => {
    if (user?.isSuperAdmin) {
      return { success: false, message: 'Super Admin cannot generate workspace invite links.' };
    }
    if (!currentWorkspace?._id) return { success: false, message: 'No active workspace' };
    try {
      const res = await api.post(`/workspaces/${currentWorkspace._id}/invite-link`);
      const { token, expiresAt, role } = res.data.data;
      const joinUrl = `${window.location.origin}/join?token=${token}`;
      return { success: true, token, expiresAt, role, url: joinUrl };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to generate invite link';
      return { success: false, message };
    }
  };

  // Revoke a pending invitation
  const revokeInvite = async (invitationId) => {
    if (user?.isSuperAdmin) {
      return { success: false, message: 'Super Admin cannot revoke invitations.' };
    }
    if (!currentWorkspace?._id) return { success: false, message: 'No active workspace' };
    try {
      await api.delete(`/workspaces/${currentWorkspace._id}/invitations/${invitationId}`);
      setInvitations((prev) => prev.filter((i) => i._id !== invitationId));
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to revoke invitation';
      return { success: false, message };
    }
  };

  // Update member role
  const updateMemberRole = async (userId, role) => {
    if (user?.isSuperAdmin) {
      return { success: false, message: 'Super Admin cannot modify member roles.' };
    }
    if (!currentWorkspace?._id) return { success: false, message: 'No active workspace' };
    try {
      await api.patch(`/workspaces/${currentWorkspace._id}/members/${userId}`, {
        role,
      });
      setMembers((prev) =>
        prev.map((m) =>
          m.user._id === userId ? { ...m, role } : m
        )
      );
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to update member role';
      return { success: false, message };
    }
  };

  // Remove member
  const removeMember = async (userId) => {
    if (user?.isSuperAdmin) {
      return { success: false, message: 'Super Admin cannot remove members.' };
    }
    if (!currentWorkspace?._id) return { success: false, message: 'No active workspace' };
    try {
      await api.delete(`/workspaces/${currentWorkspace._id}/members/${userId}`);
      setMembers((prev) => prev.filter((m) => m.user._id !== userId));
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to remove member';
      return { success: false, message };
    }
  };

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        currentWorkspace,
        loadingWorkspaces,
        members,
        loadingMembers,
        invitations,
        loadingInvitations,
        switchWorkspace,
        addWorkspace,
        fetchWorkspaces,
        createWorkspace,
        updateWorkspace,
        deleteWorkspace,
        fetchMembers,
        fetchInvitations,
        addMember,
        inviteByEmail,
        getInviteLink,
        revokeInvite,
        updateMemberRole,
        removeMember,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
};

export default WorkspaceContext;
