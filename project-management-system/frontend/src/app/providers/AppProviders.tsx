import type { ReactNode } from 'react';

import QueryProvider from './QueryProvider';
import { AuthProvider } from '../../features/auth/context/AuthContext';

interface AppProvidersProps {
  children: ReactNode;
}

function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
    </QueryProvider>
  );
}

export default AppProviders;