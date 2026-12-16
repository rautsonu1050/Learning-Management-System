import { BrowserRouter } from 'react-router-dom';
import AgentWidget from '@/components/agent/AgentWidget';
import { AuthProvider } from '@/context/AuthContext';
import AppRoutes from '@/routes/AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <AgentWidget />
      </AuthProvider>
    </BrowserRouter>
  );
}