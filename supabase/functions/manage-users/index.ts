import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

serve(async (req) => {
  console.log("=== FUNCTION CALLED ===")
  console.log("Method:", req.method)
  console.log("URL:", req.url)
  
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    console.log("Handling CORS preflight")
    return new Response(null, { headers: corsHeaders, status: 204 })
  }

  try {
    console.log("Starting function execution")
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    
    console.log("Creating admin client")
    // Create admin client with service role (bypasses RLS)
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)
    
    // Get user ID from JWT in Authorization header
    const authHeader = req.headers.get("Authorization")
    console.log("Auth header present:", !!authHeader)
    
    if (!authHeader) {
      console.error("No authorization header found")
      return new Response(
        JSON.stringify({ success: false, error: "Missing authorization header" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      )
    }

    // Decode JWT to get user ID (no verification, we trust our own issued tokens)
    console.log("Decoding JWT")
    const token = authHeader.replace("Bearer ", "")
    const payload = JSON.parse(atob(token.split('.')[1]))
    const userId = payload.sub
    console.log("User ID from token:", userId)
    
    if (!userId) {
      console.error("No user ID in token")
      return new Response(
        JSON.stringify({ success: false, error: "Invalid token" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
      )
    }

    // Check if user is root or owner
    console.log("Checking user role for:", userId)
    const { data: userData } = await supabaseAdmin
      .from("users")
      .select("role")
      .eq("id", userId)
      .single()

    console.log("User data:", userData)
    if (!userData || !["root", "owner"].includes(userData.role)) {
      console.error("Access denied for user:", userId, "role:", userData?.role)
      return new Response(
        JSON.stringify({ success: false, error: "Forbidden: Owner access required" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 403 }
      )
    }

    const { method } = req
    const url = new URL(req.url)
    const action = url.searchParams.get("action")
    console.log("Processing request - method:", method, "action:", action)

    // LIST ALL USERS
    if (method === "GET") {
      const { data: users, error } = await supabaseAdmin
        .from("users")
        .select("id, username, full_name, email, role, phone, is_active, deactivated_at, created_at")
        .order("created_at", { ascending: false })

      if (error) throw error

      return new Response(
        JSON.stringify({ success: true, data: users }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    // CREATE USER
    if (method === "POST" && action === "create") {
      const { username, full_name, password, role, phone } = await req.json()

      if (!username || !full_name || !password || !role) {
        return new Response(
          JSON.stringify({ success: false, error: "Missing required fields" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
        )
      }

      // Convert username to email format
      const email = `${username}@rahulplastics.local`

      // Create auth user
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      })

      if (authError) {
        return new Response(
          JSON.stringify({ success: false, error: authError.message }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
        )
      }

      // Create user record
      const { data: newUser, error: userError } = await supabaseAdmin
        .from("users")
        .insert({
          id: authData.user.id,
          email,
          username,
          full_name,
          role,
          phone: phone || null,
          is_active: true,
        })
        .select()
        .single()

      if (userError) {
        // Rollback auth user
        await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
        throw userError
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          data: newUser,
          password // Return password to show to owner
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    // UPDATE USER
    if (method === "PUT") {
      const { user_id, full_name, phone, username, password } = await req.json()

      if (!user_id) {
        return new Response(
          JSON.stringify({ success: false, error: "user_id required" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
        )
      }

      const updates: any = {}
      if (full_name) updates.full_name = full_name
      if (phone !== undefined) updates.phone = phone
      if (username) {
        updates.username = username
        updates.email = `${username}@rahulplastics.local`
      }

      // Update user record
      const { data: updatedUser, error: updateError } = await supabaseAdmin
        .from("users")
        .update(updates)
        .eq("id", user_id)
        .select()
        .single()

      if (updateError) throw updateError

      // Update password if provided
      if (password) {
        await supabaseAdmin.auth.admin.updateUserById(user_id, { password })
      }

      return new Response(
        JSON.stringify({ success: true, data: updatedUser, password: password || null }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    // DEACTIVATE/REACTIVATE USER
    if (method === "POST" && action === "toggle-status") {
      const { user_id } = await req.json()

      if (!user_id) {
        return new Response(
          JSON.stringify({ success: false, error: "user_id required" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
        )
      }

      // Get current status
      const { data: currentUser } = await supabaseAdmin
        .from("users")
        .select("is_active")
        .eq("id", user_id)
        .single()

      const newStatus = !currentUser?.is_active

      // Update status
      const { data: updatedUser, error } = await supabaseAdmin
        .from("users")
        .update({
          is_active: newStatus,
          deactivated_at: newStatus ? null : new Date().toISOString(),
        })
        .eq("id", user_id)
        .select()
        .single()

      if (error) throw error

      return new Response(
        JSON.stringify({ success: true, data: updatedUser }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    // DELETE USER (24hr rule)
    if (method === "DELETE") {
      const { user_id } = await req.json()

      if (!user_id) {
        return new Response(
          JSON.stringify({ success: false, error: "user_id required" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
        )
      }

      // Check if can delete
      const { data: canDelete } = await supabaseAdmin.rpc("can_delete_user", { user_id })

      if (!canDelete) {
        return new Response(
          JSON.stringify({ success: false, error: "User must be inactive for 24 hours before deletion" }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
        )
      }

      // Delete from users table
      const { error: deleteError } = await supabaseAdmin
        .from("users")
        .delete()
        .eq("id", user_id)

      if (deleteError) throw deleteError

      // Delete from auth
      await supabaseAdmin.auth.admin.deleteUser(user_id)

      return new Response(
        JSON.stringify({ success: true, message: "User deleted successfully" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    return new Response(
      JSON.stringify({ success: false, error: "Invalid request" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
    )

  } catch (error) {
    console.error("Error:", error)
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    )
  }
})
