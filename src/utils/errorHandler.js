/**
 * Handle and format errors from Supabase or other sources
 */
export const handleError = (error) => {
  console.error('Error:', error)

  if (error?.message) {
    return error.message
  }

  if (typeof error === 'string') {
    return error
  }

  return 'An unexpected error occurred. Please try again.'
}

/**
 * Handle async operations with error handling
 */
export const asyncHandler = async (fn, errorMessage = 'Operation failed') => {
  try {
    const result = await fn()
    return { success: true, data: result }
  } catch (error) {
    return { success: false, error: handleError(error) || errorMessage }
  }
}

/**
 * Common error messages
 */
export const ERROR_MESSAGES = {
  NETWORK: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION: 'Please check your input and try again.',
  SERVER: 'Server error. Please try again later.',
  DUPLICATE: 'This entry already exists.',
}
