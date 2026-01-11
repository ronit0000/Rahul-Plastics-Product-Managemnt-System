import * as XLSX from 'xlsx'
import { formatDate, formatCurrency } from '@utils/formatters'

/**
 * Export Service - Excel export functionality
 */

/**
 * Export products to Excel
 */
export const exportProductsToExcel = (products, companyName = 'All Companies') => {
  try {
    // Prepare data for Excel
    const excelData = products.map(product => ({
      'Company': product.companies?.name || '-',
      'Product Name': product.name,
      'Variant': product.variant || '-',
      'Base Rate (₹)': product.base_rate,
      'GST (%)': product.gst_percentage,
      'After GST Rate (₹)': product.after_gst_rate,
      'Last Updated': formatDate(product.last_updated_at)
    }))

    // Create workbook
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(excelData)

    // Set column widths
    ws['!cols'] = [
      { wch: 25 }, // Company
      { wch: 30 }, // Product Name
      { wch: 20 }, // Variant
      { wch: 15 }, // Base Rate
      { wch: 10 }, // GST
      { wch: 18 }, // After GST Rate
      { wch: 15 }  // Last Updated
    ]

    XLSX.utils.book_append_sheet(wb, ws, 'Products')

    // Generate filename with date
    const filename = `Products_${companyName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`

    // Download file
    XLSX.writeFile(wb, filename)

    return { success: true, filename }
  } catch (error) {
    console.error('Error exporting products:', error)
    throw new Error('Failed to export products to Excel')
  }
}

/**
 * Export invoices to Excel
 */
export const exportInvoicesToExcel = (invoices, companyName = 'All Companies') => {
  try {
    // Prepare data for Excel
    const excelData = invoices.map(invoice => ({
      'Invoice Number': invoice.vendor_invoice_number,
      'Company': invoice.companies?.name || '-',
      'Vendor': invoice.vendors?.name || '-',
      'Invoice Date': formatDate(invoice.invoice_date),
      'Status': invoice.status.toUpperCase(),
      'Created': formatDate(invoice.created_at),
      'Deleted': invoice.is_deleted ? 'Yes' : 'No'
    }))

    // Create workbook
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(excelData)

    // Set column widths
    ws['!cols'] = [
      { wch: 20 }, // Invoice Number
      { wch: 25 }, // Company
      { wch: 25 }, // Vendor
      { wch: 15 }, // Invoice Date
      { wch: 12 }, // Status
      { wch: 15 }, // Created
      { wch: 10 }  // Deleted
    ]

    XLSX.utils.book_append_sheet(wb, ws, 'Invoices')

    // Generate filename with date
    const filename = `Invoices_${companyName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`

    // Download file
    XLSX.writeFile(wb, filename)

    return { success: true, filename }
  } catch (error) {
    console.error('Error exporting invoices:', error)
    throw new Error('Failed to export invoices to Excel')
  }
}

/**
 * Export invoice with items to Excel
 */
export const exportInvoiceDetailsToExcel = (invoice) => {
  try {
    // Prepare invoice details
    const invoiceInfo = [
      ['Invoice Number', invoice.vendor_invoice_number],
      ['Company', invoice.companies?.name],
      ['Vendor', invoice.vendors?.name],
      ['Contact Person', invoice.vendors?.contact_person || '-'],
      ['Phone', invoice.vendors?.phone || '-'],
      ['Invoice Date', formatDate(invoice.invoice_date)],
      ['Status', invoice.status.toUpperCase()],
      [''],
      ['Product Details']
    ]

    // Prepare items data
    const itemsData = invoice.invoice_items?.map(item => ({
      'Product': item.product_name_snapshot,
      'Base Rate (₹)': item.rate_used,
      'GST (%)': item.gst_percentage,
      'After GST Rate (₹)': item.after_gst_rate,
      'Quantity': item.quantity,
      'Total (₹)': (item.after_gst_rate * item.quantity).toFixed(2)
    })) || []

    // Calculate total
    const total = itemsData.reduce((sum, item) => sum + parseFloat(item['Total (₹)']), 0)

    // Create workbook
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.aoa_to_sheet(invoiceInfo)

    // Add items table
    XLSX.utils.sheet_add_json(ws, itemsData, { origin: -1, skipHeader: false })

    // Add total row
    const lastRow = invoiceInfo.length + itemsData.length + 1
    XLSX.utils.sheet_add_aoa(ws, [['', '', '', '', 'TOTAL', formatCurrency(total)]], { origin: lastRow })

    // Set column widths
    ws['!cols'] = [
      { wch: 20 },
      { wch: 40 },
      { wch: 15 },
      { wch: 10 },
      { wch: 18 },
      { wch: 12 },
      { wch: 15 }
    ]

    XLSX.utils.book_append_sheet(wb, ws, 'Invoice Details')

    // Generate filename
    const filename = `Invoice_${invoice.vendor_invoice_number.replace(/\//g, '-')}_${new Date().toISOString().split('T')[0]}.xlsx`

    // Download file
    XLSX.writeFile(wb, filename)

    return { success: true, filename }
  } catch (error) {
    console.error('Error exporting invoice details:', error)
    throw new Error('Failed to export invoice details to Excel')
  }
}
