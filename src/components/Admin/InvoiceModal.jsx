import { useState, useEffect } from 'react'
import { X, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@context/AuthContext'
import { createInvoice, updateInvoice, getInvoiceById } from '@services/invoice'
import { getProductsByCompany } from '@services/product'
import { getAllVendors } from '@services/vendor'
import { LoadingSpinner } from '@components/Common/LoadingSpinner'

const InvoiceModal = ({ invoice, companies, onClose, onSave }) => {
  const { user } = useAuth()
  const isEditMode = !!invoice
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [vendors, setVendors] = useState([])
  const [products, setProducts] = useState([])
  
  const [formData, setFormData] = useState({
    company_id: '',
    vendor_id: '',
    vendor_invoice_number: '',
    invoice_date: new Date().toISOString().split('T')[0]
  })
  
  const [lineItems, setLineItems] = useState([{
    product_name: '',
    product_id: '',
    gst_percentage: '',
    base_rate: '',
    gst_value: 0,
    final_rate: 0,
    quantity: '',
    amount: 0,
    showSuggestions: false
  }])
  
  useEffect(() => {
    if (isEditMode) {
      loadInvoiceDetails()
    }
    loadVendors()
  }, [invoice])
  
  useEffect(() => {
    if (formData.company_id) {
      loadProducts(formData.company_id)
    }
  }, [formData.company_id])
  
  const loadInvoiceDetails = async () => {
    try {
      setLoading(true)
      const result = await getInvoiceById(invoice.id)
      if (result.success) {
        const data = result.data
        setFormData({
          company_id: data.company_id,
          vendor_id: data.vendor_id || '',
          vendor_invoice_number: data.vendor_invoice_number,
          invoice_date: data.invoice_date
        })
        
        if (data.invoice_items && data.invoice_items.length > 0) {
          setLineItems(data.invoice_items.map(item => ({
            id: item.id,
            product_name: item.product_name || item.products?.name || '',
            product_id: item.product_id || '',
            gst_percentage: item.gst_percentage || '',
            base_rate: item.base_rate || '',
            gst_value: item.gst_value || 0,
            final_rate: item.final_rate || item.rate || 0,
            quantity: item.quantity,
            amount: item.amount
          })))
        }
      } else {
        setError(result.error || 'Failed to load invoice details')
      }
    } catch (err) {
      setError(err.message || 'Failed to load invoice details')
    } finally {
      setLoading(false)
    }
  }
  
  const loadVendors = async () => {
    try {
      const result = await getAllVendors()
      if (result.success) {
        setVendors(result.data || [])
      }
    } catch (err) {
      console.error('Failed to load vendors:', err)
    }
  }
  
  const loadProducts = async (companyId) => {
    try {
      const result = await getProductsByCompany(companyId)
      if (result.success) {
        setProducts(result.data || [])
      }
    } catch (err) {
      console.error('Failed to load products:', err)
    }
  }
  
  const handleFormChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    
    // Reset line items when company changes
    if (field === 'company_id') {
      setLineItems([{
        product_name: '',
        product_id: '',
        gst_percentage: '',
        base_rate: '',
        gst_value: 0,
        final_rate: 0,
        quantity: '',
        amount: 0
      }])
    }
  }
  
  const handleLineItemChange = (index, field, value) => {
    const updatedItems = [...lineItems]
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value
    }
    
    // Show suggestions when typing product name
    if (field === 'product_name') {
      updatedItems[index].showSuggestions = value.length > 0
      
      // Auto-fill from product list if product_name matches exactly
      const matchingProduct = products.find(p => {
        const fullName = `${p.name}${p.variant ? ' - ' + p.variant : ''}`
        return fullName.toLowerCase() === value.toLowerCase()
      })
      
      if (matchingProduct) {
        updatedItems[index].product_id = matchingProduct.id
        updatedItems[index].gst_percentage = matchingProduct.gst_percentage || ''
        updatedItems[index].base_rate = matchingProduct.base_rate || ''
        updatedItems[index].showSuggestions = false
        
        // Calculate GST value and final rate
        const baseRate = parseFloat(matchingProduct.base_rate) || 0
        const gstPercent = parseFloat(matchingProduct.gst_percentage) || 0
        const gstValue = (baseRate * gstPercent) / 100
        const finalRate = baseRate + gstValue
        
        updatedItems[index].gst_value = gstValue
        updatedItems[index].final_rate = finalRate
        
        // Recalculate amount
        const qty = parseFloat(updatedItems[index].quantity) || 0
        updatedItems[index].amount = qty * finalRate
      }
    }
    
    // Recalculate GST value and final rate when GST % or base rate changes
    if (field === 'gst_percentage' || field === 'base_rate') {
      const baseRate = parseFloat(field === 'base_rate' ? value : updatedItems[index].base_rate) || 0
      const gstPercent = parseFloat(field === 'gst_percentage' ? value : updatedItems[index].gst_percentage) || 0
      const gstValue = (baseRate * gstPercent) / 100
      const finalRate = baseRate + gstValue
      
      updatedItems[index].gst_value = gstValue
      updatedItems[index].final_rate = finalRate
      
      // Recalculate amount
      const qty = parseFloat(updatedItems[index].quantity) || 0
      updatedItems[index].amount = qty * finalRate
    }
    
    // Recalculate amount when quantity changes
    if (field === 'quantity') {
      const qty = parseFloat(value) || 0
      const finalRate = parseFloat(updatedItems[index].final_rate) || 0
      updatedItems[index].amount = qty * finalRate
    }
    
    setLineItems(updatedItems)
  }
  
  const selectProduct = (index, product) => {
    const updatedItems = [...lineItems]
    const fullName = `${product.name}${product.variant ? ' - ' + product.variant : ''}`
    
    updatedItems[index].product_name = fullName
    updatedItems[index].product_id = product.id
    updatedItems[index].gst_percentage = product.gst_percentage || ''
    updatedItems[index].base_rate = product.base_rate || ''
    updatedItems[index].showSuggestions = false
    
    // Calculate GST value and final rate
    const baseRate = parseFloat(product.base_rate) || 0
    const gstPercent = parseFloat(product.gst_percentage) || 0
    const gstValue = (baseRate * gstPercent) / 100
    const finalRate = baseRate + gstValue
    
    updatedItems[index].gst_value = gstValue
    updatedItems[index].final_rate = finalRate
    
    // Recalculate amount
    const qty = parseFloat(updatedItems[index].quantity) || 0
    updatedItems[index].amount = qty * finalRate
    
    setLineItems(updatedItems)
  }
  
  const getFilteredProducts = (searchTerm) => {
    if (!searchTerm) return []
    const search = searchTerm.toLowerCase()
    return products.filter(p => {
      const fullName = `${p.name}${p.variant ? ' - ' + p.variant : ''}`
      return fullName.toLowerCase().includes(search)
    }).slice(0, 10) // Show max 10 suggestions
  }
  
  const addLineItem = () => {
    setLineItems([...lineItems, {
      product_name: '',
      product_id: '',
      gst_percentage: '',
      base_rate: '',
      gst_value: 0,
      final_rate: 0,
      quantity: '',
      amount: 0,
      showSuggestions: false
    }])
  }
  
  const removeLineItem = (index) => {
    if (lineItems.length === 1) {
      setError('At least one line item is required')
      setTimeout(() => setError(''), 3000)
      return
    }
    setLineItems(lineItems.filter((_, i) => i !== index))
  }
  
  const calculateTotal = () => {
    return lineItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0)
  }
  
  const validateForm = () => {
    if (!formData.company_id) {
      setError('Please select a company')
      return false
    }
    if (!formData.vendor_invoice_number.trim()) {
      setError('Please enter invoice number')
      return false
    }
    if (!formData.invoice_date) {
      setError('Please select invoice date')
      return false
    }
    
    // Validate line items
    for (let i = 0; i < lineItems.length; i++) {
      const item = lineItems[i]
      if (!item.product_name || !item.product_name.trim()) {
        setError(`Please enter product name for line item ${i + 1}`)
        return false
      }
      if (!item.gst_percentage || parseFloat(item.gst_percentage) < 0) {
        setError(`Please enter valid GST percentage for line item ${i + 1}`)
        return false
      }
      if (!item.base_rate || parseFloat(item.base_rate) <= 0) {
        setError(`Please enter valid base rate for line item ${i + 1}`)
        return false
      }
      if (!item.quantity || parseFloat(item.quantity) <= 0) {
        setError(`Please enter valid quantity for line item ${i + 1}`)
        return false
      }
    }
    
    return true
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!validateForm()) {
      return
    }
    
    try {
      setLoading(true)
      
      const invoiceData = {
        ...formData,
        total_amount: calculateTotal(),
        created_by: user.id,
        last_edited_by: user.id,
        invoice_items: lineItems.map(item => ({
          product_id: item.product_id || null,
          product_name: item.product_name,
          gst_percentage: parseFloat(item.gst_percentage),
          base_rate: parseFloat(item.base_rate),
          gst_value: parseFloat(item.gst_value),
          final_rate: parseFloat(item.final_rate),
          quantity: parseFloat(item.quantity),
          amount: parseFloat(item.amount)
        }))
      }
      
      let result
      if (isEditMode) {
        result = await updateInvoice(invoice.id, invoiceData)
      } else {
        result = await createInvoice(invoiceData)
      }
      
      if (result.success) {
        onSave()
      } else {
        setError(result.error || `Failed to ${isEditMode ? 'update' : 'create'} invoice`)
      }
    } catch (err) {
      setError(err.message || `Failed to ${isEditMode ? 'update' : 'create'} invoice`)
    } finally {
      setLoading(false)
    }
  }
  
  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId)
    return product ? `${product.name}${product.variant ? ' - ' + product.variant : ''}` : ''
  }
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
          <h2 className="text-2xl font-bold text-gray-900">
            {isEditMode ? 'Edit Invoice' : 'Create New Invoice'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>
        
        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
              {error}
            </div>
          )}
          
          {loading && (
            <div className="mb-4 flex justify-center">
              <LoadingSpinner />
            </div>
          )}
          
          {/* Invoice Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.company_id}
                onChange={(e) => handleFormChange('company_id', e.target.value)}
                className="input-field"
                required
                disabled={isEditMode}
              >
                <option value="">Select Company</option>
                {companies.map(company => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Vendor (Optional)
              </label>
              <select
                value={formData.vendor_id}
                onChange={(e) => handleFormChange('vendor_id', e.target.value)}
                className="input-field"
              >
                <option value="">Select Vendor (Optional)</option>
                {vendors.map(vendor => (
                  <option key={vendor.id} value={vendor.id}>
                    {vendor.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Invoice Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.vendor_invoice_number}
                onChange={(e) => handleFormChange('vendor_invoice_number', e.target.value)}
                className="input-field"
                placeholder="Enter invoice number"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Invoice Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.invoice_date}
                onChange={(e) => handleFormChange('invoice_date', e.target.value)}
                className="input-field"
                required
              />
            </div>
          </div>
          
          {/* Line Items */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold text-gray-900">Line Items</h3>
              <button
                type="button"
                onClick={addLineItem}
                className="btn-secondary flex items-center gap-1 text-sm"
                disabled={!formData.company_id}
              >
                <Plus size={16} />
                Add Item
              </button>
            </div>
            
            <div className="border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Product Name <span className="text-red-500">*</span>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        GST % <span className="text-red-500">*</span>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Base Rate (₹) <span className="text-red-500">*</span>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        GST Value (₹)
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Final Rate (₹)
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Quantity <span className="text-red-500">*</span>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        Amount (₹)
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {lineItems.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3">
                          <div className="relative">
                            <input
                              type="text"
                              value={item.product_name}
                              onChange={(e) => handleLineItemChange(index, 'product_name', e.target.value)}
                              onFocus={() => {
                                const updated = [...lineItems]
                                updated[index].showSuggestions = true
                                setLineItems(updated)
                              }}
                              onBlur={() => {
                                setTimeout(() => {
                                  const updated = [...lineItems]
                                  updated[index].showSuggestions = false
                                  setLineItems(updated)
                                }, 200)
                              }}
                              className="input-field"
                              placeholder="Enter or select product"
                              required
                              disabled={!formData.company_id}
                            />
                            {item.showSuggestions && item.product_name && formData.company_id && (
                              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {getFilteredProducts(item.product_name).length > 0 ? (
                                  getFilteredProducts(item.product_name).map(product => (
                                    <div
                                      key={product.id}
                                      onClick={() => selectProduct(index, product)}
                                      className="px-4 py-2 hover:bg-blue-50 cursor-pointer border-b last:border-b-0"
                                    >
                                      <div className="font-medium text-gray-900">{product.name}</div>
                                      {product.variant && (
                                        <div className="text-sm text-blue-600">Variant: {product.variant}</div>
                                      )}
                                      <div className="text-xs text-gray-500 mt-1">
                                        Base: ₹{product.base_rate} | GST: {product.gst_percentage}% | Final: ₹{product.after_gst_rate}
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                  <div className="px-4 py-3 text-sm text-gray-500">
                                    No products found. Type to add custom product.
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            value={item.gst_percentage}
                            onChange={(e) => handleLineItemChange(index, 'gst_percentage', e.target.value)}
                            className="input-field"
                            placeholder="0"
                            min="0"
                            max="100"
                            step="0.01"
                            required
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            value={item.base_rate}
                            onChange={(e) => handleLineItemChange(index, 'base_rate', e.target.value)}
                            className="input-field"
                            placeholder="0.00"
                            min="0.01"
                            step="0.01"
                            required
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-blue-600">
                            ₹{item.gst_value.toFixed(2)}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-semibold text-gray-900">
                            ₹{item.final_rate.toFixed(2)}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleLineItemChange(index, 'quantity', e.target.value)}
                            className="input-field"
                            placeholder="0"
                            min="0.01"
                            step="0.01"
                            required
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-gray-900">
                            ₹{item.amount.toFixed(2)}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => removeLineItem(index)}
                            className="text-red-600 hover:text-red-900"
                            disabled={lineItems.length === 1}
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          
          {/* Total */}
          <div className="flex justify-end mb-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Total Amount</div>
              <div className="text-2xl font-bold text-gray-900">
                ₹{calculateTotal().toFixed(2)}
              </div>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : isEditMode ? 'Update Invoice' : 'Create Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default InvoiceModal
