import { z } from 'zod'

/**
 * Email validation schema
 */
export const emailSchema = z.string().email('Invalid email address')

/**
 * Password validation schema
 */
export const passwordSchema = z
  .string()
  .min(6, 'Password must be at least 6 characters')

/**
 * Company validation schema
 */
export const companySchema = z.object({
  name: z.string().min(1, 'Company name is required').max(100, 'Company name too long'),
})

/**
 * Vendor validation schema
 */
export const vendorSchema = z.object({
  name: z.string().min(1, 'Vendor name is required').max(100, 'Vendor name too long'),
  contact_person: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  address: z.string().optional(),
})

/**
 * Product validation schema
 */
export const productSchema = z.object({
  company_id: z.string().uuid('Invalid company'),
  name: z.string().min(1, 'Product name is required').max(200, 'Product name too long'),
  variant: z.string().optional(),
  base_rate: z.number().positive('Base rate must be positive'),
  gst_percentage: z.number().min(0, 'GST cannot be negative').max(100, 'GST cannot exceed 100%'),
})

/**
 * Invoice validation schema
 */
export const invoiceSchema = z.object({
  company_id: z.string().uuid('Invalid company'),
  vendor_id: z.string().uuid('Invalid vendor'),
  vendor_invoice_number: z.string().min(1, 'Invoice number is required'),
  invoice_date: z.string().min(1, 'Invoice date is required'),
})

/**
 * User validation schema
 */
export const userSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['admin', 'worker'], { required_error: 'Role is required' }),
  company_id: z.string().uuid('Invalid company').optional(),
})

/**
 * Validate email
 */
export const validateEmail = (email) => {
  try {
    emailSchema.parse(email)
    return { valid: true }
  } catch (error) {
    return { valid: false, error: error.errors[0].message }
  }
}

/**
 * Validate required field
 */
export const validateRequired = (value, fieldName = 'This field') => {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return { valid: false, error: `${fieldName} is required` }
  }
  return { valid: true }
}

/**
 * Validate number
 */
export const validateNumber = (value, fieldName = 'This field', min = null, max = null) => {
  const num = parseFloat(value)
  if (isNaN(num)) {
    return { valid: false, error: `${fieldName} must be a number` }
  }
  if (min !== null && num < min) {
    return { valid: false, error: `${fieldName} must be at least ${min}` }
  }
  if (max !== null && num > max) {
    return { valid: false, error: `${fieldName} cannot exceed ${max}` }
  }
  return { valid: true }
}
