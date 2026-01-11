import { supabase } from '@config/supabase'
import { asyncHandler } from '@utils/errorHandler'

/**
 * Audit Service - Audit log operations
 */

/**
 * Get all audit logs with filters
 */
export const getAuditLogs = async (filters = {}) => {
  return asyncHandler(async () => {
    let query = supabase
      .from('audit_logs')
      .select(`
        *,
        users (email)
      `)

    // Apply filters
    if (filters.entity_type) {
      query = query.eq('entity_type', filters.entity_type)
    }

    if (filters.action) {
      query = query.eq('action', filters.action)
    }

    if (filters.user_id) {
      query = query.eq('user_id', filters.user_id)
    }

    if (filters.startDate) {
      query = query.gte('created_at', filters.startDate)
    }

    if (filters.endDate) {
      query = query.lte('created_at', filters.endDate)
    }

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .limit(filters.limit || 100)

    if (error) throw error
    return data
  })
}

/**
 * Get audit logs for specific entity
 */
export const getEntityAuditLogs = async (entityType, entityId) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('audit_logs')
      .select(`
        *,
        users (email)
      `)
      .eq('entity_type', entityType)
      .eq('entity_id', entityId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  })
}

/**
 * Create audit log
 */
export const createAuditLog = async (logData) => {
  return asyncHandler(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    const { data, error } = await supabase
      .from('audit_logs')
      .insert([{
        user_id: user.id,
        entity_type: logData.entity_type,
        entity_id: logData.entity_id,
        action: logData.action,
        old_data: logData.old_data || null,
        new_data: logData.new_data || null,
        description: logData.description || null
      }])
      .select()
      .single()

    if (error) throw error
    return data
  })
}
