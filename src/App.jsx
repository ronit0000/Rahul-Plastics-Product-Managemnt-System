import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@context/AuthContext'
import { LoginPage } from '@components/Auth/LoginPage'
import { ProtectedRoute } from '@components/Auth/ProtectedRoute'
import { Navbar } from '@components/Common/Navbar'
import Dashboard from '@components/Dashboard/Dashboard'
import CompanyManagement from '@components/Admin/CompanyManagement'
import VendorManagement from '@components/Admin/VendorManagement'
import ProductMaster from '@components/Admin/ProductMaster'
import InvoiceManagement from '@components/Admin/InvoiceManagement'
import ProductSearch from '@components/Worker/ProductSearch'
import UserManagement from '@components/Admin/UserManagement'
import TransportManagement from '@components/Admin/TransportManagement'
import ReceiptEntry from '@components/Worker/ReceiptEntry'
import ReceiptList from '@components/Worker/ReceiptList'
import ReceiptVerificationList from '@components/Admin/ReceiptVerificationList'
import VerificationForm from '@components/Admin/VerificationForm'

// Layout wrapper with Navbar
const MainLayout = ({ children }) => (
  <div className="min-h-screen bg-gray-50">
    <Navbar />
    <main className="pt-16">
      {children}
    </main>
  </div>
)


const Unauthorized = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-red-600 mb-4">Unauthorized Access</h1>
      <p className="text-gray-600 mb-6">You don't have permission to access this page.</p>
      <a href="/dashboard" className="btn-primary">Go to Dashboard</a>
    </div>
  </div>
)

// Placeholder for coming soon pages
const ComingSoon = ({ title }) => (
  <div className="p-6">
    <div className="max-w-2xl mx-auto text-center mt-20">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">{title}</h1>
      <p className="text-gray-600 mb-8">This feature is currently under development and will be available soon.</p>
      <a href="/dashboard" className="btn-primary">Back to Dashboard</a>
    </div>
  </div>
)

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Dashboard />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/companies"
            element={
              <ProtectedRoute allowedRoles={['root', 'admin', 'owner']}>
                <MainLayout>
                  <CompanyManagement />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/vendors"
            element={
              <ProtectedRoute allowedRoles={['root', 'admin', 'owner']}>
                <MainLayout>
                  <VendorManagement />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/product-search"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <ProductSearch />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/products"
            element={
              <ProtectedRoute allowedRoles={['root', 'admin', 'owner']}>
                <MainLayout>
                  <ProductMaster />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/invoices"
            element={
              <ProtectedRoute allowedRoles={['root', 'admin', 'owner']}>
                <MainLayout>
                  <InvoiceManagement />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={['root', 'owner']}>
                <MainLayout>
                  <UserManagement />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/transports"
            element={
              <ProtectedRoute allowedRoles={['root', 'admin', 'owner']}>
                <MainLayout>
                  <TransportManagement />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/receipts"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <ReceiptList />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/receipts/new"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <ReceiptEntry />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/receipts/:receiptId/edit"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <ReceiptEntry />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/receipts/verify"
            element={
              <ProtectedRoute allowedRoles={['root', 'admin', 'owner']}>
                <MainLayout>
                  <ReceiptVerificationList />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/receipts/verify/:receiptId"
            element={
              <ProtectedRoute allowedRoles={['root', 'admin', 'owner']}>
                <MainLayout>
                  <VerificationForm />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/receipts/:receiptId/verify"
            element={
              <ProtectedRoute allowedRoles={['root', 'admin', 'owner']}>
                <MainLayout>
                  <VerificationForm />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/audit-logs"
            element={
              <ProtectedRoute allowedRoles={['root']}>
                <MainLayout>
                  <ComingSoon title="Audit Logs" />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Default Route */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App
