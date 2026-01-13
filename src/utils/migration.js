import { supabase } from '@config/supabase'

/**
 * Run database migration to update invoice schema
 * This will execute the SQL to update invoice_items and invoices tables
 */
export const runInvoiceSchemaMigration = async () => {
  try {
    console.log('🔄 Starting invoice schema migration...')
    
    // Step 1: Add total_amount to invoices
    const step1 = await supabase.rpc('exec_sql', {
      sql: `
        ALTER TABLE public.invoices 
        ADD COLUMN IF NOT EXISTS total_amount DECIMAL(12, 2) DEFAULT 0 CHECK (total_amount >= 0);
      `
    })
    
    // Step 2: Make vendor_id nullable
    const step2 = await supabase.rpc('exec_sql', {
      sql: `
        ALTER TABLE public.invoices 
        ALTER COLUMN vendor_id DROP NOT NULL;
      `
    })
    
    // Step 3: Remove status field
    const step3 = await supabase.rpc('exec_sql', {
      sql: `
        ALTER TABLE public.invoices 
        DROP COLUMN IF EXISTS status;
      `
    })
    
    // Step 4: Add last_edited tracking
    const step4 = await supabase.rpc('exec_sql', {
      sql: `
        ALTER TABLE public.invoices 
        ADD COLUMN IF NOT EXISTS last_edited_by UUID REFERENCES public.users(id);
        
        ALTER TABLE public.invoices 
        ADD COLUMN IF NOT EXISTS last_edited_at TIMESTAMPTZ DEFAULT NOW();
      `
    })
    
    // Step 5: Update invoice_items columns
    const step5 = await supabase.rpc('exec_sql', {
      sql: `
        ALTER TABLE public.invoice_items 
        DROP CONSTRAINT IF EXISTS invoice_items_product_id_fkey;
        
        ALTER TABLE public.invoice_items 
        ALTER COLUMN product_id DROP NOT NULL;
        
        ALTER TABLE public.invoice_items 
        ADD COLUMN IF NOT EXISTS gst_value DECIMAL(12, 2) DEFAULT 0 CHECK (gst_value >= 0);
        
        ALTER TABLE public.invoice_items 
        ADD COLUMN IF NOT EXISTS amount DECIMAL(12, 2) DEFAULT 0 CHECK (amount >= 0);
        
        ALTER TABLE public.invoice_items 
        ADD CONSTRAINT invoice_items_product_id_fkey 
        FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE RESTRICT;
      `
    })
    
    console.log('✅ Invoice schema migration completed!')
    return { success: true, message: 'Migration completed successfully' }
    
  } catch (error) {
    console.error('❌ Migration failed:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Check if migration is needed
 */
export const checkMigrationStatus = async () => {
  try {
    // Try to query a column that should exist after migration
    const { error } = await supabase
      .from('invoices')
      .select('total_amount, last_edited_by')
      .limit(1)
    
    // If no error, migration already done
    return { migrated: !error, error: error?.message }
  } catch (err) {
    return { migrated: false, error: err.message }
  }
}
