import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2, Filter } from 'lucide-react'
import { useAuth } from '@context/AuthContext'
import { 
  getAllTransports, 
  createTransport, 
  updateTransport, 
  deleteTransport 
} from '@services/transport'
import { LoadingSpinner } from '@components/Common/LoadingSpinner'
import TransportModal from './TransportModal'

const TransportManagement = () => {
  const { isRoot, isAdmin } = useAuth()
  const [transports, setTransports] = useState([])
  const [filteredTransports, setFilteredTransports] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingTransport, setEditingTransport] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchTransports()
  }, [])

  useEffect(() => {
    const transportsArray = Array.isArray(transports) ? transports : []
    if (searchTerm.trim()) {
      const filtered = transportsArray.filter(transport =>
        transport.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredTransports(filtered)
    } else {
      setFilteredTransports(transportsArray)
    }
  }, [searchTerm, transports])

  const fetchTransports = async () => {
    try {
      setLoading(true)
      const result = await getAllTransports()
      if (result.success) {
        const data = result.data || []
        setTransports(Array.isArray(data) ? data : [])
        setFilteredTransports(Array.isArray(data) ? data : [])
        setError('')
      } else {
        setError(result.error || 'Failed to fetch transports')
        setTransports([])
        setFilteredTransports([])
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch transports')
      setTransports([])
      setFilteredTransports([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddTransport = () => {
    setEditingTransport(null)
    setShowModal(true)
  }

  const handleEditTransport = (transport) => {
    setEditingTransport(transport)
    setShowModal(true)
  }

  const handleSaveTransport = async (transportData) => {
    try {
      let result
      if (editingTransport) {
        result = await updateTransport(editingTransport.id, transportData)
        if (result.success) {
          setSuccess('Transport updated successfully!')
        } else {
          setError(result.error || 'Failed to update transport')
          setTimeout(() => setError(''), 3000)
          return
        }
      } else {
        result = await createTransport(transportData)
        if (result.success) {
          setSuccess('Transport created successfully!')
        } else {
          setError(result.error || 'Failed to create transport')
          setTimeout(() => setError(''), 3000)
          return
        }
      }
      setShowModal(false)
      fetchTransports()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message || 'Failed to save transport')
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleDeleteTransport = async (transport) => {
    if (!window.confirm(`Are you sure you want to delete "${transport.name}"?`)) {
      return
    }

    try {
      const result = await deleteTransport(transport.id)
      if (result.success) {
        setSuccess('Transport deleted successfully!')
        fetchTransports()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(result.error || 'Failed to delete transport')
        setTimeout(() => setError(''), 3000)
      }
    } catch (err) {
      setError(err.message || 'Failed to delete transport')
      setTimeout(() => setError(''), 3000)
    }
  }

  const clearFilters = () => {
    setSearchTerm('')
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
          <h1 className="text-3xl font-bold text-gray-900">Transport Management</h1>
          <p className="text-gray-600 mt-1">Manage transport services for product deliveries</p>
        </div>
        {(isRoot() || isAdmin()) && (
          <button
            onClick={handleAddTransport}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add Transport
          </button>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search Transports
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by transport name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
        </div>
        
        {/* Clear Filters */}
        {searchTerm && (
          <div className="mt-4">
            <button
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <Filter size={16} />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="mb-4 text-sm text-gray-600">
        Showing {filteredTransports.length} of {transports.length} transports
      </div>

      {/* Transports Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Transport Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created By
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created At
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTransports.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                    {searchTerm
                      ? 'No transports found matching your search.'
                      : 'No transports found. Click "Add Transport" to create one.'}
                  </td>
                </tr>
              ) : (
                filteredTransports.map((transport) => (
                  <tr key={transport.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {transport.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {transport.created_user?.email || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {formatDate(transport.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditTransport(transport)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit transport"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteTransport(transport)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete transport"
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

      {/* Transport Modal */}
      {showModal && (
        <TransportModal
          transport={editingTransport}
          onClose={() => setShowModal(false)}
          onSave={handleSaveTransport}
        />
      )}
    </div>
  )
}

export default TransportManagement

