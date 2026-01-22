# User Management Implementation - Important Notes

## **Current Limitation:**

Creating users programmatically requires **Supabase Service Role Key** which should NOT be exposed in the frontend for security reasons.

## **Solutions:**

### **Option 1: Manual User Creation (IMMEDIATE - RECOMMENDED)**
**Owner/Root manually creates users in Supabase Dashboard:**

1. Go to Supabase Dashboard → Authentication → Users
2. Click "Add User"
3. Enter email + password
4. User is created in `auth.users`
5. Our app will auto-create entry in `public.users` on first login

**Then in our app:**
- View list of users
- Update user details (name, phone, address, photo)
- Reset passwords (requires service role)
- Deactivate users

### **Option 2: Backend API (FUTURE - PROPER SOLUTION)**
Create a backend API (Edge Function or separate server) that:
- Uses service role key securely
- Handles user creation
- Handles password resets
- Called from frontend

### **Option 3: Use Supabase Email Invites (ALTERNATIVE)**
- Owner sends invitethrough Supabase
- Worker clicks link and sets password
- More secure but requires email access

## **What I'll Implement Now:**

For immediate use, I'll create:
1. ✅ User list view (displays all users from public.users)
2. ✅ User profile editor (name, phone, address, photo, aadhaar)
3. ⚠️ "Add User" button → Shows instructions to create in Supabase Dashboard
4. ⚠️ "Reset Password" → Shows instructions (requires manual Supabase Dashboard action)
5. ✅ Activate/Deactivate users

Later, you can:
- Add a backend Edge Function for actual user creation
- Implement password reset via Edge Function

## **For Production:**

You'll need to:
1. Create Supabase Edge Function for user management
2. Or use a separate backend API
3. Never expose service_role key to frontend

**Proceed with Option 1 (manual creation + app management)?**
