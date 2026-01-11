import { supabase } from '@config/supabase'
import { asyncHandler } from '@utils/errorHandler'
import { USER_ROLES, ROOT_EMAIL } from '@utils/constants'

/**
 * User Service - User management operations
 */

/**
 * Get all users (excluding root)
 */
export const getAllUsers = async () => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        companies (name)
      `)
      .neq('email', ROOT_EMAIL)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  })
}

/**
 * Get users by company
 */
export const getUsersByCompany = async (companyId) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        companies (name)
      `)
      .eq('company_id', companyId)
      .neq('email', ROOT_EMAIL)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  })
}

/**
 * Get user by ID
 */
export const getUserById = async (id) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        companies (name)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Create new user (admin or worker)
 */
export const createUser = async (userData) => {
  return asyncHandler(async () => {
    // Create auth user first
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: userData.email,
      password: userData.password,
      email_confirm: true
    })

    if (authError) throw authError

    // Create user record in public.users
    const { data, error } = await supabase
      .from('users')
      .insert([{
        id: authData.user.id,
        email: userData.email,
        role: userData.role,
        company_id: userData.company_id,
        is_active: true
      }])
      .select()
      .single()

    if (error) {
      // Rollback: delete auth user if public.users creation fails
      await supabase.auth.admin.deleteUser(authData.user.id)
      throw error
    }

    return data
  })
}

/**
 * Update user
 */
export const updateUser = async (id, userData) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('users')
      .update({
        role: userData.role,
        company_id: userData.company_id,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Toggle user active status
 */
export const toggleUserStatus = async (id, currentStatus) => {
  return asyncHandler(async () => {
    const newStatus = !currentStatus
    
    const { data, error } = await supabase
      .from('users')
      .update({
        is_active: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Reset user password
 */
export const resetUserPassword = async (userId, newPassword) => {
  return asyncHandler(async () => {
    const { error } = await supabase.auth.admin.updateUserById(userId, {
      password: newPassword
    })

    if (error) throw error
    return { success: true }
  })
}

/**
 * Delete user (cannot delete root)
 */
export const deleteUser = async (id) => {
  return asyncHandler(async () => {
    // Get user email to check if root
    const { data: user } = await supabase
      .from('users')
      .select('email')
      .eq('id', id)
      .single()

    if (user.email === ROOT_EMAIL) {
      throw new Error('Cannot delete root user')
    }

    // Delete from public.users (auth.users will be handled by trigger)
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id)

    if (error) throw error

    // Delete from auth.users
    await supabase.auth.admin.deleteUser(id)

    return { success: true }
  })
}
