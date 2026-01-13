import { useState, useEffect } from 'react'
import { useAuth } from '@context/AuthContext'
import { 
  getAllProducts, 
  deleteProduct
} from '@services/product'
import { getActiveCompanies } from '@services/company'
import { exportProductsToExcel } from '@services/export'
import { LoadingSpinner } from '@components/Common/LoadingSpinner'
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2,
  Filter,
  Download,
  History
} from 'lucide-react'
import ProductModal from './ProductModal'

const ProductMaster = () => {
  const { isRoot, isAdmin } = useAuth()
  
  // State management
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  // Modal state
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  
  // Filter state
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCompany, setSelectedCompany] = useState('')
  
  useEffect(() => {
    fetchProducts()
    fetchCompanies()
  }, [])
  
  // Filter products whenever search or filters change
  useEffect(() => {
    const productsArray = Array.isArray(products) ? products : []
    let filtered = [...productsArray]
    
    // Text search
    if (searchTerm.trim()) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.variant && product.variant.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    }
    
    // Company filter
    if (selectedCompany) {
      filtered = filtered.filter(product => 
        product.company_id === selectedCompany
      )
    }
    
    setFilteredProducts(filtered)
  }, [searchTerm, selectedCompany, products])
  
  const fetchProducts = async () => {
    try {
      setLoading(true)
      const result = await getAllProducts()
      if (result.success) {
        const data = result.data || []
        setProducts(Array.isArray(data) ? data : [])
        setFilteredProducts(Array.isArray(data) ? data : [])
        setError('')
      } else {
        setError(result.error || 'Failed to fetch products')
        setProducts([])
        setFilteredProducts([])
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch products')
      setProducts([])
      setFilteredProducts([])
    } finally {
      setLoading(false)
    }
  }
  
  const fetchCompanies = async () => {
    try {
      const result = await getActiveCompanies()
      if (result.success) {
        setCompanies(result.data || [])
      }
    } catch (err) {
      console.error('Failed to fetch companies:', err)
    }
  }
  
  const handleAddProduct = () => {
    setEditingProduct(null)
    setShowModal(true)
  }
  
  const handleEditProduct = (product) => {
    setEditingProduct(product)
    setShowModal(true)
  }
  
  const handleSaveProduct = async () => {
    // This will be called from the modal
    setShowModal(false)
    await fetchProducts()
    setSuccess('Product saved successfully!')
    setTimeout(() => setSuccess(''), 3000)
  }
  
  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Are you sure you want to delete "${product.name}"?`)) {
      return
    }
    
    try {
      const result = await deleteProduct(product.id)
      if (result.success) {
        setSuccess('Product deleted successfully!')
        fetchProducts()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(result.error || 'Failed to delete product')
        setTimeout(() => setError(''), 3000)
      }
    } catch (err) {
      setError(err.message || 'Failed to delete product')
      setTimeout(() => setError(''), 3000)
    }
  }
  
  const handleExport = () => {
    try {
      const companyName = selectedCompany 
        ? companies.find(c => c.id === selectedCompany)?.name 
        : 'All_Companies'
      exportProductsToExcel(filteredProducts, companyName)
      setSuccess('Products exported successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to export products')
      setTimeout(() => setError(''), 3000)
    }
  }
  
  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCompany('')
  }
  
  const getCompanyName = (companyId) => {
    const company = companies.find(c => c.id === companyId)
    return company ? company.name : 'N/A'
  }
  
  if (loading) {
    return <LoadingSpinner />
  }
  
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Product Master</h1>
          <p className="text-gray-600 mt-1">Manage product catalog and rates</p>
        </div>
        {(isRoot() || isAdmin()) && (
          <div className="flex gap-2">
            <button
              onClick={handleExport}
              className="btn-secondary flex items-center gap-2"
              disabled={filteredProducts.length === 0}
            >
              <Download size={20} />
              Export
            </button>
            <button
              onClick={handleAddProduct}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={20} />
              Add Product
            </button>
          </div>
        )}
      </div>
      
      {/* Alerts */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
          {success}
        </div>
      )}
      
      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search Products
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by product name or variant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          
          {/* Company Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company
            </label>
            <select
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="input-field"
            >
              <option value="">All Companies</option>
              {companies.map(company => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {/* Clear Filters */}
        {(searchTerm || selectedCompany) && (
          <div className="mt-4">
            <button
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <Filter size={16} />
              Clear all filters
            </button>
          </div>
        )}
      </div>
      
      {/* Results Count */}
      <div className="mb-4 text-sm text-gray-600">
        Showing {filteredProducts.length} of {products.length} products
      </div>
      
      {/* Products Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Base Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  GST %
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Final Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Updated By
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    {searchTerm || selectedCompany
                      ? 'No products found matching your filters.'
                      : 'No products found. Click "Add Product" to create one.'}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {product.name}
                      </div>
                      {product.variant && (
                        <div className="text-sm text-gray-500">
                          {product.variant}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getCompanyName(product.company_id)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{product.base_rate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {product.gst_percentage}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      ₹{product.after_gst_rate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {product.users?.email || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditProduct(product)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit product"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => {/* TODO: Price history */}}
                          className="text-purple-600 hover:text-purple-900"
                          title="View price history"
                        >
                          <History size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete product"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Product Modal */}
      {showModal && (
        <ProductModal
          product={editingProduct}
          companies={companies}
          onClose={() => setShowModal(false)}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  )
}

export default ProductMaster
