import { useState, useEffect } from 'react'
import { X, Printer } from 'lucide-react'
import { getInvoiceById } from '@services/invoice'
import { LoadingSpinner } from '@components/Common/LoadingSpinner'

const InvoiceViewModal = ({ invoice, onClose }) => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [invoiceDetails, setInvoiceDetails] = useState(null)
  
  useEffect(() => {
    loadInvoiceDetails()
  }, [invoice])
  
  const loadInvoiceDetails = async () => {
    try {
      setLoading(true)
      const result = await getInvoiceById(invoice.id)
      if (result.success) {
        setInvoiceDetails(result.data)
      } else {
        setError(result.error || 'Failed to load invoice details')
      }
    } catch (err) {
      setError(err.message || 'Failed to load invoice details')
    } finally {
      setLoading(false)
    }
  }
  
  const handlePrint = () => {
    window.print()
  }
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }
  
  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <LoadingSpinner />
        </div>
      </div>
    )
  }
  
  if (error) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 max-w-md">
          <div className="text-red-600 mb-4">{error}</div>
          <button onClick={onClose} className="btn-primary">
            Close
          </button>
        </div>
      </div>
    )
  }
  
  if (!invoiceDetails) {
    return null
  }
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header - Hide on print */}
        <div className="flex justify-between items-center p-6 border-b print:hidden">
          <h2 className="text-2xl font-bold text-gray-900">Invoice Details</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="btn-secondary flex items-center gap-2"
            >
              <Printer size={18} />
              Print
            </button>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={24} />
            </button>
          </div>
        </div>
        
        {/* Invoice Content - Printable */}
        <div className="p-8">
          {/* Company Header */}
          <div className="mb-8 pb-6 border-b-2">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {invoiceDetails.companies?.name || 'N/A'}
            </h1>
            <div className="text-gray-600">
              <p>Vendor Invoice</p>
            </div>
          </div>
          
          {/* Invoice Info Grid */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Vendor Details</h3>
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-gray-600">Name:</span>
                  <p className="font-medium">{invoiceDetails.vendors?.name || 'N/A'}</p>
                </div>
                {invoiceDetails.vendors?.email && (
                  <div>
                    <span className="text-sm text-gray-600">Email:</span>
                    <p className="font-medium">{invoiceDetails.vendors.email}</p>
                  </div>
                )}
                {invoiceDetails.vendors?.phone && (
                  <div>
                    <span className="text-sm text-gray-600">Phone:</span>
                    <p className="font-medium">{invoiceDetails.vendors.phone}</p>
                  </div>
                )}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Invoice Details</h3>
              <div className="space-y-2">
                <div>
                  <span className="text-sm text-gray-600">Invoice Number:</span>
                  <p className="font-medium">{invoiceDetails.vendor_invoice_number}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Date:</span>
                  <p className="font-medium">{formatDate(invoiceDetails.invoice_date)}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Last Changed By:</span>
                  <p className="font-medium">{invoiceDetails.last_edited_user?.email || invoiceDetails.created_user?.email || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Line Items Table */}
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Items</h3>
            <div className="border rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      #
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Product
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      GST %
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Base Rate (₹)
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      GST Value (₹)
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Final Rate (₹)
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Quantity
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                      Amount (₹)
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {invoiceDetails.invoice_items?.map((item, index) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-sm font-medium text-gray-900">
                          {item.product_name || item.products?.name || 'N/A'}
                        </div>
                        {item.products?.variant && (
                          <div className="text-sm text-gray-500">
                            {item.products.variant}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900">
                        {item.gst_percentage?.toFixed(2)}%
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900">
                        ₹{item.base_rate?.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-blue-600 font-medium">
                        ₹{item.gst_value?.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-semibold text-gray-900">
                        ₹{item.final_rate?.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-900">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                        ₹{item.amount?.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* Total */}
          <div className="flex justify-end">
            <div className="w-64">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Subtotal:</span>
                  <span className="font-medium">₹{invoiceDetails.total_amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <span className="text-lg font-semibold">Total:</span>
                  <span className="text-2xl font-bold text-gray-900">
                    ₹{invoiceDetails.total_amount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Footer Notes */}
          <div className="mt-8 pt-6 border-t text-sm text-gray-500">
            <p>Created by: {invoiceDetails.created_user?.email || 'N/A'}</p>
            <p>Created at: {formatDate(invoiceDetails.created_at)}</p>
            {invoiceDetails.last_edited_at && (
              <>
                <p>Last edited by: {invoiceDetails.last_edited_user?.email || 'N/A'}</p>
                <p>Last edited at: {formatDate(invoiceDetails.last_edited_at)}</p>
              </>
            )}
          </div>
        </div>
        
        {/* Footer - Hide on print */}
        <div className="flex justify-end gap-3 p-6 border-t print:hidden">
          <button onClick={onClose} className="btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default InvoiceViewModal
