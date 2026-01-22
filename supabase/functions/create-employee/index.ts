import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3"

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Max-Age": "86400",
}

serve(async (req) => {
    // Handle preflight request
    if (req.method === "OPTIONS") {
        return new Response(null, {
            headers: corsHeaders,
            status: 204,
        })
    }

    // Only allow POST
    if (req.method !== "POST") {
        return new Response(
            JSON.stringify({ success: false, error: "Method not allowed" }),
            {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                status: 405,
            }
        )
    }

    try {
        const supabaseUrl = Deno.env.get("SUPABASE_URL") || ""
        const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || ""
        const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""

        if (!supabaseUrl || !supabaseServiceKey || !supabaseAnonKey) {
            console.error("Missing credentials")
            return new Response(
                JSON.stringify({ success: false, error: "Service not configured" }),
                { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
            )
        }

        // Create authorized client from request (automatically extracts JWT)
        const authHeader = req.headers.get('Authorization')!
        const supabaseClient = createClient(
            supabaseUrl,
            supabaseAnonKey,
            { global: { headers: { Authorization: authHeader } } }
        )

        // Get authenticated user
        const { data: { user }, error: authError } = await supabaseClient.auth.getUser()
        
        if (authError || !user) {
            console.error("Authentication failed:", authError)
            return new Response(
                JSON.stringify({ success: false, error: "Unauthorized" }),
                { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 401 }
            )
        }

        console.log("User authenticated:", user.email)

        // Step 3: Check user role - use service role client to bypass RLS
        const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)
        let userRole = null
        
        // First check user metadata (this is where roles are often stored)
        if (user.user_metadata?.role) {
            userRole = user.user_metadata.role
            console.log("Role from user metadata:", userRole)
        } else {
            // Try user_profiles table with service role (bypasses RLS)
            const { data: profileData, error: profileError } = await supabaseAdmin
                .from('user_profiles')
                .select('role')
                .eq('id', user.id)
                .single()
            
            if (profileData?.role) {
                userRole = profileData.role
                console.log("Role from user_profiles:", userRole)
            } else {
                // Fallback to users table
                const { data: userData, error: userError } = await supabaseAdmin
                    .from('users')
                    .select('role')
                    .eq('id', user.id)
                    .single()
                
                if (userData?.role) {
                    userRole = userData.role
                    console.log("Role from users table:", userRole)
                } else {
                    console.error("Role not found in metadata, user_profiles, or users table", { profileError, userError })
                }
            }
        }

        if (!userRole || !['root', 'owner', 'admin'].includes(userRole)) {
            console.error("Insufficient permissions. Role:", userRole)
            return new Response(
                JSON.stringify({ success: false, error: "Forbidden: Admin access required" }),
                { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 403 }
            )
        }

        console.log("✅ Authorization successful. User:", user.email, "Role:", userRole)

        // Step 2: Parse request body
        const { full_name, email, role, phone, password, is_active = true, employee_id } = await req.json()

        // Validate required fields
        if (!email || !full_name || !role) {
            return new Response(
                JSON.stringify({
                    success: false,
                    error: "Missing required fields: email, full_name, role",
                }),
                {
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                    status: 400,
                }
            )
        }

        // Use service role client for admin operations (already created as supabaseAdmin above)

        // If updating existing employee (employee_id provided)
        if (employee_id) {
            // Update admin_staff record
            const staffUpdate: any = {
                full_name,
                role,
                phone: phone ?? null,
                is_active: is_active ?? true,
                updated_at: new Date().toISOString(),
            }

            // Only update password if provided
            if (password) {
                staffUpdate.password = password
            }

            const { error: staffError } = await supabaseAdmin
                .from("admin_staff")
                .update(staffUpdate)
                .eq("id", employee_id)

            if (staffError) {
                console.error("Staff update error:", staffError)
                throw new Error(`Staff record update failed: ${staffError.message}`)
            }

            // If password provided, update auth user password
            if (password) {
                // Get user_id from admin_staff
                const { data: staffData } = await supabaseAdmin
                    .from("admin_staff")
                    .select("user_id")
                    .eq("id", employee_id)
                    .single()

                if (staffData?.user_id) {
                    const { error: authUpdateError } = await supabaseAdmin.auth.admin.updateUserById(
                        staffData.user_id,
                        { password: password }
                    )

                    if (authUpdateError) {
                        console.error("Auth password update error:", authUpdateError)
                        throw new Error(`Password update failed: ${authUpdateError.message}`)
                    }
                }
            }

            // Update user_profiles as well
            const { data: staffData } = await supabaseAdmin
                .from("admin_staff")
                .select("user_id")
                .eq("id", employee_id)
                .single()

            if (staffData?.user_id) {
                await supabaseAdmin.from("user_profiles").upsert({
                    id: staffData.user_id,
                    full_name,
                    role,
                    phone: phone ?? null,
                    updated_at: new Date().toISOString(),
                })
            }

            return new Response(
                JSON.stringify({
                    success: true,
                    message: `Employee updated successfully`,
                }),
                {
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                    status: 200,
                }
            )
        }

        // Creating new employee - password required
        if (!password) {
            return new Response(
                JSON.stringify({
                    success: false,
                    error: "Password is required when creating new employee",
                }),
                {
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                    status: 400,
                }
            )
        }

        // Step 1: Create auth user with provided password
        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email: email,
            password: password,
            email_confirm: true,
            user_metadata: {
                full_name: full_name,
                role: role,
                phone: phone ?? undefined,
            },
        })

        if (authError) {
            console.error("Auth creation error:", authError)
            throw new Error(`Auth user creation failed: ${authError.message}`)
        }

        const userId = authData.user.id

        // Step 2: Insert into admin_staff table with password
        const { data: staffData, error: staffError } = await supabaseAdmin
            .from("admin_staff")
            .insert({
                user_id: userId,
                email,
                full_name,
                role,
                phone: phone ?? null,
                password: password,
                is_active: is_active ?? true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            })
            .select()
            .single()

        if (staffError) {
            // Rollback auth user if staff creation fails
            await supabaseAdmin.auth.admin.deleteUser(userId)
            console.error("Staff insert error:", staffError)
            throw new Error(`Staff record creation failed: ${staffError.message}`)
        }

        // Step 3: Upsert into user_profiles to allow role-based login
        const { error: profileError } = await supabaseAdmin.from("user_profiles").upsert({
            id: userId,
            full_name,
            role,
            phone: phone ?? null,
            updated_at: new Date().toISOString(),
        })

        if (profileError) {
            console.error("Profile upsert error:", profileError)
            // We don't rollback here as the main account is created, just log it
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: `Employee created successfully`,
                employee_id: staffData.id,
                user_id: userId,
                email: email,
                password: password, // Return password to show in UI
            }),
            {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                status: 200,
            }
        )
    } catch (error) {
        console.error("Error:", error)
        const errorMessage = error instanceof Error ? error.message : String(error)
        return new Response(
            JSON.stringify({
                success: false,
                error: errorMessage || "Failed to create employee auth user",
            }),
            {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                status: 400,
            }
        )
    }
})
