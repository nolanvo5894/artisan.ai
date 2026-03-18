'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export type Role = 'customer' | 'owner' | null;

interface RoleContextValue {
  role: Role;
  setRole: (role: Role) => void;
  clearRole: () => void;
}

const RoleContext = createContext<RoleContextValue>({
  role: null,
  setRole: () => {},
  clearRole: () => {},
});

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('user_role') as Role;
    if (stored === 'customer' || stored === 'owner') {
      setRoleState(stored);
    }
    setHydrated(true);
  }, []);

  const setRole = (r: Role) => {
    setRoleState(r);
    if (r) {
      localStorage.setItem('user_role', r);
    } else {
      localStorage.removeItem('user_role');
    }
  };

  const clearRole = () => {
    setRoleState(null);
    localStorage.removeItem('user_role');
  };

  // Prevent flash of wrong UI during hydration
  if (!hydrated) {
    return null;
  }

  return (
    <RoleContext.Provider value={{ role, setRole, clearRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
