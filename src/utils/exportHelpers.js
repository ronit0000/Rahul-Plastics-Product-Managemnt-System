import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Export data to Excel
 */
export const exportToExcel = (data, filename, sheetName = 'Sheet1') => {
    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    // Generate Excel file
    XLSX.writeFile(wb, `${filename}.xlsx`);
};

/**
 * Export data to PDF
 */
export const exportToPDF = (columns, data, filename, title = 'Report') => {
    const doc = new jsPDF();

    // Add title
    doc.setFontSize(16);
    doc.text(title, 14, 15);

    // Add date
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN')}`, 14, 22);

    // Add table
    autoTable(doc, {
        startY: 30,
        head: [columns],
        body: data,
        theme: 'grid',
        styles: { fontSize: 8 },
        headStyles: { fillColor: [59, 130, 246] } // Blue header
    });

    // Save PDF
    doc.save(`${filename}.pdf`);
};

/**
 * Format date for display
 */
export const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

/**
 * Format currency for display
 */
export const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return '₹0.00';
    return `₹${Number(amount).toFixed(2)}`;
};
