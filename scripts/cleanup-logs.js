#!/usr/bin/env node

/**
 * Code Cleanup Script
 * Removes debug console.log statements from production code
 * 
 * Run with: node cleanup-logs.js
 */

const fs = require('fs');
const path = require('path');

const filesToClean = [
    'src/components/Worker/ReceiptEntry.jsx',
    'src/components/Dashboard/Dashboard.jsx',
    'src/components/Admin/InvoiceManagement.jsx',
    'src/components/Admin/InvoiceViewModal.jsx',
    'src/components/Admin/VerificationForm.jsx',
    'src/services/receipt.js'
];

// Patterns to remove (debug console.logs only, keep console.error)
const patternsToRemove = [
    /^\s*console\.log\([^)]*\);?\s*$/gm,
    /console\.log\('.*?DEBUG.*?'\)/g,
    /console\.log\('.*?RAW.*?'\)/g,
    /console\.log\('.*?RESULT.*?'\)/g
];

filesToClean.forEach(filePath => {
    const fullPath = path.join(__dirname, '..', filePath);

    try {
        let content = fs.readFileSync(fullPath, 'utf8');
        let originalContent = content;

        // Remove console.log patterns
        patternsToRemove.forEach(pattern => {
            content = content.replace(pattern, '');
        });

        // Remove empty lines (max 2 consecutive)
        content = content.replace(/\n\n\n+/g, '\n\n');

        if (content !== originalContent) {
            fs.writeFileSync(fullPath, content, 'utf8');
            console.log(`✅ Cleaned: ${filePath}`);
        } else {
            console.log(`⏭️  Skipped: ${filePath} (no changes)`);
        }
    } catch (error) {
        console.error(`❌ Error cleaning ${filePath}:`, error.message);
    }
});

console.log('\n🎉 Cleanup complete!');
