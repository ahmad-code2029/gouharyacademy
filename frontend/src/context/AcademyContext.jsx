import { createContext, useContext } from 'react';
import { getAcademy } from '../services/api.js';
import { useApi } from '../hooks/useApi.js';

const AcademyContext = createContext({ academy: null, announcements: [], loading: true, error: null });

/** Loads GET /api/academy once and shares it with the navbar, footer and pages. */
export function AcademyProvider({ children }) {
  const { data, loading, error, reload } = useApi((opts) => getAcademy(opts), []);
  return (
    <AcademyContext.Provider
      value={{
        academy: data?.academy ?? null,
        announcements: data?.announcements ?? [],
        loading,
        error,
        reload,
      }}
    >
      {children}
    </AcademyContext.Provider>
  );
}

export const useAcademy = () => useContext(AcademyContext);
