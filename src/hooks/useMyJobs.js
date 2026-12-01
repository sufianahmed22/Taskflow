import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { detectJobs, countSupervisedProjects } from '../utils/jobs';

// Works out the current person's jobs in the current workspace.
// The project list is only requested when `enabled` is true (the help panel asks only when opened).
export const useMyJobs = ({ enabled = true } = {}) => {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);

  const workspaceId = currentWorkspace?._id;
  const needsProjects = enabled && Boolean(user) && !user.isSuperAdmin && Boolean(workspaceId);

  useEffect(() => {
    if (!needsProjects) {
      setProjects([]);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    api
      .get(`/workspaces/${workspaceId}/projects`)
      .then((res) => {
        if (!cancelled) setProjects(res.data?.data?.projects || []);
      })
      .catch(() => {
        if (!cancelled) setProjects([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [needsProjects, workspaceId]);

  const role = currentWorkspace?.role;
  const jobs = useMemo(() => detectJobs({ user, role, projects }), [user, role, projects]);
  const supervisedCount = useMemo(() => countSupervisedProjects(projects, user?._id), [projects, user?._id]);

  return { jobs, loading, supervisedCount, projectCount: projects.length, role };
};
