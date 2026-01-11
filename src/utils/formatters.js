import { format, formatDistance, parseISO } from 'date-fns'
import { DATE_FORMAT, DATE_TIME_FORMAT } from './constants'

/**
 * Format date to DD-MM-YYYY
 */
export const formatDate = (date) => {
  if (!date) return ''
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return format(dateObj, DATE_FORMAT)
  } catch (error) {
    console.error('Error formatting date:', error)
    return ''
  }
}

/**
 * Format date with time to DD-MM-YYYY HH:mm:ss
 */
export const formatDateTime = (date) => {
  if (!date) return ''
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return format(dateObj, DATE_TIME_FORMAT)
  } catch (error) {
    console.error('Error formatting datetime:', error)
    return ''
  }
}

/**
 * Format relative time (e.g., "2 days ago")
 */
export const formatRelativeTime = (date) => {
  if (!date) return ''
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date
    return formatDistance(dateObj, new Date(), { addSuffix: true })
  } catch (error) {
    console.error('Error formatting relative time:', error)
    return ''
  }
}

/**
 * Format currency (INR)
 */
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '₹0.00'
  return `₹${parseFloat(amount).toFixed(2)}`
}

/**
 * Format percentage
 */
export const formatPercentage = (value) => {
  if (value === null || value === undefined) return '0%'
  return `${parseFloat(value).toFixed(2)}%`
}

/**
 * Calculate after GST rate
 */
export const calculateAfterGstRate = (baseRate, gstPercentage) => {
  if (!baseRate || !gstPercentage) return 0
  const base = parseFloat(baseRate)
  const gst = parseFloat(gstPercentage)
  return base + (base * gst / 100)
}
