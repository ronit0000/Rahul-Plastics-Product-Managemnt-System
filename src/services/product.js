import { supabase } from '@config/supabase'
import { asyncHandler } from '@utils/errorHandler'
import { calculateAfterGstRate } from '@utils/formatters'

/**
 * Product Service - CRUD operations for products with price history
 */

/**
 * Get all products by company
 */
export const getProductsByCompany = async (companyId) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        companies (name, status)
      `)
      .eq('company_id', companyId)
      .order('name', { ascending: true })

    if (error) throw error
    return data
  })
}

/**
 * Get all products (for admin/root)
 */
export const getAllProducts = async () => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        companies (name, status),
        users:last_updated_by (email)
      `)
      .order('name', { ascending: true })

    if (error) throw error
    return data
  })
}

/**
 * Search products by name (with optional company filter)
 */
export const searchProducts = async (searchTerm, companyId = null) => {
  return asyncHandler(async () => {
    let query = supabase
      .from('products')
      .select(`
        *,
        companies (name, status)
      `)
      .ilike('name', `%${searchTerm}%`)

    if (companyId) {
      query = query.eq('company_id', companyId)
    }

    const { data, error } = await query.order('name', { ascending: true })

    if (error) throw error
    return data
  })
}

/**
 * Get product by ID
 */
export const getProductById = async (id) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        companies (name, status)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  })
}

/**
 * Create new product
 */
export const createProduct = async (productData) => {
  return asyncHandler(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    // Calculate after GST rate
    const afterGstRate = calculateAfterGstRate(
      productData.base_rate,
      productData.gst_percentage
    )
    
    const { data, error } = await supabase
      .from('products')
      .insert([{
        company_id: productData.company_id,
        name: productData.name,
        variant: productData.variant || null,
        base_rate: productData.base_rate,
        gst_percentage: productData.gst_percentage,
        after_gst_rate: afterGstRate,
        created_by: user.id,
        last_updated_by: user.id
      }])
      .select()
      .single()

    if (error) throw error

    // Log initial price in history
    await logPriceChange(data.id, null, data, user.id)

    return data
  })
}

/**
 * Update product (with price history logging)
 */
export const updateProduct = async (id, productData, oldProductData) => {
  return asyncHandler(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    // Calculate new after GST rate
    const afterGstRate = calculateAfterGstRate(
      productData.base_rate,
      productData.gst_percentage
    )
    
    const { data, error } = await supabase
      .from('products')
      .update({
        name: productData.name,
        variant: productData.variant || null,
        base_rate: productData.base_rate,
        gst_percentage: productData.gst_percentage,
        after_gst_rate: afterGstRate,
        last_updated_by: user.id,
        last_updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    // Log price change if rates changed
    const rateChanged = 
      oldProductData.base_rate !== productData.base_rate ||
      oldProductData.gst_percentage !== productData.gst_percentage

    if (rateChanged) {
      await logPriceChange(id, oldProductData, data, user.id)
    }

    return data
  })
}

/**
 * Delete product
 */
export const deleteProduct = async (id) => {
  return asyncHandler(async () => {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (error) throw error
    return { success: true }
  })
}

/**
 * Get price history for a product
 */
export const getPriceHistory = async (productId) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('product_price_history')
      .select('*, users(email)')
      .eq('product_id', productId)
      .order('changed_at', { ascending: false })

    if (error) throw error
    return data
  })
}

/**
 * Log price change to history
 */
const logPriceChange = async (productId, oldProduct, newProduct, userId) => {
  return asyncHandler(async () => {
    const { error } = await supabase
      .from('product_price_history')
      .insert([{
        product_id: productId,
        old_base_rate: oldProduct?.base_rate || null,
        new_base_rate: newProduct.base_rate,
        old_gst_percentage: oldProduct?.gst_percentage || null,
        new_gst_percentage: newProduct.gst_percentage,
        old_after_gst_rate: oldProduct?.after_gst_rate || null,
        new_after_gst_rate: newProduct.after_gst_rate,
        changed_by: userId
      }])

    if (error) throw error
    return { success: true }
  })
}

/**
 * Get products for autocomplete (name search)
 */
export const autocompleteProducts = async (searchTerm, companyId) => {
  return asyncHandler(async () => {
    const { data, error } = await supabase
      .from('products')
      .select('id, name, variant, base_rate, gst_percentage, after_gst_rate')
      .eq('company_id', companyId)
      .ilike('name', `%${searchTerm}%`)
      .limit(10)

    if (error) throw error
    return data
  })
}
