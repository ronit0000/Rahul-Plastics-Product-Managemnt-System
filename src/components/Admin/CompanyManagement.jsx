import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, ToggleLeft, ToggleRight, Download, FileSpreadsheet } from 'lucide-react'
import { getAllCompanies, createCompany, updateCompany, toggleCompanyStatus } from '@services/company'
import { useAuth } from '@context/AuthContext'
import { LoadingSpinner } from '@components/Common/LoadingSpinner'
import CompanyModal from './CompanyModal'
import { exportToExcel, exportToPDF } from '@utils/exportHelpers'

const CompanyManagement = () => {
  const { isRoot, isAdmin } = useAuth()
  const [companies, setCompanies] = useState([])
  const [filteredCompanies, setFilteredCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCompany, setEditingCompany] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchCompanies()
  }, [])

  useEffect(() => {
    const companiesArray = Array.isArray(companies) ? companies : []
    if (searchTerm.trim()) {
      const filtered = companiesArray.filter(company =>
        company.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredCompanies(filtered)
    } else {
      setFilteredCompanies(companiesArray)
    }
  }, [searchTerm, companies])

  const fetchCompanies = async () => {
    try {
      setLoading(true)
      const result = await getAllCompanies()
      if (result.success) {
        const data = result.data || []
        setCompanies(Array.isArray(data) ? data : [])
        setFilteredCompanies(Array.isArray(data) ? data : [])
        setError('')
      } else {
        setError(result.error || 'Failed to fetch companies')
        setCompanies([])
        setFilteredCompanies([])
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch companies')
      setCompanies([])
      setFilteredCompanies([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddCompany = () => {
    setEditingCompany(null)
    setShowModal(true)
  }

  const handleEditCompany = (company) => {
    setEditingCompany(company)
    setShowModal(true)
  }

  const handleSaveCompany = async (companyData) => {
    try {
      let result
      if (editingCompany) {
        result = await updateCompany(editingCompany.id, companyData)
        if (result.success) {
          setSuccess('Company updated successfully!')
        } else {
          setError(result.error || 'Failed to update company')
          setTimeout(() => setError(''), 3000)
          return
        }
      } else {
        result = await createCompany(companyData)
        if (result.success) {
          setSuccess('Company created successfully!')
        } else {
          setError(result.error || 'Failed to create company')
          setTimeout(() => setError(''), 3000)
          return
        }
      }
      setShowModal(false)
      fetchCompanies()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message || 'Failed to save company')
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleToggleStatus = async (company) => {
    try {
      const result = await toggleCompanyStatus(company.id, company.status)
      if (result.success) {
        setSuccess(`Company ${company.status === 'active' ? 'deactivated' : 'activated'} successfully!`)
        fetchCompanies()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(result.error || 'Failed to toggle company status')
        setTimeout(() => setError(''), 3000)
      }
    } catch (err) {
      setError(err.message || 'Failed to toggle company status')
      setTimeout(() => setError(''), 3000)
    }
  }

  const handleExportExcel = () => {
    const exportData = filteredCompanies.map(company => ({
      'Company Name': company.name,
      'Status': company.status,
      'Created At': new Date(company.created_at).toLocaleDateString('en-IN')
    }))

    exportToExcel(exportData, `Companies_${new Date().toISOString().split('T')[0]}`, 'Companies')
  }

  const handleExportPDF = () => {
    const columns = ['Company Name', 'Status', 'Created At']
    const pdfData = filteredCompanies.map(company => [
      company.name,
      company.status,
      new Date(company.created_at).toLocaleDateString('en-IN')
    ])

    exportToPDF(columns, pdfData, `Companies_${new Date().toISOString().split('T')[0]}`, 'Companies List')
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Company Management</h1>
          <p className="text-gray-600 mt-1">Manage all your companies here</p>
        </div>
        {(isRoot || isAdmin) && (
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
            <button
              onClick={handleAddCompany}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={20} />
              Add Company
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

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search companies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Companies Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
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
              {filteredCompanies.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                    No companies found. {(isRoot || isAdmin) && 'Click "Add Company" to create one.'}
                  </td>
                </tr>
              ) : (
                filteredCompanies.map((company) => (
                  <tr key={company.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{company.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${company.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                          }`}
                      >
                        {company.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(company.created_at).toLocaleDateString('en-GB')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {(isRoot || isAdmin) && (
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleEditCompany(company)}
                            className="text-primary-600 hover:text-primary-900"
                            title="Edit"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleToggleStatus(company)}
                            className={`${company.status === 'active'
                                ? 'text-red-600 hover:text-red-900'
                                : 'text-green-600 hover:text-green-900'
                              }`}
                            title={company.status === 'active' ? 'Deactivate' : 'Activate'}
                          >
                            {company.status === 'active' ? (
                              <ToggleRight size={20} />
                            ) : (
                              <ToggleLeft size={20} />
                            )}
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
        <CompanyModal
          company={editingCompany}
          onClose={() => setShowModal(false)}
          onSave={handleSaveCompany}
        />
      )}
    </div>
  )
}

export default CompanyManagement
