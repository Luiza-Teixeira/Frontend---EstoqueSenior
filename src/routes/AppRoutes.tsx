import {
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import { AppLayout } from '../components/layout/AppLayout';
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';
import { ResetPasswordPage } from '../features/auth/pages/ResetPasswordPage';
import { HistoryPage } from '../features/history/pages/HistoryPage';
import { HomePage } from '../features/home/pages/HomePage';
import { SettingsPage } from '../features/preferences/pages/SettingsPage';
import { ProductFormPage } from '../features/products/pages/ProductFormPage';
import { ProductsPage } from '../features/products/pages/ProductsPage';
import { ProtectedRoute } from './ProtectedRoute';
import { SalesPage } from '../features/sales/pages/SalesPage';
import { NewSalePage } from '../features/sales/pages/NewSalePage';
import { InventoryPage } from '../features/inventory/pages/InventoryPage';
import { InventoryMovementPage } from '../features/inventory/pages/InventoryMovementPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<RegisterPage />} />
      <Route path="/esqueci-senha" element={<ForgotPasswordPage />} />
      <Route path="/redefinir-senha" element={<ResetPasswordPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />

          <Route path="/produtos" element={<ProductsPage />} />
          <Route path="/produtos/novo" element={<ProductFormPage />} />
          <Route path="/produtos/:id/editar" element={<ProductFormPage />} />

          <Route path="/estoque" element={<InventoryPage />} />
          <Route path="/estoque/entrada" element={<InventoryMovementPage />} />
          <Route path="/estoque/ajuste" element={<Navigate to="/estoque" replace />} />

        <Route path="/vendas" 
          element={<SalesPage />} />

          <Route path="/vendas/nova" element={<NewSalePage />} />

          <Route path="/historico" element={<HistoryPage />} />

          <Route path="/configuracoes" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}