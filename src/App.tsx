import { BrowserRouter } from 'react-router-dom';

import { AccessibilityPreferencesProvider } from './context/AccessibilityPreferencesProvider';
import { AuthProvider } from './context/AuthProvider';
import { InterfaceModeProvider } from './context/InterfaceModeProvider';
import { AppRoutes } from './routes/AppRoutes';

import './styles/feature-colors.css';

function App() {
  return (
    <AccessibilityPreferencesProvider>
      <InterfaceModeProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AuthProvider>
      </InterfaceModeProvider>
    </AccessibilityPreferencesProvider>
  );
}

export default App;