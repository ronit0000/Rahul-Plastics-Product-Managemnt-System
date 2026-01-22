# Phase 0: Transport Management - Testing Guide

**Date:** January 11, 2026  
**Status:** Ready for Testing

---

## 📋 Pre-Testing Checklist

### 1. Database Setup
- [ ] Open Supabase Dashboard
- [ ] Go to SQL Editor
- [ ] Copy contents of `supabase/09_create_transports_table.sql`
- [ ] Run the SQL script
- [ ] Verify success message: "✅ TRANSPORTS TABLE CREATED SUCCESSFULLY!"
- [ ] Check Table Editor → Verify `transports` table exists
- [ ] Verify columns: id, name, created_by, created_at, updated_at
- [ ] Verify indexes exist
- [ ] Verify RLS is enabled

### 2. Application Setup
- [ ] Ensure `.env.local` has correct Supabase credentials
- [ ] Run `npm install` (if needed)
- [ ] Start dev server: `npm run dev`
- [ ] Verify no console errors on startup

---

## 🧪 Test Cases

### Test 1: Database Verification

**Objective:** Verify transports table is created correctly

**Steps:**
1. Go to Supabase Dashboard → Table Editor
2. Select `transports` table
3. Verify table structure:
   - ✅ id (UUID, Primary Key)
   - ✅ name (TEXT, UNIQUE, NOT NULL)
   - ✅ created_by (UUID, FK to users)
   - ✅ created_at (TIMESTAMPTZ)
   - ✅ updated_at (TIMESTAMPTZ)
4. Check indexes:
   - ✅ idx_transports_name
   - ✅ idx_transports_created_by
5. Check RLS policies:
   - ✅ "Owner and Admin can view all transports"
   - ✅ "Owner and Admin can insert transports"
   - ✅ "Owner and Admin can update transports"
   - ✅ "Owner and Admin can delete transports"
   - ✅ "Workers can view all transports"

**Expected Result:** All checks pass ✅

---

### Test 2: Access Control (Owner/Admin)

**Objective:** Verify Owner/Admin can access Transport Management

**Steps:**
1. Login as Root user (or Admin)
2. Navigate to Dashboard
3. Look for "Transport Management" card with Truck icon
4. Click on "Transport Management" card
5. Verify URL: `/transports`
6. Verify page loads without errors

**Expected Result:** 
- ✅ Transport Management card visible on Dashboard
- ✅ Can navigate to `/transports`
- ✅ Page loads successfully
- ✅ "Add Transport" button visible

---

### Test 3: Access Control (Worker)

**Objective:** Verify Worker cannot access Transport Management

**Steps:**
1. Login as Worker user
2. Navigate to Dashboard
3. Verify "Transport Management" card is NOT visible
4. Try to access `/transports` directly via URL
5. Verify access is denied or redirected

**Expected Result:**
- ✅ Transport Management card NOT visible to Worker
- ✅ Direct URL access denied/redirected

---

### Test 4: View Transports List

**Objective:** Verify transports list displays correctly

**Steps:**
1. Login as Owner/Admin
2. Navigate to Transport Management
3. Verify page shows:
   - ✅ Header: "Transport Management"
   - ✅ Subtitle: "Manage transport services for product deliveries"
   - ✅ "Add Transport" button
   - ✅ Search input field
   - ✅ Table with columns: Name, Created By, Created At, Actions
   - ✅ Empty state message (if no transports)

**Expected Result:** 
- ✅ All UI elements visible
- ✅ Table structure correct
- ✅ Empty state shows appropriate message

---

### Test 5: Create Transport (Happy Path)

**Objective:** Verify creating a new transport works

**Steps:**
1. Click "Add Transport" button
2. Verify modal opens with title "Add New Transport"
3. Enter transport name: "ABS Transport"
4. Click "Create" button
5. Verify:
   - ✅ Modal closes
   - ✅ Success message appears: "Transport created successfully!"
   - ✅ New transport appears in table
   - ✅ Transport name: "ABS Transport"
   - ✅ Created By shows your email
   - ✅ Created At shows current date

**Expected Result:** Transport created successfully ✅

---

### Test 6: Create Transport - Validation

**Objective:** Verify form validation works

**Test 6a: Empty Name**
- Steps:
  1. Click "Add Transport"
  2. Leave name field empty
  3. Click "Create"
- Expected: ❌ Error message: "Transport name is required"

**Test 6b: Short Name**
- Steps:
  1. Click "Add Transport"
  2. Enter "A" (1 character)
  3. Click "Create"
- Expected: ❌ Error message: "Transport name must be at least 2 characters"

**Test 6c: Duplicate Name**
- Steps:
  1. Create transport: "ABS Transport"
  2. Try to create another: "ABS Transport"
  3. Click "Create"
- Expected: ❌ Error message: "Transport with this name already exists"

**Expected Result:** All validations work correctly ✅

---

### Test 7: Edit Transport

**Objective:** Verify editing transport works

**Steps:**
1. Create a transport: "XYZ Transport"
2. Click Edit icon (blue pencil) on the transport row
3. Verify modal opens with title "Edit Transport"
4. Verify name field is pre-filled: "XYZ Transport"
5. Change name to "XYZ Logistics"
6. Click "Update" button
7. Verify:
   - ✅ Modal closes
   - ✅ Success message: "Transport updated successfully!"
   - ✅ Table shows updated name: "XYZ Logistics"
   - ✅ Updated At timestamp changes

**Expected Result:** Transport updated successfully ✅

---

### Test 8: Edit Transport - Duplicate Name

**Objective:** Verify cannot edit to duplicate name

**Steps:**
1. Create two transports: "Transport A" and "Transport B"
2. Edit "Transport B"
3. Change name to "Transport A"
4. Click "Update"
5. Verify error: "Transport with this name already exists"

**Expected Result:** Validation prevents duplicate ✅

---

### Test 9: Delete Transport

**Objective:** Verify deleting transport works

**Steps:**
1. Create a transport: "Test Transport"
2. Click Delete icon (red trash) on the transport row
3. Verify confirmation dialog appears
4. Click "OK" to confirm
5. Verify:
   - ✅ Success message: "Transport deleted successfully!"
   - ✅ Transport removed from table
   - ✅ Table updates immediately

**Expected Result:** Transport deleted successfully ✅

---

### Test 10: Delete Transport - Cancellation

**Objective:** Verify canceling delete works

**Steps:**
1. Create a transport: "Test Transport"
2. Click Delete icon
3. Click "Cancel" in confirmation dialog
4. Verify:
   - ✅ Dialog closes
   - ✅ Transport still in table
   - ✅ No changes made

**Expected Result:** Delete cancelled correctly ✅

---

### Test 11: Search Functionality

**Objective:** Verify search filters transports

**Steps:**
1. Create multiple transports:
   - "ABS Transport"
   - "XYZ Transport"
   - "ABC Logistics"
2. In search box, type "ABS"
3. Verify:
   - ✅ Only "ABS Transport" shows
   - ✅ Results count updates
4. Clear search
5. Verify:
   - ✅ All transports show again
   - ✅ "Clear filters" button appears when searching

**Expected Result:** Search works correctly ✅

---

### Test 12: Search - Case Insensitive

**Objective:** Verify search is case-insensitive

**Steps:**
1. Create transport: "ABS Transport"
2. Search for "abs"
3. Verify: ✅ "ABS Transport" appears
4. Search for "ABS"
5. Verify: ✅ "ABS Transport" appears
6. Search for "Abs"
7. Verify: ✅ "ABS Transport" appears

**Expected Result:** Case-insensitive search works ✅

---

### Test 13: Empty State

**Objective:** Verify empty state message

**Steps:**
1. Ensure no transports exist (delete all if needed)
2. Navigate to Transport Management
3. Verify:
   - ✅ Table shows: "No transports found. Click 'Add Transport' to create one."
   - ✅ "Add Transport" button visible

**Expected Result:** Empty state displays correctly ✅

---

### Test 14: Loading States

**Objective:** Verify loading spinner appears

**Steps:**
1. Navigate to Transport Management
2. On initial load, verify:
   - ✅ Loading spinner appears briefly
   - ✅ Then table/data loads
3. Click "Add Transport" → Enter data → Click "Create"
4. Verify:
   - ✅ Button shows "Saving..." during save
   - ✅ Button disabled during save

**Expected Result:** Loading states work correctly ✅

---

### Test 15: Error Handling

**Objective:** Verify error messages display

**Test 15a: Network Error**
- Simulate: Disconnect internet
- Action: Try to create transport
- Expected: ❌ Error message displayed

**Test 15b: Database Error**
- Simulate: Invalid data (if possible)
- Expected: ❌ Error message displayed

**Expected Result:** Errors handled gracefully ✅

---

### Test 16: RLS Policy Testing

**Objective:** Verify Row Level Security works

**Test 16a: Owner Can CRUD**
- Login as Owner
- Verify: ✅ Can view, create, edit, delete transports

**Test 16b: Admin Can CRUD**
- Login as Admin
- Verify: ✅ Can view, create, edit, delete transports

**Test 16c: Worker Can Only Read**
- Login as Worker
- Verify: 
  - ✅ Can view transports (if accessed via API/service)
  - ❌ Cannot create/edit/delete (should get permission error)

**Expected Result:** RLS policies enforced correctly ✅

---

### Test 17: Data Persistence

**Objective:** Verify data persists after refresh

**Steps:**
1. Create a transport: "Persist Test"
2. Refresh the page (F5)
3. Verify:
   - ✅ Transport still exists
   - ✅ Data loads correctly
   - ✅ Created By and Created At preserved

**Expected Result:** Data persists correctly ✅

---

### Test 18: Multiple Transports

**Objective:** Verify handling multiple transports

**Steps:**
1. Create 5+ transports with different names
2. Verify:
   - ✅ All appear in table
   - ✅ Sorted alphabetically by name
   - ✅ Search works across all
   - ✅ Pagination (if implemented) works

**Expected Result:** Multiple transports handled correctly ✅

---

### Test 19: Special Characters

**Objective:** Verify special characters handled

**Steps:**
1. Create transport: "ABC & Co. Transport"
2. Create transport: "XYZ-123 Transport"
3. Create transport: "Test's Transport"
4. Verify:
   - ✅ All created successfully
   - ✅ Display correctly in table
   - ✅ Search works with special characters

**Expected Result:** Special characters handled correctly ✅

---

### Test 20: Long Names

**Objective:** Verify long transport names handled

**Steps:**
1. Create transport with very long name (100+ characters)
2. Verify:
   - ✅ Created successfully
   - ✅ Displays correctly (may truncate in UI)
   - ✅ No UI breaking

**Expected Result:** Long names handled gracefully ✅

---

## 🐛 Known Issues to Watch For

1. **RLS Policy Conflicts:** If policies conflict, check Supabase logs
2. **Trigger Function:** Ensure `update_updated_at_column()` function exists
3. **Foreign Key:** Ensure `users` table exists before creating transports
4. **Unique Constraint:** Database enforces uniqueness, but UI should also validate

---

## ✅ Success Criteria

Phase 0 is considered complete when:

- [x] ✅ Database table created successfully
- [ ] ✅ All CRUD operations work (Create, Read, Update, Delete)
- [ ] ✅ Search functionality works
- [ ] ✅ Validation works (required fields, duplicates, length)
- [ ] ✅ Permissions work (Owner/Admin can manage, Worker read-only)
- [ ] ✅ Error handling works
- [ ] ✅ Loading states work
- [ ] ✅ UI is responsive and user-friendly
- [ ] ✅ No console errors
- [ ] ✅ No TypeScript/linting errors

---

## 📝 Test Results Template

```
Test Date: ___________
Tester: ___________
Environment: Development / Production

Test Results:
- Test 1: Database Verification: [ ] Pass [ ] Fail
- Test 2: Access Control (Owner/Admin): [ ] Pass [ ] Fail
- Test 3: Access Control (Worker): [ ] Pass [ ] Fail
- Test 4: View Transports List: [ ] Pass [ ] Fail
- Test 5: Create Transport: [ ] Pass [ ] Fail
- Test 6: Create Transport - Validation: [ ] Pass [ ] Fail
- Test 7: Edit Transport: [ ] Pass [ ] Fail
- Test 8: Edit Transport - Duplicate: [ ] Pass [ ] Fail
- Test 9: Delete Transport: [ ] Pass [ ] Fail
- Test 10: Delete Transport - Cancel: [ ] Pass [ ] Fail
- Test 11: Search Functionality: [ ] Pass [ ] Fail
- Test 12: Search - Case Insensitive: [ ] Pass [ ] Fail
- Test 13: Empty State: [ ] Pass [ ] Fail
- Test 14: Loading States: [ ] Pass [ ] Fail
- Test 15: Error Handling: [ ] Pass [ ] Fail
- Test 16: RLS Policy Testing: [ ] Pass [ ] Fail
- Test 17: Data Persistence: [ ] Pass [ ] Fail
- Test 18: Multiple Transports: [ ] Pass [ ] Fail
- Test 19: Special Characters: [ ] Pass [ ] Fail
- Test 20: Long Names: [ ] Pass [ ] Fail

Issues Found:
1. 
2. 
3. 

Overall Status: [ ] Ready for Production [ ] Needs Fixes
```

---

## 🚀 Next Steps After Testing

Once all tests pass:

1. ✅ Mark Sub-Phase 0.4 as complete in `IMPLEMENTATION_PHASES.md`
2. ✅ Update progress tracking
3. ✅ Commit all changes to git
4. ✅ Proceed to Phase 1: Database Schema Updates

---

**Good luck with testing! 🎉**

