import { useState, useEffect } from 'react'
import { createProduct, updateProduct } from '@services/product'
import { X } from 'lucide-react'

const ProductModal = ({ product, companies, onClose, onSave }) => {
  const isEditMode = !!product
  
  const [formData, setFormData] = useState({
    name: '',
    variant: '',
    company_id: '',
    base_rate: '',
    gst_percentage: '18',
    vendor_id: ''
  })
  
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        variant: product.variant || '',
        company_id: product.company_id || '',
        base_rate: product.base_rate || '',
        gst_percentage: product.gst_percentage || '18',
        vendor_id: product.vendor_id || ''
      })
    }
  }, [product])
  
  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required'
    }
    
    if (!formData.company_id) {
      newErrors.company_id = 'Company is required'
    }
    
    if (!formData.base_rate || formData.base_rate <= 0) {
      newErrors.base_rate = 'Base rate must be greater than 0'
    }
    
    if (!formData.gst_percentage || formData.gst_percentage < 0 || formData.gst_percentage > 100) {
      newErrors.gst_percentage = 'GST must be between 0 and 100'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }
  
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }
    
    try {
      setLoading(true)
      setError('')
      
      // Prepare data with proper types
      const productData = {
        name: formData.name.trim(),
        variant: formData.variant.trim() || null,
        company_id: formData.company_id,
        base_rate: parseFloat(formData.base_rate),
        gst_percentage: parseFloat(formData.gst_percentage)
      }
      
      let result
      if (isEditMode) {
        // Pass original product data for rate change tracking
        result = await updateProduct(product.id, productData, product)
      } else {
        result = await createProduct(productData)
      }
      
      if (result.success) {
        onSave()
      } else {
        setError(result.error || 'Failed to save product')
      }
    } catch (err) {
      setError(err.message || 'Failed to save product')
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {isEditMode ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        {/* Error Alert */}
        {error && (
          <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}
        
        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Product Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`input-field ${errors.name ? 'border-red-500' : ''}`}
              placeholder="Enter product name"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name}</p>
            )}
          </div>
          
          {/* Company and Variant - Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Company */}
            <div>
              <label htmlFor="company_id" className="block text-sm font-medium text-gray-700 mb-1">
                Company <span className="text-red-500">*</span>
              </label>
              <select
                id="company_id"
                name="company_id"
                value={formData.company_id}
                onChange={handleChange}
                className={`input-field ${errors.company_id ? 'border-red-500' : ''}`}
              >
                <option value="">Select Company</option>
                {companies.map(company => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
              {errors.company_id && (
                <p className="mt-1 text-sm text-red-600">{errors.company_id}</p>
              )}
            </div>
            
            {/* Variant */}
            <div>
              <label htmlFor="variant" className="block text-sm font-medium text-gray-700 mb-1">
                Variant <span className="text-gray-400">(Optional)</span>
              </label>
              <input
                type="text"
                id="variant"
                name="variant"
                value={formData.variant}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g., 1 inch, 2mm, Large"
              />
            </div>
          </div>
          
          {/* Base Rate and GST - Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Base Rate */}
            <div>
              <label htmlFor="base_rate" className="block text-sm font-medium text-gray-700 mb-1">
                Base Rate (₹) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="base_rate"
                name="base_rate"
                value={formData.base_rate}
                onChange={handleChange}
                className={`input-field ${errors.base_rate ? 'border-red-500' : ''}`}
                placeholder="Enter base rate"
                step="0.01"
                min="0"
              />
              {errors.base_rate && (
                <p className="mt-1 text-sm text-red-600">{errors.base_rate}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">Rate before GST</p>
            </div>
            
            {/* GST Percentage */}
            <div>
              <label htmlFor="gst_percentage" className="block text-sm font-medium text-gray-700 mb-1">
                GST (%) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="gst_percentage"
                name="gst_percentage"
                value={formData.gst_percentage}
                onChange={handleChange}
                className={`input-field ${errors.gst_percentage ? 'border-red-500' : ''}`}
                placeholder="Enter GST percentage"
                step="0.01"
                min="0"
                max="100"
              />
              {errors.gst_percentage && (
                <p className="mt-1 text-sm text-red-600">{errors.gst_percentage}</p>
              )}
              <p className="mt-1 text-sm text-gray-500">
                Final Rate: ₹{formData.base_rate && formData.gst_percentage 
                  ? (parseFloat(formData.base_rate) * (1 + parseFloat(formData.gst_percentage) / 100)).toFixed(2)
                  : '0.00'}
              </p>
            </div>
          </div>
          
          {/* Description */}
          
          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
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
              {loading ? 'Saving...' : isEditMode ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductModal
