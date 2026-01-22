import { useState } from 'react'
import { X } from 'lucide-react'
import { updateEmployee } from '@services/user'

const UserModal = ({ user, onClose, onSave }) => {
    const [formData, setFormData] = useState({
        full_name: user.full_name || '',
        phone: user.phone || '',
        role: user.role || 'worker',
        is_active: user.is_active ?? true,
        password: '' // Optional for updates
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
        setFormData({
            ...formData,
            [e.target.name]: value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        // Validation
        if (!formData.full_name.trim()) {
            setError('Full name is required')
            return
        }

        try {
            setLoading(true)
            setError('')

            const updates = {
                full_name: formData.full_name,
                phone: formData.phone,
                role: formData.role,
                is_active: formData.is_active
            }

            // Only send password if provided
            if (formData.password) {
                if (formData.password.length < 6) {
                    setError('Password must be at least 6 characters')
                    setLoading(false)
                    return
                }
                updates.password = formData.password
            }

            // user.id is the employee_id from admin_staff table
            const result = await updateEmployee(user.id, updates)

            if (result.success) {
                onSave()
            } else {
                setError(result.error || 'Failed to update user')
            }
        } catch (err) {
            setError(err.message || 'Failed to update user')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b bg-primary-50">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Edit Employee</h2>
                        <p className="text-sm text-gray-600 mt-1">{user.email}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6">
                    {error && (
                        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        {/* Full Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Full Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
                                onChange={handleChange}
                                className="input-field"
                                placeholder="Enter full name"
                                required
                            />
                        </div>

                        {/* Phone Number */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="input-field"
                                placeholder="+91 1234567890"
                            />
                        </div>

                        {/* Role */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Role <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="input-field"
                                required
                            >
                                <option value="worker">Worker</option>
                                <option value="admin">Admin</option>
                                <option value="inventory_manager">Inventory Manager</option>
                                <option value="shipment_agent">Shipment Agent</option>
                                <option value="stakeholder">Stakeholder</option>
                                <option value="owner">Owner</option>
                            </select>
                        </div>

                        {/* Password Reset (Optional) */}
                        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Reset Password (Optional)
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="input-field"
                                placeholder="Enter new password to reset"
                                minLength={6}
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Leave blank to keep current password.
                            </p>
                        </div>

                        {/* Active Status */}
                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                name="is_active"
                                id="is_active"
                                checked={formData.is_active}
                                onChange={handleChange}
                                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                            />
                            <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
                                Active Account
                            </label>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading}
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default UserModal
