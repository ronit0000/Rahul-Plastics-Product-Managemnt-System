import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '@config/supabase'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState(null)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchUserRole(session.user.id)
      } else {
        setLoading(false)
      }
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchUserRole(session.user.id)
      } else {
        setUserRole(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchUserRole = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('role, company_id, is_active')
        .eq('id', userId)
        .single()

      if (error) throw error
      
      // Check if user is active
      if (!data.is_active) {
        console.error('User account is inactive')
        await supabase.auth.signOut()
        setUserRole(null)
        setUser(null)
        setLoading(false)
        return
      }
      
      setUserRole(data)
    } catch (error) {
      console.error('Error fetching user role:', error)
      setUserRole(null)
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      return { success: true, data }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      setUser(null)
      setUserRole(null)
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const isRoot = () => userRole?.role === 'root'
  const isAdmin = () => ['admin', 'owner', 'root'].includes(userRole?.role)
  const isWorker = () => userRole?.role === 'worker'

  const value = {
    user,
    userRole,
    session,
    loading,
    signIn,
    signOut,
    isRoot,
    isAdmin,
    isWorker,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
