import { useAuth } from '@context/AuthContext'
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import {
  Building2,
  Users,
  Truck,
  Package,
  FileText,
  ClipboardList,
  Search,
  ClipboardCheck,
  UserCog
} from 'lucide-react'
import { getAllCompanies } from '@services/company'
import { getAllVendors } from '@services/vendor'
import { getAllProducts } from '@services/product'
import { getAllInvoices } from '@services/invoice'

const Dashboard = () => {
  const { user, userRole, isRoot, isAdmin, isWorker } = useAuth()
  const [stats, setStats] = useState({
    companies: 0,
    vendors: 0,
    products: 0,
    invoices: 0
  })

  // Store role checks in variables to prevent infinite loop
  const isRootUser = isRoot()
  const isAdminUser = isAdmin()
  const isWorkerUser = isWorker()
  const isOwnerUser = userRole?.role === 'owner'

  // Fetch stats for admin/root/owner
  useEffect(() => {
    const fetchStats = async () => {
      if (isRootUser || isAdminUser || isOwnerUser) {
        try {
          const [companiesResult, vendorsResult, productsResult, invoicesResult] = await Promise.all([
            getAllCompanies(),
            getAllVendors(),
            getAllProducts(),
            getAllInvoices()
          ])

          setStats({
            companies: companiesResult.success ? (companiesResult.data?.length || 0) : 0,
            vendors: vendorsResult.success ? (vendorsResult.data?.length || 0) : 0,
            products: productsResult.success ? (productsResult.data?.length || 0) : 0,
            invoices: invoicesResult.success ? (invoicesResult.data?.length || 0) : 0
          })
        } catch (error) {
          console.error('Failed to fetch dashboard stats:', error)
        }
      }
    }

    fetchStats()
  }, [isRootUser, isAdminUser, isOwnerUser])

  const adminCards = [
    {
      title: 'Company Management',
      description: 'Manage all companies',
      icon: Building2,
      link: '/companies',
      color: 'bg-blue-500',
      visible: isRootUser || isOwnerUser || isAdminUser
    },
    {
      title: 'Product Management',
      description: 'Manage products and pricing',
      icon: Package,
      link: '/products',
      color: 'bg-pink-500',
      visible: isRootUser || isOwnerUser || isAdminUser
    },
    {
      title: 'User Management',
      description: 'Manage users and permissions',
      icon: UserCog,
      link: '/users',
      color: 'bg-purple-500',
      visible: isRootUser || isOwnerUser
    },
    {
      title: 'Transport Management',
      description: 'Manage transport services',
      icon: Truck,
      link: '/transports',
      color: 'bg-teal-500',
      visible: isRootUser || isOwnerUser || isAdminUser
    },
    {
      title: 'Verify Receipts',
      description: 'Review and verify incoming stock',
      icon: ClipboardCheck,
      link: '/receipts/verify',
      color: 'bg-green-600',
      visible: isRootUser || isOwnerUser || isAdminUser
    },
    {
      title: 'Invoice Management',
      description: 'Create and manage invoices',
      icon: FileText,
      link: '/invoices',
      color: 'bg-orange-500',
      visible: isRootUser || isOwnerUser || isAdminUser
    }
  ]

  const workerCards = [
    {
      title: 'Search Products',
      description: 'Find product rates instantly',
      icon: Search,
      link: '/product-search',
      color: 'bg-teal-500',
      visible: true // Everyone can search products
    },
    {
      title: 'Product Receipts',
      description: 'Record incoming stock from transport',
      icon: ClipboardList,
      link: '/receipts',
      color: 'bg-blue-600',
      visible: true
    }
  ]

  // Show only product search for workers, essential cards for admin/root
  const visibleCards = isWorkerUser
    ? workerCards
    : [...adminCards.filter(card => card.visible), ...workerCards]

  return (
    <div className="p-6">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {user?.email}!
        </h1>
        <p className="text-gray-600 mt-2">
          {isRootUser && 'You have full system access as Root Administrator'}
          {isOwnerUser && !isRootUser && 'You have full system access as Owner'}
          {isAdminUser && !isRootUser && !isOwnerUser && 'Manage your company data and operations'}
          {isWorkerUser && 'Search for product information and rates'}
        </p>
      </div>

      {/* Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleCards.map((card) => (
          <Link
            key={card.link}
            to={card.link}
            className="card hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex items-start">
              <div className={`${card.color} p-3 rounded-lg text-white mr-4`}>
                <card.icon size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {card.title}
                </h3>
                <p className="text-sm text-gray-600">
                  {card.description}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Stats (for admins) */}
      {(isRootUser || isAdminUser || isOwnerUser) && (
        <div className="mt-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="card">
              <div className="text-sm text-gray-600">Total Companies</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">{stats.companies}</div>
            </div>
            <div className="card">
              <div className="text-sm text-gray-600">Total Vendors</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">{stats.vendors}</div>
            </div>
            <div className="card">
              <div className="text-sm text-gray-600">Total Products</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">{stats.products}</div>
            </div>
            <div className="card">
              <div className="text-sm text-gray-600">Total Invoices</div>
              <div className="text-2xl font-bold text-gray-900 mt-1">{stats.invoices}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Dashboard
