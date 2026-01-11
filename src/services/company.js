import { supabase } from '@config/supabase'
import { asyncHandler } from '@utils/errorHandler'

/**
 * Company Service - CRUD operations for companies
 */

/**
 * Get all companies (includes inactive for admin/root)
 */
export const getAllCompanies = async () => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .order('name', { ascending: true })

    if (error) throw error
    return data
  })
}

/**
 * Get only active companies (for dropdowns)
 */
export const getActiveCompanies = async () => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('status', 'active')
      .order('name', { ascending: true })

    if (error) throw error
    return data
  })
}

/**
 * Get company by ID
 */
export const getCompanyById = async (id) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Create new company
 */
export const createCompany = async (companyData) => {
  return asyncHandler(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    const { data, error } = await supabase
      .from('companies')
      .insert([{
        name: companyData.name,
        status: 'active',
        created_by: user.id
      }])
      .select()
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Update company
 */
export const updateCompany = async (id, companyData) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('companies')
      .update({
        name: companyData.name,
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
 * Toggle company status (active/inactive)
 */
export const toggleCompanyStatus = async (id, currentStatus) => {
  return asyncHandler(async () => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active'
    
    const { data, error } = await supabase
      .from('companies')
      .update({
        status: newStatus,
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
 * Delete company (soft delete - set to inactive)
 */
export const deleteCompany = async (id) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('companies')
      .update({
        status: 'inactive',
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
 * Search companies by name
 */
export const searchCompanies = async (searchTerm) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('companies')
      .select('*')
      .ilike('name', `%${searchTerm}%`)
      .order('name', { ascending: true })

    if (error) throw error
    return data
  })
}
