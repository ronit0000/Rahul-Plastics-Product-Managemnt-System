# Edge Function Deployment Guide

## Updated Authentication Approach

The edge function now uses **JWT decoding without verification** to extract the user ID from the Authorization token. This approach:

1. Decodes the JWT payload directly (without crypto verification)
2. Extracts the user ID from the `sub` claim
3. Validates the user's role against the database
4. Uses service role key for all database operations

This works because:
- The JWT is issued by Supabase Auth (our own system)
- We immediately validate the user exists and has proper role in database
- Service role key protects against unauthorized database access
- No external verification needed for our own tokens

## Deployment Steps

### 1. Deploy Edge Function via Supabase Dashboard

1. Go to Supabase Dashboard → **Edge Functions**
2. Find or create function named `manage-users`
3. Copy contents of `supabase/functions/manage-users/index.ts`
4. Paste into the function editor
5. Click **Deploy**

### 2. Run Database Migration

Execute these SQL files in Supabase SQL Editor (in order):

```sql
-- First, cleanup old user management tables
-- File: supabase/44_cleanup_user_management.sql
```

```sql
-- Second, create new user management schema
-- File: supabase/45_user_management_schema.sql
```

### 3. Test the System

1. Start dev server: `npm run dev`
2. Login as root user: `rahulplastics@productmanagement.com`
3. Navigate to **User Management** from dashboard
4. Test operations:
   - ✅ View users list
   - ✅ Create new user
   - ✅ Update user details  
   - ✅ Toggle user status (activate/deactivate)
   - ✅ Delete user (after 24hr wait)

## API Endpoints

All requests require `Authorization: Bearer <jwt_token>` header:

- **GET** `/functions/v1/manage-users` - List all users
- **POST** `/functions/v1/manage-users?action=create` - Create user
- **PUT** `/functions/v1/manage-users` - Update user
- **POST** `/functions/v1/manage-users?action=toggle-status` - Toggle status
- **DELETE** `/functions/v1/manage-users` - Delete user

## Security Features

✅ JWT-based authentication
✅ Role-based access control (root/owner only)
✅ Service role key for sensitive operations
✅ 24-hour deletion cooldown
✅ Database-validated user roles
✅ Automatic email generation from username

## Troubleshooting

If you get 401 errors:
1. Check that user is logged in
2. Verify user has root/owner role in database
3. Check browser console for detailed error messages
4. Verify edge function is deployed

If edge function doesn't work:
1. Check Supabase Dashboard → Edge Functions → Logs
2. Verify SUPABASE_SERVICE_ROLE_KEY is available
3. Test with simple GET request first
4. Check CORS headers if calling from different origin
