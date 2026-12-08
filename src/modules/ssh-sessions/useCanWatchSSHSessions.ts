import { useLoggedInUser } from "@/contexts/UsersProvider";
import { Role } from "@/interfaces/User";


const viewerRoles = new Set<string>([Role.Owner, Role.Admin, Role.Auditor]);

export function useCanWatchSSHSessions(): boolean {
  const { loggedInUser } = useLoggedInUser();
  return !!loggedInUser && viewerRoles.has(loggedInUser.role);
}
