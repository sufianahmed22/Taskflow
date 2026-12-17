import { useAuth } from '../context/AuthContext';
import { useDemo } from '../context/DemoContext';
import { useBillingStatus } from './useBilling';

// What the plan allows in the CURRENT workspace. `known` is false in the tutorial or when the server
// could not be asked; pages then keep their old, simpler behaviour.
export const useWorkspaceLimits = (workspaceId) => {
  const { user } = useAuth();
  const { active: demo } = useDemo();
  const off = demo || !user || user.isSuperAdmin || user.isSiteOwner;
  const { data } = useBillingStatus(workspaceId, !off);
  return {
    known: Boolean(data),
    planName: data?.planName || '',
    maxProjects: data?.limits?.activeProjects ?? null,
    maxPeople: data?.limits?.members ?? null,
    people: data?.usage?.people ?? 0,
  };
};
