import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    CheckCircle,
    Clock,
    ArrowRight,
    Filter
} from 'lucide-react'
import { getReceiptsPendingVerification } from '@services/receipt'
import { LoadingSpinner } from '@components/Common/LoadingSpinner'

const ReceiptVerificationList = () => {
    const navigate = useNavigate()

    const [receipts, setReceipts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Load Data
    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            setLoading(true)
            const result = await getReceiptsPendingVerification()

            if (result.success) {
                setReceipts(result.data || [])
            } else {
                setError(result.error)
            }
        } catch (err) {
            setError('Failed to fetch pending receipts')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric'
        })
    }

    return (
        <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Receipt Verification</h1>
                    <p className="text-gray-600 mt-1">Review and verify incoming stock receipts</p>
                </div>
            </div>

            {/* Alerts */}
            {error && <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>}

            {/* Stats Cards (Optional - nice to have) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="card p-6 bg-yellow-50 border-yellow-100">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-yellow-100 rounded-lg text-yellow-600">
                            <Clock size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 font-medium">Pending Verification</p>
                            <h3 className="text-2xl font-bold text-gray-900">{receipts.length}</h3>
                        </div>
                    </div>
                </div>
                {/* Placeholder for other stats */}
            </div>

            {/* Table */}
            {loading ? (
                <LoadingSpinner />
            ) : (
                <div className="card overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-gray-800">Pending Receipts</h3>
                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                            {receipts.length} items to review
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date received</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">LR Number</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transport</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Company</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Entered By</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {receipts.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                                            <div className="flex flex-col items-center justify-center">
                                                <CheckCircle size={48} className="text-green-500 mb-4" />
                                                <p className="text-lg font-medium text-gray-900">All caught up!</p>
                                                <p className="text-sm text-gray-500">No pending receipts to verify.</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    receipts.map((receipt) => (
                                        <tr key={receipt.id} className="hover:bg-gray-50 group transition-colors">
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
                                                {receipt.items?.length || 0} items
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {receipt.entered_by_user?.email?.split('@')[0] || 'Unknown'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => navigate(`/receipts/${receipt.id}/verify`)} // This route to be built next
                                                    className="btn-primary py-1 px-3 text-xs flex items-center gap-1 ml-auto"
                                                >
                                                    Verify <ArrowRight size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ReceiptVerificationList
