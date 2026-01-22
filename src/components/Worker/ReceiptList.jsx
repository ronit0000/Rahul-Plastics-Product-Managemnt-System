import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    Plus,
    Search,
    Filter,
    Eye,
    Edit2,
    Trash2,
    Calendar,
    Truck,
    Download,
    FileSpreadsheet
} from 'lucide-react'
import { useAuth } from '@context/AuthContext'
import { getAllReceipts, deleteReceipt } from '@services/receipt'
import { getAllCompanies } from '@services/company'
import { getAllTransports } from '@services/transport'
import { LoadingSpinner } from '@components/Common/LoadingSpinner'
import { exportToExcel, exportToPDF, formatDate } from '@utils/exportHelpers'

const ReceiptList = () => {
    const { user, isWorker, isRoot, isAdmin } = useAuth()
    const navigate = useNavigate()

    // State
    const [receipts, setReceipts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Filters
    const [filters, setFilters] = useState({
        lr_number: '',
        company_id: '',
        transport_id: '',
        status: '',
        startDate: '',
        endDate: ''
    })

    // Dropdown options
    const [companies, setCompanies] = useState([])
    const [transports, setTransports] = useState([])

    const [totalCount, setTotalCount] = useState(0)
    const [page, setPage] = useState(1)
    const limit = 10

    // Load Data
    useEffect(() => {
        fetchData()
    }, [page, filters]) // Re-fetch when page or filters change

    // Load Dropdowns once
    useEffect(() => {
        const loadDropdowns = async () => {
            try {
                const [compResult, transResult] = await Promise.all([
                    getAllCompanies(),
                    getAllTransports()
                ])
                if (compResult.success) setCompanies(compResult.data)
                if (transResult.success) setTransports(transResult.data)
            } catch (err) {
                console.error('Failed to load dropdowns', err)
            }
        }
        loadDropdowns()
    }, [])

    const fetchData = async () => {
        try {
            setLoading(true)
            // If worker, force filter by entered_by (handled in RLS but good for UI state context if needed)
            // Actually service handles it via RLS, so just passing filters is fine.

            const result = await getAllReceipts({
                page,
                limit,
                filters: {
                    ...filters,
                    // Ensure empty strings are not passed to query if not needed
                    startDate: filters.startDate || undefined,
                    endDate: filters.endDate || undefined
                    // Removed entered_by filter - let RLS handle permissions
                }
            })

            if (result.success) {
                // The asyncHandler wraps the return value, so result.data is {data: [...], count: 2}
                const receiptsData = result.data?.data || result.data;
                const totalReceipts = result.data?.count || result.count || 0;

                setReceipts(Array.isArray(receiptsData) ? receiptsData : [])
                setTotalCount(totalReceipts)
            } else {
                setError(result.error)
            }
        } catch (err) {
            setError('Failed to fetch receipts')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    // Handle Delete
    const handleDelete = async (id, lrNumber) => {
        if (!window.confirm(`Are you sure you want to delete receipt LR: ${lrNumber}?`)) return

        try {
            const result = await deleteReceipt(id)
            if (result.success) {
                setSuccess('Receipt deleted successfully')
                fetchData() // Refresh
                setTimeout(() => setSuccess(''), 3000)
            }
        } catch (err) {
            setError(err.message || 'Failed to delete receipt')
            setTimeout(() => setError(''), 3000)
        }
    }

    // Handlers
    const handleFilterChange = (e) => {
        const { name, value } = e.target
        setFilters(prev => ({ ...prev, [name]: value }))
        setPage(1) // Reset to first page
    }

    const clearFilters = () => {
        setFilters({
            lr_number: '',
            company_id: '',
            transport_id: '',
            status: '',
            startDate: '',
            endDate: ''
        })
        setPage(1)
    }

    const getStatusBadge = (status) => {
        switch (status) {
            case 'received_from_transport':
                return <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">Pending Verification</span>
            case 'draft':
                return <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">Draft Invoice</span>
            case 'finalized':
                return <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">Finalized</span>
            default:
                return <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">{status}</span>
        }
    }

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric'
        })
    }

    const handleExportExcel = () => {
        const exportData = receipts.map(receipt => ({
            'Date': formatDate(receipt.receipt_date),
            'LR Number': receipt.lr_number,
            'Transport': receipt.transport?.name || 'N/A',
            'Company': receipt.company?.name || 'N/A',
            'Items': receipt.items?.[0]?.count || 0,
            'Status': receipt.status
        }))

        exportToExcel(exportData, `Receipts_${new Date().toLocaleDateString('en-IN')}`, 'Receipts')
    }

    const handleExportPDF = () => {
        const columns = ['Date', 'LR Number', 'Transport', 'Company', 'Items', 'Status']
        const pdfData = receipts.map(receipt => [
            formatDate(receipt.receipt_date),
            receipt.lr_number,
            receipt.transport?.name || 'N/A',
            receipt.company?.name || 'N/A',
            receipt.items?.[0]?.count || 0,
            receipt.status
        ])

        exportToPDF(columns, pdfData, `Receipts_${new Date().toLocaleDateString('en-IN')}`, 'Product Receipts Report')
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Receipts</h1>
                    <p className="text-gray-600 mt-1">Manage incoming product receipts from transport</p>
                </div>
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
                    {(isWorker() || isRoot() || isAdmin()) && (
                        <Link
                            to="/receipts/new"
                            className="btn-primary flex items-center gap-2"
                        >
                            <Plus size={20} />
                            New Receipt
                        </Link>
                    )}
                </div>
            </div>

            {/* Alerts */}
            {error && <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>}
            {success && <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-lg">{success}</div>}

            {/* Filters Card */}
            <div className="card mb-6 p-4">
                <div className="flex items-center gap-2 mb-4 text-gray-700 font-medium">
                    <Filter size={20} />
                    <span>Filters</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {/* LR Search */}
                    <div className="lg:col-span-2">
                        <input
                            type="text"
                            name="lr_number"
                            value={filters.lr_number}
                            onChange={handleFilterChange}
                            placeholder="Search LR Number..."
                            className="input-field"
                        />
                    </div>

                    {/* Company */}
                    <div>
                        <select
                            name="company_id"
                            value={filters.company_id}
                            onChange={handleFilterChange}
                            className="input-field"
                        >
                            <option value="">All Companies</option>
                            {companies.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Transport */}
                    <div>
                        <select
                            name="transport_id"
                            value={filters.transport_id}
                            onChange={handleFilterChange}
                            className="input-field"
                        >
                            <option value="">All Transports</option>
                            {transports.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Start Date */}
                    <div>
                        <input
                            type="date"
                            name="startDate"
                            value={filters.startDate}
                            onChange={handleFilterChange}
                            className="input-field"
                            placeholder="From Date"
                        />
                    </div>

                    {/* End Date */}
                    <div>
                        <input
                            type="date"
                            name="endDate"
                            value={filters.endDate}
                            onChange={handleFilterChange}
                            className="input-field"
                            placeholder="To Date"
                        />
                    </div>
                </div>

                {/* Clear Filters */}
                <div className="mt-4 flex justify-end">
                    <button
                        onClick={clearFilters}
                        className="text-sm text-blue-600 hover:text-blue-800"
                    >
                        Clear all filters
                    </button>
                </div>
            </div>

            {/* Table */}
            {loading ? (
                <LoadingSpinner />
            ) : (
                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">LR Number</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transport</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {receipts.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                                            No receipts found.
                                        </td>
                                    </tr>
                                ) : (
                                    receipts.map((receipt) => (
                                        <tr key={receipt.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {formatDate(receipt.receipt_date)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {receipt.lr_number}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {receipt.transport?.name || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {receipt.company?.name || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {receipt.items?.[0]?.count || 0} items
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getStatusBadge(receipt.status)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <div className="flex items-center justify-end gap-2">
                                                    {/* View Button (future) */}
                                                    <button className="text-gray-400 hover:text-gray-600" title="View Details">
                                                        <Eye size={18} />
                                                    </button>

                                                    {/* Edit/Delete only if pending verification and user is worker/creator OR admin/root */}
                                                    {(isWorker() || isRoot() || isAdmin()) && receipt.status === 'received_from_transport' && (
                                                        <>
                                                            <button
                                                                onClick={() => navigate(`/receipts/${receipt.id}/edit`)}
                                                                className="text-blue-600 hover:text-blue-900"
                                                                title="Edit"
                                                            >
                                                                <Edit2 size={18} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(receipt.id, receipt.lr_number)}
                                                                className="text-red-600 hover:text-red-900"
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Simple Pagination */}
                    <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-gray-700">
                                    Showing <span className="font-medium">{(page - 1) * limit + 1}</span> to <span className="font-medium">{Math.min(page * limit, totalCount)}</span> of <span className="font-medium">{totalCount}</span> results
                                </p>
                            </div>
                            <div>
                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                    <button
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${page === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                                    >
                                        Previous
                                    </button>
                                    <button
                                        onClick={() => setPage(p => p + 1)}
                                        disabled={page * limit >= totalCount}
                                        className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${page * limit >= totalCount ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                                    >
                                        Next
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ReceiptList
