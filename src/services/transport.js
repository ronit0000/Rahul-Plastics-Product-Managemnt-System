import { supabase } from '@config/supabase'
import { asyncHandler } from '@utils/errorHandler'

/**
 * Transport Service - CRUD operations for transports
 */

/**
 * Get all transports
 */
export const getAllTransports = async () => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('transports')
      .select(`
        *,
        created_user:created_by (email)
      `)
      .order('name', { ascending: true })

    if (error) throw error
    return data
  })
}

/**
 * Get transport by ID
 */
export const getTransportById = async (id) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('transports')
      .select(`
        *,
        created_user:created_by (email)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Create new transport (Owner/Admin only)
 */
export const createTransport = async (transportData) => {
  return asyncHandler(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    // Check if transport name already exists
    const { data: existing } = await supabase
      .from('transports')
      .select('id')
      .eq('name', transportData.name.trim())
      .single()

    if (existing) {
      throw new Error('Transport with this name already exists')
    }
    
    const { data, error } = await supabase
      .from('transports')
      .insert([{
        name: transportData.name.trim(),
        created_by: user.id
      }])
      .select(`
        *,
        created_user:created_by (email)
      `)
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Update transport (Owner/Admin only)
 */
export const updateTransport = async (id, transportData) => {
  return asyncHandler(async () => {
    // Check if new name already exists (excluding current transport)
    const { data: existing } = await supabase
      .from('transports')
      .select('id')
      .eq('name', transportData.name.trim())
      .neq('id', id)
      .single()

    if (existing) {
      throw new Error('Transport with this name already exists')
    }

    const { data, error } = await supabase
      .from('transports')
      .update({
        name: transportData.name.trim(),
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        *,
        created_user:created_by (email)
      `)
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Check if transport is used in any receipts
 */
export const isTransportUsed = async (transportId) => {
  return asyncHandler(async () => {
    try {
      // Check if transport is used in product_receipts table
      // Note: This table will be created in Phase 1
      const { data, error } = await supabase
        .from('product_receipts')
        .select('id')
        .eq('transport_id', transportId)
        .limit(1)

      if (error) {
        // Table doesn't exist yet (Phase 1 not completed), so transport is not used
        if (error.code === '42P01' || error.message?.includes('does not exist')) {
          return false
        }
        throw error
      }

      return data && data.length > 0
    } catch (err) {
      // If table doesn't exist, transport is not used
      if (err.message?.includes('does not exist') || err.code === '42P01') {
        return false
      }
      throw err
    }
  })
}

/**
 * Delete transport (Owner/Admin only)
 * Checks if transport is used before deletion
 */
export const deleteTransport = async (id) => {
  return asyncHandler(async () => {
    // Check if transport is used in receipts
    const isUsedResult = await isTransportUsed(id)
    
    if (isUsedResult.success && isUsedResult.data) {
      throw new Error('Cannot delete transport. It is being used in one or more receipts.')
    }

    const { error } = await supabase
      .from('transports')
      .delete()
      .eq('id', id)

    if (error) throw error
    return { success: true }
  })
}

/**
 * Search transports by name
 */
export const searchTransports = async (searchTerm) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('transports')
      .select(`
        *,
        created_user:created_by (email)
      `)
      .ilike('name', `%${searchTerm}%`)
      .order('name', { ascending: true })

    if (error) throw error
    return data
  })
}

