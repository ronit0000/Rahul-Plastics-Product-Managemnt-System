import { supabase } from '@config/supabase'
import { asyncHandler } from '@utils/errorHandler'
import { createProduct, updateProduct, getProductById } from './product'
import { getInvoiceByNumber, createInvoice, updateInvoice } from './invoice'

/**
 * Receipt Service - CRUD and Verification operations
 */

/**
 * Get all receipts (with pagination and filters)
 */
export const getAllReceipts = async ({ page = 1, limit = 10, filters = {} }) => {
    return asyncHandler(async () => {
        let query = supabase
            .from('product_receipts')
            .select(`
        *,
        transport:transports(name),
        company:companies(name),
        items:product_receipt_items(count)
      `, { count: 'exact' })

        // Apply filters
        if (filters.lr_number) {
            query = query.ilike('lr_number', `%${filters.lr_number}%`)
        }
        if (filters.company_id) {
            query = query.eq('company_id', filters.company_id)
        }
        if (filters.transport_id) {
            query = query.eq('transport_id', filters.transport_id)
        }
        if (filters.status) {
            query = query.eq('status', filters.status)
        }
        if (filters.startDate) {
            query = query.gte('receipt_date', filters.startDate)
        }
        if (filters.endDate) {
            query = query.lte('receipt_date', filters.endDate)
        }
        // DEBUG: Disabled entered_by filter - RLS is off, we want to see all receipts
        // if (filters.entered_by) {
        //     query = query.eq('entered_by', filters.entered_by)
        // }

        // Pagination
        const from = (page - 1) * limit
        const to = from + limit - 1

        const { data, error, count } = await query
            .order('receipt_date', { ascending: false })
            .range(from, to)

        console.log('getAllReceipts RAW RESPONSE:', { data, error, count })

        if (error) throw error

        return { data, count }
    })
}

/**
 * Get single receipt by ID (with full details)
 */
export const getReceiptById = async (id) => {
    return asyncHandler(async () => {
        const { data, error } = await supabase
            .from('product_receipts')
            .select(`
        *,
        transport:transports(name),
        company:companies(name),
        items:product_receipt_items(*)
      `)
            .eq('id', id)
            .single()

        if (error) throw error
        console.log('getReceiptById RAW DATA:', data)
        return data
    })
}


/**
 * Check if LR Number exists (bypasses RLS using database function)
 */
export const checkLrNumberExists = async (lrNumber) => {
    return asyncHandler(async () => {
        // Use the database function that bypasses RLS
        const { data, error } = await supabase
            .rpc('check_lr_number_exists', { lr_num: lrNumber })

        if (error) {
            console.error('Error checking LR number:', error)
            throw error
        }

        console.log('checkLrNumberExists RAW RESULT:', { data, error, lrNumber })

        // The function returns a boolean directly
        return data
    })
}

/**
 * Create new receipt
 */
export const createReceipt = async (receiptData) => {
    return asyncHandler(async () => {
        const { data: { user } } = await supabase.auth.getUser()

        // 1. Create Receipt Header
        const { data: receipt, error: receiptError } = await supabase
            .from('product_receipts')
            .insert([{
                lr_number: receiptData.lr_number,
                transport_id: receiptData.transport_id,
                company_id: receiptData.company_id,
                receipt_date: receiptData.receipt_date,
                status: 'received_from_transport',
                entered_by: user.id
            }])
            .select()
            .single()

        if (receiptError) throw receiptError

        try {
            // 2. Create Receipt Items
            const itemsToInsert = receiptData.items.map(item => ({
                receipt_id: receipt.id,
                product_name: item.product_name,
                quantity: item.quantity
            }))

            const { error: itemsError } = await supabase
                .from('product_receipt_items')
                .insert(itemsToInsert)

            if (itemsError) throw itemsError

            return receipt

        } catch (err) {
            // Rollback: Delete receipt if items fail
            await supabase.from('product_receipts').delete().eq('id', receipt.id)
            throw err
        }
    })
}

/**
 * Update receipt (only if status is received_from_transport)
 */
export const updateReceipt = async (id, receiptData) => {
    return asyncHandler(async () => {
        // 1. Verify status first (double check)
        const { data: current } = await supabase
            .from('product_receipts')
            .select('status')
            .eq('id', id)
            .single()

        if (current.status !== 'received_from_transport') {
            throw new Error('Receipt cannot be updated: already processed')
        }

        // 2. Update Header
        const { error: headerError } = await supabase
            .from('product_receipts')
            .update({
                lr_number: receiptData.lr_number,
                transport_id: receiptData.transport_id,
                company_id: receiptData.company_id,
                receipt_date: receiptData.receipt_date,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)

        if (headerError) throw headerError

        // 3. Update Items (Delete all and Re-insert method is safest for now)
        // In a real refined app, we might diff them, but this is cleaner for MVP
        const { error: deleteError } = await supabase
            .from('product_receipt_items')
            .delete()
            .eq('receipt_id', id)

        if (deleteError) throw deleteError

        const itemsToInsert = receiptData.items.map(item => ({
            receipt_id: id,
            product_name: item.product_name,
            quantity: item.quantity
        }))

        const { error: insertError } = await supabase
            .from('product_receipt_items')
            .insert(itemsToInsert)

        if (insertError) throw insertError

        return { success: true }
    })
}

/**
 * Delete receipt
 */
export const deleteReceipt = async (id) => {
    return asyncHandler(async () => {
        // Check status
        const { data: current } = await supabase
            .from('product_receipts')
            .select('status')
            .eq('id', id)
            .single()

        if (current.status !== 'received_from_transport') {
            throw new Error('Receipt cannot be deleted: already processed')
        }

        const { error } = await supabase
            .from('product_receipts')
            .delete()
            .eq('id', id)

        if (error) throw error
        return { success: true }
    })
}

// ------------------------------------------------------------------
// PHASE 3: VERIFICATION FUNCTIONS
// ------------------------------------------------------------------

/**
 * Get all receipts pending verification
 */
export const getReceiptsPendingVerification = async () => {
    return asyncHandler(async () => {
        const { data, error } = await supabase
            .from('product_receipts')
            .select(`
        *,
        transport:transports(name),
        company:companies(name),
        items:product_receipt_items(*),
        entered_by_user:entered_by(email)
      `)
            .eq('status', 'received_from_transport')
            .order('receipt_date', { ascending: true })

        if (error) throw error
        return data
    })
}

/**
 * Verify a receipt and its items
 * @param {string} receiptId 
 * @param {object} verificationData - { items, invoice_number, company_id, receipt_date, set_as_final }
 */
export const verifyReceipt = async (receiptId, verificationData) => {
    return asyncHandler(async () => {
        const { data: { user } } = await supabase.auth.getUser()
        // Get Receipt Details for LR reference
        const { data: receiptDetails } = await supabase
            .from('product_receipts')
            .select('lr_number')
            .eq('id', receiptId)
            .single()

        // 1. Process Items: Update Product Master & Receipt Items
        for (const item of verificationData.items) {
            let productId = item.product_id

            // A) Update Product Master
            if (productId) {
                // Determine if rates changed
                const currentProduct = await getProductById(productId)
                if (currentProduct) {
                    const rateChanged =
                        Number(currentProduct.data?.base_rate) !== Number(item.base_rate) ||
                        Number(currentProduct.data?.gst_percentage) !== Number(item.gst_percentage)

                    if (rateChanged) {
                        // Update product master (which logs history)
                        await updateProduct(productId, {
                            ...currentProduct.data,
                            base_rate: item.base_rate,
                            gst_percentage: item.gst_percentage
                        }, currentProduct.data)
                    }
                }
            } else {
                // Create New Product
                // NOTE: 'variant' is not captured in current UI, assuming name is unique enough or variant blank
                // or splitting name if needed. For now, name = name.
                const newProduct = await createProduct({
                    company_id: verificationData.company_id,
                    name: item.product_name,
                    base_rate: item.base_rate,
                    gst_percentage: item.gst_percentage,
                    variant: null // Default null for now
                })
                productId = newProduct.data?.id || newProduct.id // Service returns unwrapped or wrapped? 
                // createProduct returns data (unwrapped object)
            }

            // B) Update Receipt Item with final Product ID and Rates
            const { error: itemError } = await supabase
                .from('product_receipt_items')
                .update({
                    product_id: productId,
                    product_name: item.product_name,
                    base_rate: item.base_rate,
                    gst_percentage: item.gst_percentage,
                    after_gst_rate: item.after_gst_rate
                })
                .eq('id', item.id)

            if (itemError) throw itemError

            // Update local item reference for invoice step
            item.product_id = productId
        }

        // 2. Handle Invoice Logic
        let invoiceId = null
        if (verificationData.invoice_number) {
            // Check if invoice exists
            const existingInvoice = await getInvoiceByNumber(verificationData.invoice_number, verificationData.company_id)

            console.log('verifyReceipt: existingInvoice check:', existingInvoice)

            if (existingInvoice.success && existingInvoice.data) {
                invoiceId = existingInvoice.data.id
                // Append items to existing invoice
                const newInvoiceItems = verificationData.items.map(item => ({
                    invoice_id: invoiceId,
                    product_id: item.product_id,
                    product_name: item.product_name,
                    base_rate: item.base_rate,
                    gst_percentage: item.gst_percentage,
                    gst_value: (item.base_rate * item.gst_percentage / 100),
                    final_rate: item.after_gst_rate,
                    quantity: item.quantity,
                    amount: (item.after_gst_rate * item.quantity),
                    receipt_item_id: item.id,
                    lr_number: receiptDetails.lr_number
                }))

                // Insert directly to invoice_items (appending)
                const { error: appendError } = await supabase
                    .from('invoice_items')
                    .insert(newInvoiceItems)

                if (appendError) {
                    console.error('verifyReceipt: Failed to append invoice items:', appendError)
                    throw appendError
                }

            } else {
                // Create New Invoice
                const invoiceTotal = verificationData.items.reduce((sum, item) => sum + (item.after_gst_rate * item.quantity), 0)

                const newInvoice = await createInvoice({
                    company_id: verificationData.company_id,
                    invoice_number: verificationData.invoice_number,
                    vendor_invoice_number: verificationData.invoice_number,
                    invoice_date: verificationData.receipt_date,
                    total_amount: invoiceTotal,
                    invoice_items: verificationData.items.map(item => ({
                        product_id: item.product_id,
                        product_name: item.product_name,
                        base_rate: item.base_rate,
                        gst_percentage: item.gst_percentage,
                        gst_value: (item.base_rate * item.gst_percentage / 100),
                        final_rate: item.after_gst_rate,
                        quantity: item.quantity,
                        amount: (item.after_gst_rate * item.quantity),
                        receipt_item_id: item.id,
                        lr_number: receiptDetails.lr_number
                    }))
                })

                console.log('verifyReceipt: createInvoice result:', newInvoice)

                if (!newInvoice.success) {
                    console.error('verifyReceipt: Failed to create invoice:', newInvoice.error)
                    throw new Error(newInvoice.error || 'Failed to create invoice')
                }

                invoiceId = newInvoice.data?.id || newInvoice.id
            }
        }

        // 3. Finalize Receipt
        if (verificationData.set_as_final) {
            const { error: receiptError } = await supabase
                .from('product_receipts')
                .update({
                    status: 'finalized',
                    verified_by: user.id,
                    verified_at: new Date().toISOString(),
                    invoice_id: invoiceId,
                    invoice_number: verificationData.invoice_number
                })
                .eq('id', receiptId)

            if (receiptError) throw receiptError
        }

        return { success: true }
    })
}
