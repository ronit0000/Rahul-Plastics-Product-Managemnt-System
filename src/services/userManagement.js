import { supabase } from '../config/supabase';

const EDGE_FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/manage-users`;

/**
 * Get authorization headers for edge function calls
 */
async function getHeaders() {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session?.access_token) {
    throw new Error('No active session');
  }

  return {
    'Authorization': `Bearer ${session.access_token}`,
    'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };
}

/**
 * Get all users
 */
export async function getAllUsers() {
  const headers = await getHeaders();
  
  const response = await fetch(EDGE_FUNCTION_URL, {
    method: 'GET',
    headers,
  });

  const result = await response.json();
  
  if (!response.ok || !result.success) {
    throw new Error(result.error || 'Failed to fetch users');
  }

  return result.data;
}

/**
 * Create a new user
 * @param {Object} userData - User data
 * @param {string} userData.username - Username (will be converted to email)
 * @param {string} userData.full_name - Full name
 * @param {string} userData.password - Password
 * @param {string} userData.role - Role (owner or worker)
 * @param {string} [userData.phone] - Phone number (optional)
 */
export async function createUser(userData) {
  const headers = await getHeaders();
  
  const response = await fetch(`${EDGE_FUNCTION_URL}?action=create`, {
    method: 'POST',
    headers,
    body: JSON.stringify(userData),
  });

  const result = await response.json();
  
  if (!response.ok || !result.success) {
    throw new Error(result.error || 'Failed to create user');
  }

  return result;
}

/**
 * Update user details
 * @param {string} userId - User ID
 * @param {Object} updates - Fields to update
 * @param {string} [updates.full_name] - Full name
 * @param {string} [updates.phone] - Phone number
 * @param {string} [updates.username] - New username
 * @param {string} [updates.password] - New password
 */
export async function updateUser(userId, updates) {
  const headers = await getHeaders();
  
  const response = await fetch(EDGE_FUNCTION_URL, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ user_id: userId, ...updates }),
  });

  const result = await response.json();
  
  if (!response.ok || !result.success) {
    throw new Error(result.error || 'Failed to update user');
  }

  return result;
}

/**
 * Toggle user active/inactive status
 * @param {string} userId - User ID
 */
export async function toggleUserStatus(userId) {
  const headers = await getHeaders();
  
  const response = await fetch(`${EDGE_FUNCTION_URL}?action=toggle-status`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ user_id: userId }),
  });

  const result = await response.json();
  
  if (!response.ok || !result.success) {
    throw new Error(result.error || 'Failed to toggle user status');
  }

  return result.data;
}

/**
 * Delete user (must be inactive for 24 hours)
 * @param {string} userId - User ID
 */
export async function deleteUser(userId) {
  const headers = await getHeaders();
  
  const response = await fetch(EDGE_FUNCTION_URL, {
    method: 'DELETE',
    headers,
    body: JSON.stringify({ user_id: userId }),
  });

  const result = await response.json();
  
  if (!response.ok || !result.success) {
    throw new Error(result.error || 'Failed to delete user');
  }

  return result;
}

/**
 * Check if a user can be deleted (24hr rule)
 * @param {Object} user - User object with deactivated_at timestamp
 * @returns {boolean} - True if user can be deleted
 */
export function canDeleteUser(user) {
  if (!user || user.is_active || !user.deactivated_at) {
    return false;
  }

  const deactivatedTime = new Date(user.deactivated_at).getTime();
  const now = Date.now();
  const hoursSinceDeactivation = (now - deactivatedTime) / (1000 * 60 * 60);

  return hoursSinceDeactivation >= 24;
}

/**
 * Get hours remaining until a user can be deleted
 * @param {Object} user - User object with deactivated_at timestamp
 * @returns {number|null} - Hours remaining, or null if can delete now
 */
export function getHoursUntilDeletion(user) {
  if (!user || user.is_active || !user.deactivated_at) {
    return null;
  }

  const deactivatedTime = new Date(user.deactivated_at).getTime();
  const now = Date.now();
  const hoursSinceDeactivation = (now - deactivatedTime) / (1000 * 60 * 60);
  const hoursRemaining = Math.max(0, 24 - hoursSinceDeactivation);

  return hoursRemaining > 0 ? Math.ceil(hoursRemaining) : 0;
}
