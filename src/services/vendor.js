import { supabase } from '@config/supabase'
import { asyncHandler } from '@utils/errorHandler'

/**
 * Vendor Service - CRUD operations for vendors
 */

/**
 * Get all vendors
 */
export const getAllVendors = async () => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('vendors')
      .select('*')
      .order('name', { ascending: true })

    if (error) throw error
    return data
  })
}

/**
 * Get vendor by ID
 */
export const getVendorById = async (id) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('vendors')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Create new vendor
 */
export const createVendor = async (vendorData) => {
  return asyncHandler(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    const { data, error } = await supabase
      .from('vendors')
      .insert([{
        name: vendorData.name,
        contact_person: vendorData.contact_person || null,
        phone: vendorData.phone || null,
        email: vendorData.email || null,
        address: vendorData.address || null,
        created_by: user.id
      }])
      .select()
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Update vendor
 */
export const updateVendor = async (id, vendorData) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('vendors')
      .update({
        name: vendorData.name,
        contact_person: vendorData.contact_person || null,
        phone: vendorData.phone || null,
        email: vendorData.email || null,
        address: vendorData.address || null,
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
 * Delete vendor
 */
export const deleteVendor = async (id) => {
  return asyncHandler(async () => {
    const { error } = await supabase
      .from('vendors')
      .delete()
      .eq('id', id)

    if (error) throw error
    return { success: true }
  })
}

/**
 * Search vendors by name
 */
export const searchVendors = async (searchTerm) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('vendors')
      .select('*')
      .ilike('name', `%${searchTerm}%`)
      .order('name', { ascending: true })

    if (error) throw error
    return data
  })
}
