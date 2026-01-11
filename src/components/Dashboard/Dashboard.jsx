import { useAuth } from '@context/AuthContext'
import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { 
  Building2, 
  Users, 
  Package, 
  FileText, 
  UserCog, 
  ClipboardList,
  Search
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

  // Fetch stats for admin/root
  useEffect(() => {
    const fetchStats = async () => {
      if (isRoot() || isAdmin()) {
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
  }, [isRoot, isAdmin])

  // Debug logging
  console.log('Dashboard Debug:', { 
    userRole, 
    isRoot: isRoot(), 
    isAdmin: isAdmin(), 
    isWorker: isWorker(),
    user: user?.email 
  })

  const adminCards = [
    {
      title: 'Company Management',
      description: 'Manage all companies',
      icon: Building2,
      link: '/companies',
      color: 'bg-blue-500',
      visible: isRoot() || isAdmin()
    },
    {
      title: 'Vendor Management',
      description: 'Manage vendor information',
      icon: Users,
      link: '/vendors',
      color: 'bg-green-500',
      visible: isRoot() || isAdmin()
    },
    {
      title: 'Product Master',
      description: 'Manage product catalog & rates',
      icon: Package,
      link: '/products',
      color: 'bg-purple-500',
      visible: isRoot() || isAdmin()
    },
    {
      title: 'Invoice Management',
      description: 'Create and manage invoices',
      icon: FileText,
      link: '/invoices',
      color: 'bg-orange-500',
      visible: isRoot() || isAdmin()
    },
    {
      title: 'User Management',
      description: 'Manage users and permissions',
      icon: UserCog,
      link: '/users',
      color: 'bg-red-500',
      visible: isRoot() || isAdmin()
    },
    {
      title: 'Audit Logs',
      description: 'View system activity logs',
      icon: ClipboardList,
      link: '/audit-logs',
      color: 'bg-indigo-500',
      visible: isRoot()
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
    }
  ]

  // Show only product search for workers, all cards for admin/root
  const visibleCards = isWorker() 
    ? workerCards 
    : [...adminCards.filter(card => card.visible), ...workerCards]

  console.log('Visible Cards:', visibleCards.length, visibleCards.map(c => c.title))

  return (
    <div className="p-6">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {user?.email}!
        </h1>
        <p className="text-gray-600 mt-2">
          {isRoot() && 'You have full system access as Root Administrator'}
          {isAdmin() && 'Manage your company data and operations'}
          {isWorker() && 'Search for product information and rates'}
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
      {(isRoot() || isAdmin()) && (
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
