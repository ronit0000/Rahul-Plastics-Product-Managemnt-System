import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2 } from 'lucide-react'
import { getAllVendors, createVendor, updateVendor, deleteVendor } from '@services/vendor'
import { useAuth } from '@context/AuthContext'
import { LoadingSpinner } from '@components/Common/LoadingSpinner'
import VendorModal from './VendorModal'

const VendorManagement = () => {
  const { isRoot, isAdmin } = useAuth()
  const [vendors, setVendors] = useState([])
  const [filteredVendors, setFilteredVendors] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingVendor, setEditingVendor] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchVendors()
  }, [])

  useEffect(() => {
    const vendorsArray = Array.isArray(vendors) ? vendors : []
    if (searchTerm.trim()) {
      const filtered = vendorsArray.filter(vendor =>
        vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.contact_person?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.phone?.includes(searchTerm)
      )
      setFilteredVendors(filtered)
    } else {
      setFilteredVendors(vendorsArray)
    }
  }, [searchTerm, vendors])

  const fetchVendors = async () => {
    try {
      setLoading(true)
      const result = await getAllVendors()
      if (result.success) {
        const data = result.data || []
        setVendors(Array.isArray(data) ? data : [])
        setFilteredVendors(Array.isArray(data) ? data : [])
        setError('')
      } else {
        setError(result.error || 'Failed to fetch vendors')
        setVendors([])
        setFilteredVendors([])
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch vendors')
      setVendors([])
      setFilteredVendors([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddVendor = () => {
    setEditingVendor(null)
    setShowModal(true)
  }

  const handleEditVendor = (vendor) => {
    setEditingVendor(vendor)
    setShowModal(true)
  }

  const handleSaveVendor = async (vendorData) => {
    try {
      let result
      if (editingVendor) {
        result = await updateVendor(editingVendor.id, vendorData)
        if (result.success) {
          setSuccess('Vendor updated successfully!')
        } else {
          setError(result.error || 'Failed to update vendor')
          setTimeout(() => setError(''), 3000)
          return
        }
      } else {
        result = await createVendor(vendorData)
        if (result.success) {
          setSuccess('Vendor created successfully!')
        } else {
          setError(result.error || 'Failed to create vendor')
          setTimeout(() => setError(''), 3000)
          return
        }
      }
      setShowModal(false)
      fetchVendors()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message || 'Failed to save vendor')
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleDeleteVendor = async (vendor) => {
    if (!window.confirm(`Are you sure you want to delete vendor "${vendor.name}"?`)) {
      return
    }

    try {
      const result = await deleteVendor(vendor.id)
      if (result.success) {
        setSuccess('Vendor deleted successfully!')
        fetchVendors()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(result.error || 'Failed to delete vendor')
        setTimeout(() => setError(''), 3000)
      }
    } catch (err) {
      setError(err.message || 'Failed to delete vendor')
      setTimeout(() => setError(''), 3000)
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vendor Management</h1>
          <p className="text-gray-600 mt-1">Manage all your vendors here</p>
        </div>
        {(isRoot || isAdmin) && (
          <button
            onClick={handleAddVendor}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} />
            Add Vendor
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

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search vendors by name, contact, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Vendors Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vendor Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact Person
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Phone
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredVendors.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    No vendors found. {(isRoot || isAdmin) && 'Click "Add Vendor" to create one.'}
                  </td>
                </tr>
              ) : (
                filteredVendors.map((vendor) => (
                  <tr key={vendor.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{vendor.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{vendor.contact_person || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{vendor.phone || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{vendor.email || '-'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {(isRoot || isAdmin) && (
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleEditVendor(vendor)}
                            className="text-primary-600 hover:text-primary-900"
                            title="Edit"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteVendor(vendor)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <VendorModal
          vendor={editingVendor}
          onClose={() => setShowModal(false)}
          onSave={handleSaveVendor}
        />
      )}
    </div>
  )
}

export default VendorManagement
