import { useState, useEffect } from 'react'
import { useAuth } from '@context/AuthContext'
import { 
  getAllInvoices, 
  deleteInvoice
} from '@services/invoice'
import { getActiveCompanies } from '@services/company'
import { LoadingSpinner } from '@components/Common/LoadingSpinner'
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2,
  Eye,
  Filter
} from 'lucide-react'
import InvoiceModal from './InvoiceModal'
import InvoiceViewModal from './InvoiceViewModal'

const InvoiceManagement = () => {
  const { isRoot, isAdmin } = useAuth()
  
  // State management
  const [invoices, setInvoices] = useState([])
  const [filteredInvoices, setFilteredInvoices] = useState([])
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  // Modal state
  const [showModal, setShowModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState(null)
  const [viewingInvoice, setViewingInvoice] = useState(null)
  
  // Filter state
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCompany, setSelectedCompany] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  
  useEffect(() => {
    fetchInvoices()
    fetchCompanies()
  }, [])
  
  // Filter invoices whenever search or filters change
  useEffect(() => {
    const invoicesArray = Array.isArray(invoices) ? invoices : []
    let filtered = [...invoicesArray]
    
    // Text search (invoice number or vendor)
    if (searchTerm.trim()) {
      filtered = filtered.filter(invoice =>
        invoice.vendor_invoice_number.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    // Company filter
    if (selectedCompany) {
      filtered = filtered.filter(invoice => 
        invoice.company_id === selectedCompany
      )
    }
    
    // Date range filter
    if (dateFrom) {
      filtered = filtered.filter(invoice => 
        new Date(invoice.invoice_date) >= new Date(dateFrom)
      )
    }
    if (dateTo) {
      filtered = filtered.filter(invoice => 
        new Date(invoice.invoice_date) <= new Date(dateTo)
      )
    }
    
    setFilteredInvoices(filtered)
  }, [searchTerm, selectedCompany, dateFrom, dateTo, invoices])
  
  const fetchInvoices = async () => {
    try {
      setLoading(true)
      const result = await getAllInvoices()
      if (result.success) {
        const data = result.data || []
        setInvoices(Array.isArray(data) ? data : [])
        setFilteredInvoices(Array.isArray(data) ? data : [])
        setError('')
      } else {
        setError(result.error || 'Failed to fetch invoices')
        setInvoices([])
        setFilteredInvoices([])
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch invoices')
      setInvoices([])
      setFilteredInvoices([])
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
  
  const handleAddInvoice = () => {
    setEditingInvoice(null)
    setShowModal(true)
  }
  
  const handleEditInvoice = (invoice) => {
    setEditingInvoice(invoice)
    setShowModal(true)
  }
  
  const handleViewInvoice = (invoice) => {
    setViewingInvoice(invoice)
    setShowViewModal(true)
  }
  
  const handleSaveInvoice = async () => {
    setShowModal(false)
    await fetchInvoices()
    setSuccess('Invoice saved successfully!')
    setTimeout(() => setSuccess(''), 3000)
  }
  
  const handleDeleteInvoice = async (invoice) => {
    if (!window.confirm(`Are you sure you want to delete invoice "${invoice.vendor_invoice_number}"?`)) {
      return
    }
    
    try {
      const result = await deleteInvoice(invoice.id)
      if (result.success) {
        setSuccess('Invoice deleted successfully!')
        fetchInvoices()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(result.error || 'Failed to delete invoice')
        setTimeout(() => setError(''), 3000)
      }
    } catch (err) {
      setError(err.message || 'Failed to delete invoice')
      setTimeout(() => setError(''), 3000)
    }
  }
  
  const clearFilters = () => {
    setSearchTerm('')
    setSelectedCompany('')
    setDateFrom('')
    setDateTo('')
  }
  
  const getCompanyName = (companyId) => {
    const company = companies.find(c => c.id === companyId)
    return company ? company.name : 'N/A'
  }
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }
  
  if (loading) {
    return <LoadingSpinner />
  }
  
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Invoice Management</h1>
          <p className="text-gray-600 mt-1">Create and manage vendor invoices</p>
        </div>
        {(isRoot() || isAdmin()) && (
          <div className="flex gap-2">
            <button
              onClick={handleAddInvoice}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={20} />
              Create Invoice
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search Invoice
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Invoice number..."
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
          
          {/* Date From */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              From Date
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="input-field"
            />
          </div>
          
          {/* Date To */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              To Date
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="input-field"
            />
          </div>
        </div>
        
        {/* Clear Filters */}
        {(searchTerm || selectedCompany || dateFrom || dateTo) && (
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
        Showing {filteredInvoices.length} of {invoices.length} invoices
      </div>
      
      {/* Invoices Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Invoice Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Changed By
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    {searchTerm || selectedCompany || selectedStatus !== 'all' || dateFrom || dateTo
                      ? 'No invoices found matching your filters.'
                      : 'No invoices found. Click "Create Invoice" to add one.'}
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {invoice.vendor_invoice_number}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getCompanyName(invoice.company_id)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {formatDate(invoice.invoice_date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {invoice.last_edited_user?.email || invoice.created_user?.email || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewInvoice(invoice)}
                          className="text-blue-600 hover:text-blue-900"
                          title="View invoice"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleEditInvoice(invoice)}
                          className="text-green-600 hover:text-green-900"
                          title="Edit invoice"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteInvoice(invoice)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete invoice"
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
      
      {/* Invoice Modal */}
      {showModal && (
        <InvoiceModal
          invoice={editingInvoice}
          companies={companies}
          onClose={() => setShowModal(false)}
          onSave={handleSaveInvoice}
        />
      )}
      
      {/* Invoice View Modal */}
      {showViewModal && (
        <InvoiceViewModal
          invoice={viewingInvoice}
          onClose={() => setShowViewModal(false)}
        />
      )}
    </div>
  )
}

export default InvoiceManagement
