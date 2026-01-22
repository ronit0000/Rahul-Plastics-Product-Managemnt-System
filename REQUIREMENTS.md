# Rahul Plastics - Product Price Management System
## Complete Requirements Document

**Version:** 2.0  
**Date:** January 11, 2026  
**Status:** Major Requirements Update

---

## 🎯 System Overview

This is a **Product Price Management System** for a shop to manage product prices when they receive goods from companies via transport. This system is **NOT related to sales** - it's purely for tracking received products and their pricing information.

### Core Purpose
- Track products received from companies via transport
- Manage product pricing information (Base Price, GST, After GST Rate)
- Maintain historical records of product receipts with LR Numbers and Invoice Numbers
- Allow workers to enter initial receipt details
- Allow owners to verify and finalize product details

---

## 📋 Key Concepts

### Entities

1. **Company** - The company that sends products to the shop (e.g., Rishta)
2. **Transport** - Transport service that delivers products (e.g., ABS Transport)
3. **LR Number** - Lorry Receipt Number (unique identifier for each transport delivery)
4. **Invoice Number** - Invoice number from the company (can be same for multiple LR Numbers)
5. **Product** - Product received with pricing details
6. **Product Receipt** - Initial entry by worker when products are received
7. **Product Verification** - Owner's verification and price details entry

---

## 🔄 Complete Workflow

### Stage 1: Product Receipt (Worker Entry)

**When:** Products arrive from transport  
**Who:** Worker  
**Status:** `received_from_transport`

**Worker enters:**
1. **LR Number** (Lorry Receipt Number/Consignment Number from transport) - Required, Manual Entry, Must be Unique
2. **Transport Name** (Select from dropdown - must be added by owner first) - Required
3. **Company** (Who sent the products, e.g., "Rishta") - Required, One company per receipt
4. **Date of Receiving** - Required
5. **Products with Quantity** - Required
   - Product Name
   - Quantity

**Actions Available:**
- ✅ Worker can **edit** the receipt details
- ✅ Worker can **delete** the receipt (if not verified yet)
- ✅ Worker can **save** the receipt

**Database Storage:**
- All details stored in `product_receipts` table
- Status: `received_from_transport`
- Each receipt can have multiple products

---

### Stage 2: Product Verification (Owner Entry)

**When:** Owner verifies received products  
**Who:** Owner (Admin/Root)  
**Status:** `draft` or `finalized`

**Owner adds/updates (can be partial):**
1. **Invoice Number** - Invoice number from the company (Important for historical tracking)
2. **Base Price** - Price before GST
3. **GST Percentage** - GST rate (e.g., 18%, 12%, 5%)
4. **After GST Rate** - Final price after GST (auto-calculated, but owner can override if needed)

**Partial Verification:**
- Owner can verify **some products now** and leave others for later
- Verified products can be assigned to invoices while remaining products stay unverified
- Status can reflect mixed state at receipt level (e.g., some items linked to invoices, others pending)

**Key Rules:**
- ✅ Owner can **edit** any details (including worker-entered details)
- ❌ Worker **cannot edit** once owner takes over
- ✅ Owner can **change** product details even if already verified
- ✅ Owner can **assign Invoice Number** - Products automatically move to that invoice
- ✅ Multiple LR Numbers can share the **same Invoice Number**
- ✅ Owner can save as **Draft** or **Finalize**

**Invoice Assignment Logic:**
- When owner enters Invoice Number during verification:
  - If invoice exists (same company + invoice number) → Products move to that invoice
  - If invoice doesn't exist → **Automatically create new invoice** and assign products
- Products are **dynamically grouped** by Invoice Number + Company
- Owner can **change invoice number** after assignment (moves receipt to different invoice)
- No validation on invoice number format (each company has own format)

**Status Flow:**
```
received_from_transport → draft → finalized
```

---

## 📊 Database Schema Requirements

### New Tables Needed

#### 1. `transports` Table
```sql
CREATE TABLE transports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,  -- e.g., "ABS Transport"
    created_by UUID REFERENCES users(id),  -- Owner who added
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 2. `product_receipts` Table (Main Receipt Entry)
```sql
CREATE TABLE product_receipts (
    id UUID PRIMARY KEY,
    lr_number TEXT NOT NULL,              -- LR Number
    transport_id UUID REFERENCES transports(id),
    company_id UUID REFERENCES companies(id),
    receipt_date DATE NOT NULL,            -- Date of receiving
    status TEXT CHECK (status IN ('received_from_transport', 'draft', 'finalized')),
    invoice_id UUID REFERENCES invoices(id) NULLABLE,  -- Assigned when owner enters invoice number
    invoice_number TEXT NULLABLE,         -- Invoice number from company
    entered_by UUID REFERENCES users(id), -- Worker who entered
    verified_by UUID REFERENCES users(id) NULLABLE, -- Owner who verified
    verified_at TIMESTAMPTZ NULLABLE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_lr_number UNIQUE (lr_number)
);
```

#### 3. `product_receipt_items` Table (Products in Receipt)
```sql
CREATE TABLE product_receipt_items (
    id UUID PRIMARY KEY,
    receipt_id UUID REFERENCES product_receipts(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) NULLABLE, -- Link if product exists
    product_name TEXT NOT NULL,           -- Product name entered
    quantity DECIMAL(12, 3) NOT NULL,     -- Quantity received
    base_rate DECIMAL(12, 2) NULLABLE,    -- Added by owner
    gst_percentage DECIMAL(5, 2) NULLABLE, -- Added by owner
    after_gst_rate DECIMAL(12, 2) NULLABLE, -- Calculated by owner
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 4. Updated `invoices` Table
```sql
-- Remove vendor_id (not needed)
-- Add invoice_number (from company)
-- Status: draft/finalized
-- Link to company only

ALTER TABLE invoices 
    DROP COLUMN vendor_id,
    ADD COLUMN invoice_number TEXT NOT NULL,  -- Invoice number from company
    ADD COLUMN status TEXT CHECK (status IN ('draft', 'finalized')) DEFAULT 'draft',
    DROP CONSTRAINT unique_invoice_per_company,
    ADD CONSTRAINT unique_invoice_per_company UNIQUE (company_id, invoice_number);
```

#### 5. Updated `products` Table
```sql
-- Keep existing structure
-- Product is linked to ONE company only
-- Product can be in MULTIPLE invoices
-- Latest values shown in search
```

#### 6. Updated `invoice_items` Table
```sql
-- Link to product_receipt_items instead of direct product
-- Store snapshot of rates at time of invoice creation
-- Multiple receipt items can link to same invoice

ALTER TABLE invoice_items
    ADD COLUMN receipt_item_id UUID REFERENCES product_receipt_items(id),
    ADD COLUMN lr_number TEXT,  -- Track which LR this came from
    -- Keep existing: product_id, rates, quantities (snapshot values)
```

---

## 🔍 Search System Requirements

### Product Search Functionality

**When searching for a product:**

1. **Search by Product Name**
   - Search across all products
   - Show **latest values only** (from products table)
   - **Suggest matching products** as user types (autocomplete / suggestions)

2. **Display Information:**
   - Product Name
   - Company Name
   - **Current Base Rate** (latest)
   - **Current GST Percentage** (latest)
   - **Current After GST Rate** (latest)
   - **Last Updated By** (who changed it last)
   - **Last Updated At** (date and time)

3. **If Product Exists:**
   - Show **recently updated values** from products table
   - When verifying or searching, if name is similar, system should **suggest matching existing products** instead of blindly creating new ones
   - Show price history link (optional)

4. **Historical Data:**
   - Rate changes **do NOT affect** previous invoices
   - Each invoice stores **snapshot** of rates at that time
   - Price history table tracks all changes

---

## 🔐 Edit Permissions & Rules

### Worker Permissions

**Can Edit:**
- ✅ Product receipts with status `received_from_transport`
- ✅ LR Number, Transport, Company, Date, Products, Quantities

**Cannot Edit:**
- ❌ Once owner verifies (status changes to `draft` or `finalized`)
- ❌ Invoice numbers, prices, GST details

### Owner Permissions

**Can Edit:**
- ✅ **Everything** - All receipt details
- ✅ Worker-entered details (LR, Transport, Company, Date, Products)
- ✅ Owner-added details (Invoice Number, Prices, GST)
- ✅ At any stage (received, draft, finalized)
- ✅ Can change product details even after finalization
- ✅ Can change **quantities** during verification if there is a discrepancy

**Special Powers:**
- ✅ Can **assign Invoice Number** - Products automatically move to invoice
- ✅ Can **create new invoice** by entering new invoice number
- ✅ Can **merge receipts** into same invoice (same invoice number + company)

---

## 📝 Invoice Management Requirements

### Invoice Creation Flow

1. **Owner verifies product receipt**
2. **Owner enters Invoice Number** (from company) — can be different per product in the same receipt (splitting)
3. **System checks (per product / per group of products):**
   - Does invoice exist? (company_id + invoice_number)
   - If YES → Products move to existing invoice
   - If NO → Create new invoice, assign those products

**Splitting & Assigning:**
- Owner can **split one receipt into multiple invoices** by assigning different invoice numbers to different products
- Owner can **assign products from different receipts** to the **same or different invoices** as needed

### Multiple LR Numbers → Same Invoice

**Scenario:**
- LR-001: Products A, B from Rishta
- LR-002: Products C, D from Rishta
- Both have Invoice Number: INV-2024-001

**Result:**
- Both LR receipts link to same invoice
- Invoice shows all products from both LR numbers
- Can track which products came from which LR number

### Invoice Display

**Invoice View Should Show:**
- Invoice Number
- Company Name
- Invoice Date
- Status (Draft/Finalized)
- **All Products** (from all linked receipts)
- **LR Numbers** (which LR each product came from)
- Base Rate, GST %, After GST Rate (snapshot values)
- Quantities
- Totals

---

## 🎯 Key Business Rules

### Rule 1: Product-Company Relationship
- ✅ **One product belongs to ONE company only**
- ✅ **One product can be in MULTIPLE invoices**
- ✅ Product uniqueness: `(company_id, name, variant)` must be unique

### Rule 2: Rate Changes Don't Affect History
- ✅ When product rate changes, **previous invoices remain unchanged**
- ✅ Each invoice stores **snapshot** of rates at invoice creation time
- ✅ Product search shows **latest rates only**
- ✅ Price history table tracks all rate changes

### Rule 3: Invoice Assignment
- ✅ Products are **dynamically assigned** to invoices when owner enters invoice number
- ✅ **If invoice doesn't exist → System automatically creates it**
- ✅ Multiple receipts can share same invoice number
- ✅ Same invoice number + same company = same invoice
- ✅ Owner can **change invoice number** after assignment (moves receipt to different invoice)
- ✅ **No format validation** on invoice numbers

### Rule 4: Search Results
- ✅ Search shows **latest product values only**
- ✅ Shows who changed it last and when
- ✅ Historical invoices show rates at that time (not current rates)

### Rule 5: Receipt & Invoice Deletion
- ✅ If a **receipt is deleted**, all **products linked from that receipt** are removed from their assigned invoices
- ✅ If an invoice becomes **empty** (no products) after such deletions, that invoice is also deleted
- ✅ Deletions should show clear warning dialogs to the owner

### Rule 5: Edit Restrictions
- ✅ Worker can edit only when status is `received_from_transport`
- ✅ Once owner verifies, only owner can edit
- ✅ Owner can edit at any stage

---

## 📱 User Interface Requirements

### Worker Interface

#### 1. Product Receipt Entry Page
- Form to enter:
  - LR Number (text input - consignment number from transport, must be unique)
  - Transport Name (dropdown - only shows transports added by owner)
  - Company (dropdown - one company per receipt)
  - Date of Receiving (date picker)
  - Products List:
    - Product Name (text input with autocomplete)
    - Quantity (number input)
    - Add/Remove product rows
- Save button
- Edit/Delete buttons (for existing receipts with status `received_from_transport`)

#### 2. View Receipts Page
- List of receipts entered by worker
- Filter by: Date, Company, Transport, LR Number
- Status badges: `received_from_transport`
- Actions: Edit, Delete (only if status is `received_from_transport`)

---

### Owner Interface

#### 1. Transport Management Page (NEW - Prerequisite)
- **Add Transport:**
  - Transport Name (text input, must be unique)
  - Save button
- **List Transports:**
  - Table showing all transports
  - Transport Name
  - Created By
  - Created At
  - Actions: Edit, Delete
- **Edit Transport:**
  - Update transport name
  - Save changes
- **Delete Transport:**
  - Confirmation dialog
  - Check if transport is used in any receipts (prevent deletion if used)

#### 2. Product Verification Page
- List of receipts with status `received_from_transport`
- Click to verify → Opens verification form
- Verification form shows:
  - LR Number (read-only or editable)
  - Transport (editable)
  - Company (editable)
  - Date (editable)
  - Products list:
    - Product Name (editable)
    - Quantity (editable)
    - **Invoice Number** (NEW - text input)
    - **Base Price** (NEW - number input)
    - **GST %** (NEW - number input)
    - **After GST Rate** (NEW - auto-calculated, editable)
  - Save as Draft button
  - Finalize button

#### 3. Invoice Management Page
- List of all invoices
- Filter by: Company, Invoice Number, Date, Status
- **Grouped View:** View receipts grouped by invoice number
- View invoice details:
  - Invoice Number (editable - owner can change)
  - Company
  - Date
  - Status
  - **All Products** (from all linked receipts)
  - **LR Numbers** (which LR each product came from)
  - Rates, Quantities, Totals
- Edit invoice (owner only):
  - Change invoice number (moves receipts to different invoice)
  - Update other details
- Delete invoice (owner only):
  - Warning dialog if invoice has linked receipts
  - Allow deletion with confirmation
  - Show count of linked receipts in warning

#### 4. Product Search Page
- Search bar (product name)
- Filter by company (optional)
- Results show:
  - Product Name
  - Company
  - Current Base Rate
  - Current GST %
  - Current After GST Rate
  - Last Updated By
  - Last Updated At
- Click product → View price history

---

## 🔄 Status Flow Diagram

```
┌─────────────────────────┐
│ Product Received        │
│ (Transport Delivery)    │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│ Worker Enters Details   │
│ Status:                 │
│ received_from_transport │
└───────────┬─────────────┘
            │
            │ Worker can edit
            │
            ▼
┌─────────────────────────┐
│ Owner Verifies          │
│ Adds Invoice & Prices   │
│ Status: draft           │
└───────────┬─────────────┘
            │
            │ Owner can edit
            │
            ▼
┌─────────────────────────┐
│ Owner Finalizes         │
│ Status: finalized       │
└─────────────────────────┘
            │
            │ Owner can still edit
            │
```

---

## 📋 Data Entry Examples

### Example 1: Single LR Receipt

**Worker Entry:**
- LR Number: LR-2024-001
- Transport: ABS Transport
- Company: Rishta
- Date: 2024-01-15
- Products:
  - Product A: 100 bags
  - Product B: 50 bags

**Owner Verification:**
- Invoice Number: INV-2024-001
- Product A:
  - Base Price: ₹100
  - GST %: 18
  - After GST Rate: ₹118
- Product B:
  - Base Price: ₹150
  - GST %: 12
  - After GST Rate: ₹168
- Status: Finalized

**Result:**
- Receipt linked to Invoice INV-2024-001
- Products stored with rates
- Invoice shows both products

---

### Example 2: Multiple LR → Same Invoice

**Receipt 1 (Worker Entry):**
- LR Number: LR-2024-001
- Transport: ABS Transport
- Company: Rishta
- Products: Product A (100 bags)

**Receipt 2 (Worker Entry):**
- LR Number: LR-2024-002
- Transport: XYZ Transport
- Company: Rishta
- Products: Product B (50 bags)

**Owner Verification:**
- Both receipts assigned Invoice Number: INV-2024-001
- Products verified with prices

**Result:**
- Both receipts link to same invoice (INV-2024-001)
- Invoice shows:
  - Product A (from LR-2024-001)
  - Product B (from LR-2024-002)
- Can track which LR each product came from

**Splitting Example:**
- Same receipt can have:
  - Product A → Invoice INV-2024-001
  - Product B → Invoice INV-2024-002
- System links each product line to its respective invoice

---

### Example 3: Product Rate Change

**Initial:**
- Product: Plastic Raw Material
- Base Rate: ₹100
- GST %: 18
- After GST Rate: ₹118
- Used in Invoice INV-2024-001

**Rate Change (Owner):**
- Base Rate: ₹120 (changed)
- GST %: 18
- After GST Rate: ₹141.60 (auto-calculated)

**Result:**
- Invoice INV-2024-001 still shows ₹118 (snapshot)
- Product search shows ₹141.60 (latest)
- Price history shows change from ₹118 to ₹141.60

---

## 🗄️ Database Relationships

```
companies (1) ──< (many) product_receipts
companies (1) ──< (many) products
companies (1) ──< (many) invoices

transports (1) ──< (many) product_receipts

product_receipts (1) ──< (many) product_receipt_items
product_receipts (many) ──> (1) invoices

products (1) ──< (many) product_receipt_items
products (1) ──< (many) invoice_items (snapshot)

invoices (1) ──< (many) invoice_items
invoice_items (many) ──> (1) product_receipt_items
```

---

## ✅ Implementation Checklist

> **📋 For detailed phase breakdown with sub-phases and tracking, see [IMPLEMENTATION_PHASES.md](./IMPLEMENTATION_PHASES.md)**

### Phase 1: Database Schema Updates
- [ ] Create `transports` table (with created_by for owner tracking)
- [ ] Create `product_receipts` table
- [ ] Create `product_receipt_items` table
- [ ] Update `invoices` table (remove vendor_id, add invoice_number)
- [ ] Update `invoice_items` table (add receipt_item_id, lr_number)
- [ ] Create indexes for performance
- [ ] Update RLS policies

### Phase 0: Transport Management (Prerequisite)
- [ ] Transport Management page (Owner only)
- [ ] Add Transport form
- [ ] List all transports
- [ ] Edit Transport functionality
- [ ] Delete Transport (with validation - check if used)
- [ ] Transport dropdown in receipt entry (worker interface)
- [ ] Transport service functions (CRUD operations)

### Phase 2: Worker Interface
- [ ] Product Receipt Entry Form
- [ ] View Receipts List
- [ ] Edit Receipt (only if status is `received_from_transport`)
- [ ] Delete Receipt (only if status is `received_from_transport`)

### Phase 3: Owner Interface
- [ ] Product Verification Page
- [ ] Verification Form with Invoice Number
- [ ] Invoice Assignment Logic
- [ ] Save as Draft / Finalize
- [ ] Edit Verified Receipts

### Phase 4: Invoice Management
- [ ] Invoice List View
- [ ] Invoice Detail View (with LR Numbers)
- [ ] Multiple LR → Same Invoice Display
- [ ] Grouped View (receipts grouped by invoice number)
- [ ] Edit Invoice (including change invoice number)
- [ ] Delete Invoice (with warning if has linked receipts)
- [ ] Auto-create invoice if doesn't exist
- [ ] Move receipts between invoices (change invoice number)

### Phase 5: Product Search
- [ ] Search Interface
- [ ] Show Latest Values Only
- [ ] Display Last Updated By/At
- [ ] Price History View

### Phase 6: Testing
- [ ] Test Worker Entry Flow
- [ ] Test Owner Verification Flow
- [ ] Test Invoice Assignment
- [ ] Test Multiple LR → Same Invoice
- [ ] Test Rate Changes (don't affect history)
- [ ] Test Edit Permissions

---

## 📝 Notes & Clarifications

1. **Transport vs Vendor:**
   - Transport = Delivery service (e.g., ABS Transport)
   - Company = Product sender (e.g., Rishta)
   - No vendor concept in new system

2. **Invoice Number Source:**
   - Invoice Number comes from the **company** (who sent products)
   - Not generated by the system
   - Used for historical tracking
   - **No format validation** (each company has own format)
   - When owner enters invoice number during verification:
     - Products automatically link to that invoice
     - **If invoice doesn't exist → System automatically creates it**
   - Owner can **change invoice number** after assignment (moves receipts between invoices)

3. **Product Master:**
   - Products are created/updated when owner verifies receipts
   - If product exists → Update latest values
   - If product doesn't exist → Create new product
   - Product search shows latest values from product master

4. **Historical Tracking:**
   - Each invoice stores **snapshot** of product rates
   - Rate changes update product master but not historical invoices
   - Price history table tracks all rate changes

5. **LR Number Uniqueness:**
   - LR Number = Consignment number from transport
   - LR Number must be unique across all receipts
   - One LR Number = One receipt entry (one company, multiple products possible)
   - Multiple receipts (different LR Numbers) can share same invoice number
   - Company sends products in multiple parts with different LR Numbers

---

## 🚀 Migration Strategy

### Step 1: Backup Current Data
- Export all current data
- Document current schema

### Step 2: Create New Tables
- Create transports, product_receipts, product_receipt_items
- Update invoices, invoice_items tables

### Step 3: Migrate Existing Data (if any)
- Convert existing invoices to new structure
- Create transport entries
- Create receipt entries from existing data

### Step 4: Update Application Code
- Update services
- Update components
- Update UI flows

### Step 5: Test Thoroughly
- Test all workflows
- Verify data integrity
- Test permissions

---

**End of Requirements Document**

---

## ✅ All Clarifications Confirmed

### Transport Management
- ✅ Owner adds transports in Transport Management page
- ✅ Worker selects transport from dropdown (predefined list)
- ✅ Transport must be added by owner before worker can use it

### Receipt Structure
- ✅ One receipt = One company (no multiple companies per receipt)
- ✅ Company sends products in multiple parts with different LR Numbers
- ✅ Multiple LR Numbers can belong to same invoice number
- ✅ Multiple LR Numbers can belong to different invoice numbers
- ✅ One receipt can have multiple products

### Owner Permissions
- ✅ Owner has full CRUD on all features
- ✅ Owner can delete finalized receipts
- ✅ Owner can unfinalize invoices
- ✅ Owner can change invoice number after assignment (moves receipts between invoices)

### LR Number
- ✅ LR Number = Consignment number from transport
- ✅ Manual entry by worker (not auto-generated)
- ✅ Must be unique

### Invoice Management
- ✅ **Auto-create invoice:** If invoice number doesn't exist for that company, system automatically creates it
- ✅ **Change invoice number:** Owner can change invoice number after assignment
- ✅ **No format validation:** No validation for invoice number format (each company has own format)
- ✅ **Grouped view:** Owner can view all receipts grouped by invoice number
- ✅ **Delete with warning:** Allow deletion of invoice with linked receipts (with warning, not prevent)

### Product Linking
- ✅ When owner verifies and adds invoice number, all products in that receipt automatically link to that invoice

---

**Clarifications Received:**

1. **Transport Management:**
   - ✅ Owner adds transports in **Transport Management** page
   - ✅ Worker selects transport from **dropdown** (predefined list)
   - ✅ Transport must be added by owner before worker can use it

2. **Receipt Structure:**
   - ✅ **One receipt = One company** (no multiple companies per receipt)
   - ✅ Company sends products in **multiple parts** with different LR Numbers
   - ✅ Multiple LR Numbers can belong to **same invoice number**
   - ✅ Multiple LR Numbers can belong to **different invoice numbers**

3. **Owner Permissions:**
   - ✅ Owner has **full CRUD** on all features
   - ✅ Owner can delete finalized receipts
   - ✅ Owner can unfinalize invoices

4. **LR Number:**
   - ✅ LR Number = **Consignment number** from transport
   - ✅ **Manual entry** by worker (not auto-generated)
   - ✅ Must be unique

**Clarifications Confirmed:**

1. ✅ **Transport Management:** Owner adds transports in Transport Management page, worker selects from dropdown
2. ✅ **Receipt Structure:** One receipt = One company, but company sends multiple LR Numbers (different parts), multiple LR Numbers can share same invoice number
3. ✅ **Owner Permissions:** Owner has full CRUD on all features (can delete finalized receipts, can unfinalize)
4. ✅ **LR Number:** Consignment number from transport, manual entry by worker, must be unique

**Final Clarifications Confirmed:**

1. ✅ **Invoice Auto-Creation:** If invoice number doesn't exist for that company, system automatically creates it and stores in database
2. ✅ **Change Invoice Number:** Owner can change invoice number after assignment (can move receipts between invoices)
3. ✅ **No Invoice Format Validation:** No validation for invoice number format (each company has their own format)
4. ✅ **View Receipts Grouped:** Owner can view all receipts grouped by invoice number
5. ✅ **Delete Invoice with Linked Receipts:** Allow deletion with warning (not prevent)
6. ✅ **Multiple Products per Receipt:** One receipt can have multiple products
7. ✅ **Auto-Link Products:** When owner verifies and adds invoice number, all products in that receipt automatically link to that invoice

