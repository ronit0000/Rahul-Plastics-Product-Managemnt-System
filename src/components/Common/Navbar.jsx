import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@context/AuthContext'
import { LogOut, User, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { APP_NAME } from '@utils/constants'

export const Navbar = () => {
  const { user, userRole, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = async () => {
    const result = await signOut()
    if (result.success) {
      navigate('/login')
    }
  }

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/dashboard" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">RP</span>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold text-gray-900">{APP_NAME}</h1>
                <p className="text-xs text-gray-500">
                  {userRole?.role === 'root' && 'Root User'}
                  {userRole?.role === 'admin' && 'Admin Panel'}
                  {userRole?.role === 'worker' && 'Worker Dashboard'}
                </p>
              </div>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            {user && (
              <>
                <div className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-gray-100">
                  <User size={18} className="text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">{user.email}</span>
                  <span className="ml-2 px-2 py-1 text-xs font-semibold rounded bg-primary-100 text-primary-800">
                    {userRole?.role?.toUpperCase()}
                  </span>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-4 space-y-3">
            {user && (
              <>
                <div className="flex items-center space-x-2 p-3 rounded-lg bg-gray-100">
                  <User size={18} className="text-gray-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700">{user.email}</p>
                    <span className="inline-block mt-1 px-2 py-1 text-xs font-semibold rounded bg-primary-100 text-primary-800">
                      {userRole?.role?.toUpperCase()}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
