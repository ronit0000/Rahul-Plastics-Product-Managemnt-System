import { supabase, getAuthHeaders } from '@config/supabase'
import { asyncHandler } from '@utils/errorHandler'

/**
 * Get all employees (from admin_staff table)
 * Used for the Admin User Management list
 */
export const getAllEmployees = async () => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('admin_staff')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  })
}

/**
 * Create a new employee
 * Calls 'create-employee' Edge Function
 */
export const createEmployee = async (employeeData) => {
  return asyncHandler(async () => {
    const headers = await getAuthHeaders()
    console.log('Sending request with headers:', headers)
    console.log('Headers keys:', Object.keys(headers))
    
    const { data, error } = await supabase.functions.invoke('create-employee', {
      body: employeeData,
      headers
    })

    if (error) {
      console.error('Edge function error:', error)
      console.error('Error details:', JSON.stringify(error, null, 2))
      throw error
    }

    if (data?.success === false) {
      throw new Error(data.error || 'Failed to create employee')
    }

    return data
  })
}

/**
 * Update an existing employee
 * Calls 'create-employee' Edge Function with employee_id
 */
export const updateEmployee = async (employeeId, updates) => {
  return asyncHandler(async () => {
    const headers = await getAuthHeaders()
    const { data, error } = await supabase.functions.invoke('create-employee', {
      body: {
        employee_id: employeeId,
        ...updates
      },
      headers
    })

    if (error) {
      console.error('Edge function error:', error)
      throw error
    }

    if (data?.success === false) {
      throw new Error(data.error || 'Failed to update employee')
    }

    return data
  })
}

/**
 * Delete an employee
 * Calls 'delete-employee' Edge Function
 */
export const deleteEmployee = async (userId) => {
  return asyncHandler(async () => {
    const headers = await getAuthHeaders()
    const { data, error } = await supabase.functions.invoke('delete-employee', {
      body: { user_id: userId },
      headers
    })

    if (error) {
      console.error('Edge function error:', error)
      throw error
    }

    if (data?.success === false) {
      throw new Error(data.error || 'Failed to delete employee')
    }

    return data
  })
}

/**
 * Toggle employee status
 * Updates admin_staff table directly (since it's a simple boolean)
 * OR we can use updateEmployee if strict logic is needed 
 */
export const toggleEmployeeStatus = async (employeeId, currentStatus) => {
  return asyncHandler(async () => {
    const newStatus = !currentStatus
    return await updateEmployee(employeeId, { is_active: newStatus })
  })
}
