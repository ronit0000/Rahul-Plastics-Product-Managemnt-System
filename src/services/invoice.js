import { supabase } from '@config/supabase'
import { asyncHandler } from '@utils/errorHandler'

/**
 * Invoice Service - CRUD operations for invoices with soft/hard delete
 */

/**
 * Get all invoices by company (excludes soft deleted)
 */
export const getInvoicesByCompany = async (companyId, includeDeleted = false) => {
  return asyncHandler(async () => {
    let query = supabase
      .from('invoices')
      .select(`
        *,
        companies (name),
        vendors (name)
      `)
      .eq('company_id', companyId)

    if (!includeDeleted) {
      query = query.eq('is_deleted', false)
    }

    const { data, error } = await query.order('invoice_date', { ascending: false })

    if (error) throw error
    return data
  })
}

/**
 * Get all invoices (for root user)
 */
export const getAllInvoices = async (includeDeleted = false) => {
  return asyncHandler(async () => {
    let query = supabase
      .from('invoices')
      .select(`
        *,
        companies (name),
        vendors (name),
        last_edited_user:last_edited_by (email),
        created_user:created_by (email)
      `)

    if (!includeDeleted) {
      query = query.eq('is_deleted', false)
    }

    const { data, error } = await query.order('invoice_date', { ascending: false })

    if (error) throw error
    return data
  })
}

/**
 * Get invoice by ID with items
 */
export const getInvoiceById = async (id) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('invoices')
      .select(`
        *,
        companies (name),
        vendors (name, email, phone),
        created_user:created_by (email),
        last_edited_user:last_edited_by (email),
        invoice_items (
          *,
          products (name, variant)
        )
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Get invoice by invoice number
 */
export const getInvoiceByNumber = async (invoiceNumber, companyId = null) => {
  return asyncHandler(async () => {
    let query = supabase
      .from('invoices')
      .select(`
        *,
        companies (name),
        vendors (name, email, phone),
        created_user:created_by (email),
        last_edited_user:last_edited_by (email),
        invoice_items (
          *,
          products (name, variant)
        )
      `)
      .eq('invoice_number', invoiceNumber)

    if (companyId) {
      query = query.eq('company_id', companyId)
    }

    const { data, error } = await query.maybeSingle()

    if (error) throw error
    return data
  })
}

/**
 * Create new invoice
 */
export const createInvoice = async (invoiceData) => {
  return asyncHandler(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    // Create invoice
    const { data: invoice, error: invoiceError } = await supabase
      .from('invoices')
      .insert([{
        company_id: invoiceData.company_id,
        vendor_id: invoiceData.vendor_id || null,
        vendor_invoice_number: invoiceData.vendor_invoice_number,
        invoice_date: invoiceData.invoice_date,
        total_amount: invoiceData.total_amount,
        created_by: user.id,
        last_edited_by: user.id,
        last_edited_at: new Date().toISOString()
      }])
      .select()
      .single()

    if (invoiceError) throw invoiceError

    // Create invoice items
    if (invoiceData.invoice_items && invoiceData.invoice_items.length > 0) {
      const itemsToInsert = invoiceData.invoice_items.map(item => ({
        invoice_id: invoice.id,
        product_id: item.product_id || null,
        product_name: item.product_name,
        base_rate: item.base_rate,
        gst_percentage: item.gst_percentage,
        gst_value: item.gst_value,
        final_rate: item.final_rate,
        quantity: item.quantity,
        amount: item.amount
      }))

      const { error: itemsError } = await supabase
        .from('invoice_items')
        .insert(itemsToInsert)

      if (itemsError) throw itemsError
    }

    return invoice
  })
}

/**
 * Update invoice
 */
export const updateInvoice = async (id, invoiceData) => {
  return asyncHandler(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    // Update invoice
    const { data: invoice, error: invoiceError } = await supabase
      .from('invoices')
      .update({
        vendor_id: invoiceData.vendor_id || null,
        vendor_invoice_number: invoiceData.vendor_invoice_number,
        invoice_date: invoiceData.invoice_date,
        total_amount: invoiceData.total_amount,
        last_edited_by: user.id,
        last_edited_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (invoiceError) throw invoiceError

    // Delete existing items
    const { error: deleteError } = await supabase
      .from('invoice_items')
      .delete()
      .eq('invoice_id', id)

    if (deleteError) throw deleteError

    // Insert new items
    if (invoiceData.invoice_items && invoiceData.invoice_items.length > 0) {
      const itemsToInsert = invoiceData.invoice_items.map(item => ({
        invoice_id: id,
        product_id: item.product_id || null,
        product_name: item.product_name,
        base_rate: item.base_rate,
        gst_percentage: item.gst_percentage,
        gst_value: item.gst_value,
        final_rate: item.final_rate,
        quantity: item.quantity,
        amount: item.amount
      }))

      const { error: itemsError } = await supabase
        .from('invoice_items')
        .insert(itemsToInsert)

      if (itemsError) throw itemsError
    }

    return invoice
  })
}

/**
 * Soft delete invoice
 */
export const softDeleteInvoice = async (id) => {
  return asyncHandler(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    const { data, error } = await supabase
      .from('invoices')
      .update({
        is_deleted: true,
        deleted_at: new Date().toISOString(),
        deleted_by: user.id
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Delete invoice (hard delete)
 */
export const deleteInvoice = async (id) => {
  return asyncHandler(async () => {
    // Delete invoice items first (FK constraint)
    const { error: itemsError } = await supabase
      .from('invoice_items')
      .delete()
      .eq('invoice_id', id)

    if (itemsError) throw itemsError

    // Delete invoice
    const { error } = await supabase
      .from('invoices')
      .delete()
      .eq('id', id)

    if (error) throw error
    return { success: true }
  })
}

/**
 * Restore soft deleted invoice
 */
export const restoreInvoice = async (id) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('invoices')
      .update({
        is_deleted: false,
        deleted_at: null,
        deleted_by: null
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Hard delete invoice (permanent)
 */
export const hardDeleteInvoice = async (id) => {
  return asyncHandler(async () => {
    // Delete invoice items first (FK constraint)
    const { error: itemsError } = await supabase
      .from('invoice_items')
      .delete()
      .eq('invoice_id', id)

    if (itemsError) throw itemsError

    // Delete invoice
    const { error } = await supabase
      .from('invoices')
      .delete()
      .eq('id', id)

    if (error) throw error
    return { success: true }
  })
}

/**
 * Finalize invoice (change status to finalized)
 */
export const finalizeInvoice = async (id) => {
  return asyncHandler(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    const { data, error } = await supabase
      .from('invoices')
      .update({
        status: 'finalized',
        updated_at: new Date().toISOString(),
        updated_by: user.id
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Search invoices by invoice number
 */
export const searchInvoices = async (searchTerm, companyId = null) => {
  return asyncHandler(async () => {
    let query = supabase
      .from('invoices')
      .select(`
        *,
        companies (name),
        vendors (name)
      `)
      .eq('is_deleted', false)
      .ilike('vendor_invoice_number', `%${searchTerm}%`)

    if (companyId) {
      query = query.eq('company_id', companyId)
    }

    const { data, error } = await query.order('invoice_date', { ascending: false })

    if (error) throw error
    return data
  })
}
