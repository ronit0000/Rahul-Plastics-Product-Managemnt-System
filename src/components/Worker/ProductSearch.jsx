import { useState, useEffect, useCallback } from 'react'
import { Search, Filter, Download, FileSpreadsheet } from 'lucide-react'
import { searchProducts, getAllProducts } from '@services/product'
import { getActiveCompanies } from '@services/company'
import { LoadingSpinner } from '@components/Common/LoadingSpinner'
import { formatDate, formatCurrency } from '@utils/formatters'
import { exportToExcel, exportToPDF } from '@utils/exportHelpers'
import { PAGINATION_OPTIONS } from '@utils/constants'

const ProductSearch = () => {
  const [products, setProducts] = useState([])
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCompany, setSelectedCompany] = useState('')
  const [pageSize, setPageSize] = useState(20)
  const [currentPage, setCurrentPage] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchCompanies()
    fetchProducts()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm || selectedCompany) {
        performSearch()
      } else {
        fetchProducts()
      }
    }, 500) // Debounce search

    return () => clearTimeout(timer)
  }, [searchTerm, selectedCompany])

  const fetchCompanies = async () => {
    try {
      const result = await getActiveCompanies()
      if (result.success) {
        setCompanies(result.data || [])
      } else {
        console.error('Failed to fetch companies:', result.error)
        setCompanies([])
      }
    } catch (err) {
      console.error('Failed to fetch companies:', err)
      setCompanies([]) // Set empty array on error
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const result = await getAllProducts()
      if (result.success) {
        setProducts(result.data || [])
        setError('')
      } else {
        setError(result.error || 'Failed to fetch products')
        setProducts([])
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch products')
      setProducts([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  const performSearch = async () => {
    try {
      setLoading(true)
      const result = await searchProducts(
        searchTerm,
        selectedCompany || null
      )
      if (result.success) {
        setProducts(result.data || [])
        setCurrentPage(1)
        setError('')
      } else {
        setError(result.error || 'Failed to search products')
        setProducts([])
      }
    } catch (err) {
      setError(err.message || 'Failed to search products')
      setProducts([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  // Pagination logic
  const productsArray = Array.isArray(products) ? products : []
  const totalPages = Math.ceil(productsArray.length / pageSize)
  const startIndex = (currentPage - 1) * pageSize
  const endIndex = startIndex + pageSize
  const currentProducts = productsArray.slice(startIndex, endIndex)

  const handlePageChange = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePageSizeChange = (size) => {
    setPageSize(size)
    setCurrentPage(1)
  }

  if (loading && products.length === 0) {
    return <LoadingSpinner />
  }

  const getCompanyName = (companyId) => {
    const company = companies.find(c => c.id === companyId)
    return company ? company.name : 'N/A'
  }

  const handleExportExcel = () => {
    const exportData = productsArray.map(product => ({
      'Company': product.companies?.name || 'N/A',
      'Product Name': product.name,
      'Variant': product.variant || '-',
      'Base Rate': product.base_rate,
      'GST %': product.gst_percentage,
      'After GST Rate': product.after_gst_rate,
      'Last Updated': formatDate(product.last_updated_at)
    }))

    exportToExcel(exportData, `Products_${new Date().toISOString().split('T')[0]}`, 'Products')
  }

  const handleExportPDF = () => {
    const columns = ['Company', 'Product Name', 'Variant', 'Base Rate', 'GST %', 'After GST']
    const pdfData = productsArray.map(product => [
      product.companies?.name || 'N/A',
      product.name,
      product.variant || '-',
      `₹${product.base_rate.toFixed(2)}`,
      `${product.gst_percentage}%`,
      `₹${product.after_gst_rate.toFixed(2)}`
    ])

    exportToPDF(columns, pdfData, `Products_${new Date().toISOString().split('T')[0]}`, 'Products Price List')
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Product Search</h1>
          <p className="text-gray-600 mt-1">Search for products and view latest rates</p>
        </div>
        {productsArray.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={handleExportExcel}
              className="btn-secondary flex items-center gap-2"
              title="Export to Excel"
            >
              <FileSpreadsheet size={18} />
              Excel
            </button>
            <button
              onClick={handleExportPDF}
              className="btn-secondary flex items-center gap-2"
              title="Export to PDF"
            >
              <Download size={18} />
              PDF
            </button>
          </div>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {/* Search and Filters */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search Input */}
        <div className="md:col-span-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by product name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Company Filter */}
        <div>
          <select
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
            className="input-field"
          >
            <option value="">All Companies</option>
            {Array.isArray(companies) && companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Info */}
      <div className="mb-4 flex justify-between items-center">
        <div className="text-sm text-gray-600">
          Showing {startIndex + 1} - {Math.min(endIndex, productsArray.length)} of {productsArray.length} products
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Show:</span>
          <select
            value={pageSize}
            onChange={(e) => handlePageSizeChange(Number(e.target.value))}
            className="input-field py-1"
          >
            {PAGINATION_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Grid (Mobile-friendly) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {currentProducts.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            No products found. Try adjusting your search criteria.
          </div>
        ) : (
          currentProducts.map((product) => (
            <div key={product.id} className="card hover:shadow-lg transition-shadow">
              {/* Company Name */}
              <div className="text-xs font-semibold text-primary-600 mb-2">
                {product.companies?.name}
              </div>

              {/* Product Name */}
              <h3 className="text-lg font-bold text-gray-900 mb-1">
                {product.name}
              </h3>

              {/* Variant */}
              {product.variant && (
                <div className="text-sm text-gray-600 mb-3">
                  Variant: {product.variant}
                </div>
              )}

              {/* Rates */}
              <div className="space-y-2 mb-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Base Rate:</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(product.base_rate)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">GST:</span>
                  <span className="font-semibold text-gray-900">
                    {product.gst_percentage}%
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                  <span className="text-gray-700 font-medium">After GST:</span>
                  <span className="text-lg font-bold text-primary-600">
                    {formatCurrency(product.after_gst_rate)}
                  </span>
                </div>
              </div>

              {/* Last Updated */}
              <div className="text-xs text-gray-500 text-right">
                Updated {formatDate(product.last_updated_at)}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          {[...Array(totalPages)].map((_, index) => {
            const page = index + 1
            // Show first, last, current, and adjacent pages
            if (
              page === 1 ||
              page === totalPages ||
              (page >= currentPage - 1 && page <= currentPage + 1)
            ) {
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${currentPage === page
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                    }`}
                >
                  {page}
                </button>
              )
            } else if (page === currentPage - 2 || page === currentPage + 2) {
              return <span key={page} className="px-2 py-2">...</span>
            }
            return null
          })}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default ProductSearch
