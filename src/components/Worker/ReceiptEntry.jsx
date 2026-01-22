import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Minus, Truck } from 'lucide-react';
import { getAllTransports } from '@services/transport';
import { getAllCompanies } from '@services/company';
import { createReceipt, checkLrNumberExists, getReceiptById, updateReceipt } from '@services/receipt';
import { getProductsByCompany } from '@services/product';
import { LoadingSpinner } from '@components/Common/LoadingSpinner';

const ReceiptEntry = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // State for auto-suggestions
    const [availableProducts, setAvailableProducts] = useState([]);
    const [suggestions, setSuggestions] = useState({}); // { [index]: [] }

    // Form Data
    const [formData, setFormData] = useState({
        lr_number: '',
        transport_id: '',
        company_id: '',
        // Use local date for default value to avoid timezone issues
        receipt_date: new Date().toLocaleDateString('en-CA'), // YYYY-MM-DD format
        items: [{ product_name: '', quantity: '' }]
    });

    // Dropdown Data
    const [transports, setTransports] = useState([]);
    const [companies, setCompanies] = useState([]);

    // Refs for clicking outside suggestions
    const suggestionsRefs = useRef({});

    // Load initial data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [transportsData, companiesData] = await Promise.all([
                    getAllTransports(),
                    getAllCompanies()
                ]);

                if (transportsData.success) setTransports(transportsData.data || []);
                if (companiesData.success) setCompanies(companiesData.data || []);

                // If edit mode, fetch receipt
                if (isEditMode) {
                    const receiptData = await getReceiptById(id);
                    if (receiptData) {
                        // Check status
                        if (receiptData.status !== 'received_from_transport') {
                            throw new Error('Cannot edit this receipt because it is already processed/verified.');
                        }

                        setFormData({
                            lr_number: receiptData.lr_number,
                            transport_id: receiptData.transport_id,
                            company_id: receiptData.company_id,
                            receipt_date: receiptData.receipt_date,
                            items: receiptData.items && receiptData.items.length > 0
                                ? receiptData.items.map(i => ({ product_name: i.product_name, quantity: i.quantity }))
                                : [{ product_name: '', quantity: '' }]
                        });

                        // Fetch products for the initial company
                        if (receiptData.company_id) {
                            fetchCompanyProducts(receiptData.company_id);
                        }
                    }
                }

            } catch (err) {
                setError(err.message || 'Failed to load data.');
                if (err.message && err.message.includes('Cannot edit')) {
                    setTimeout(() => navigate('/receipts'), 3000);
                }
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id, isEditMode, navigate]);

    // Fetch products when company changes
    const fetchCompanyProducts = async (companyId) => {
        if (!companyId) {
            setAvailableProducts([]);
            return;
        }
        try {
            const result = await getProductsByCompany(companyId);
            if (result.success) {
                console.log('Available Products:', result.data);
                setAvailableProducts(result.data || []);
            } else {
                setAvailableProducts([]);
            }
        } catch (err) {
            console.error('Failed to load products for company', err);
            setAvailableProducts([]);
        }
    };

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        if (name === 'company_id') {
            fetchCompanyProducts(value);
            // Clear items when company changes to avoid mismatches? 
            // Maybe just warn, but for now lets keep items. The user might want to re-select.
        }
    };

    // Handle Item Changes & Auto-suggest
    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index] = { ...newItems[index], [field]: value };
        setFormData(prev => ({ ...prev, items: newItems }));

        if (field === 'product_name') {
            if (value.trim().length > 0 && availableProducts.length > 0) {
                const searchLower = value.toLowerCase();
                const matches = availableProducts.filter(p => {
                    const nameMatch = p.name.toLowerCase().includes(searchLower);
                    const variantMatch = p.variant && p.variant.toLowerCase().includes(searchLower);
                    return nameMatch || variantMatch;
                });

                // Deduplicate based on unique display name
                const uniqueMatches = [];
                const seenNames = new Set();

                matches.forEach(p => {
                    const displayName = p.variant ? `${p.name} - ${p.variant}` : p.name;
                    if (!seenNames.has(displayName)) {
                        seenNames.add(displayName);
                        uniqueMatches.push(p);
                    }
                });

                setSuggestions(prev => ({ ...prev, [index]: uniqueMatches.slice(0, 5) }));
            } else {
                setSuggestions(prev => ({ ...prev, [index]: [] }));
            }
        }
    };

    const selectSuggestion = (index, product) => {
        const newItems = [...formData.items];
        // Ensure we format it clearly
        const fullName = product.variant ? `${product.name} - ${product.variant}` : product.name;
        newItems[index] = {
            ...newItems[index],
            product_name: fullName
        };
        setFormData(prev => ({ ...prev, items: newItems }));
        setSuggestions(prev => ({ ...prev, [index]: [] }));
    };

    // Add/Remove Item Rows
    const addItemRow = () => {
        setFormData(prev => ({
            ...prev,
            items: [...prev.items, { product_name: '', quantity: '' }]
        }));
    };

    const removeItemRow = (index) => {
        if (formData.items.length === 1) return;
        const newItems = formData.items.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, items: newItems }));
        setSuggestions(prev => {
            const newSug = { ...prev };
            delete newSug[index];
            return newSug;
        });
    };

    // Handle Click Outside Suggestions
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Simple check: if click is not on any suggestion list, clear them
            // This is a bit aggressive but works for simple cases.
            // Better implementation involves checking refs.
            const isClickInside = Object.values(suggestionsRefs.current).some(ref => ref && ref.contains(event.target));
            if (!isClickInside) {
                // We don't want to clear immediately on click because the click might be *on* the suggestion item.
                // The suggestion item click handler handles selection and clearing.
                // This is mainly for clicking away.
                // Actually relying on blur or timeout is often easier.
                // Let's use a simple delay to allow click to register.
                setTimeout(() => setSuggestions({}), 200);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);


    // Handle LR Number Validation
    const handleLrBlur = async () => {
        if (isEditMode) return;
        const val = formData.lr_number.trim();
        if (!val) return;

        try {
            console.log('Checking LR exists for:', val);
            const result = await checkLrNumberExists(val);
            console.log('LR Check Full Result:', result);

            // Handle asyncHandler wrapping: result is {success: true, data: boolean}
            const exists = result?.data !== undefined ? result.data : result;
            console.log('LR Exists Final:', exists);

            if (exists) {
                setError(`LR Number "${val}" already exists!`);
            } else {
                setError('');
            }
        } catch (err) {
            console.error('Validation error:', err);
        }
    };

    // Validation
    const validateForm = () => {
        if (!formData.lr_number) return 'LR Number is required';
        if (!formData.transport_id) return 'Transport is required';
        if (!formData.company_id) return 'Company is required';
        if (!formData.receipt_date) return 'Receipt Date is required';

        for (let i = 0; i < formData.items.length; i++) {
            const item = formData.items[i];
            if (!item.product_name) return `Product Name is required in row ${i + 1}`;
            if (!item.quantity || parseFloat(item.quantity) <= 0) return `Valid Quantity is required in row ${i + 1}`;
        }
        return null;
    };

    // Submit Handler
    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            window.scrollTo(0, 0);
            return;
        }

        try {
            setSubmitting(true);
            if (isEditMode) {
                await updateReceipt(id, formData);
                setSuccess('Receipt updated successfully!');
            } else {
                await createReceipt(formData);
                setSuccess('Receipt created successfully!');
            }
            setTimeout(() => {
                navigate('/receipts');
            }, 1500);
        } catch (err) {
            setError(err.message || `Failed to ${isEditMode ? 'update' : 'create'} receipt`);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="p-6 max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="bg-primary-100 p-2 rounded-lg text-primary-600">
                    <Truck size={24} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">{isEditMode ? 'Edit Receipt' : 'New Receipt Entry'}</h1>
                    <p className="text-gray-600">{isEditMode ? 'Update existing receipt details' : 'Enter product receipt details from transport'}</p>
                </div>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                    {error}
                </div>
            )}
            {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
                    {success}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Receipt Details Card */}
                <div className="card bg-white p-6 shadow-sm rounded-xl border border-gray-100">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">Receipt Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                        {/* LR Number */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                LR Number <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="lr_number"
                                value={formData.lr_number}
                                onChange={handleChange}
                                onBlur={handleLrBlur}
                                className="input-field"
                                placeholder="Enter LR Number"
                                required
                            />
                        </div>

                        {/* Date */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Receipt Date <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="receipt_date"
                                value={formData.receipt_date}
                                onChange={handleChange}
                                className="input-field"
                                required
                            />
                        </div>

                        {/* Transport */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Transport Service <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="transport_id"
                                value={formData.transport_id}
                                onChange={handleChange}
                                className="input-field"
                                required
                            >
                                <option value="">Select Transport</option>
                                {transports.map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Company */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                For Company <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="company_id"
                                value={formData.company_id}
                                onChange={handleChange}
                                className="input-field"
                                required
                            >
                                <option value="">Select Company</option>
                                {companies.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                    </div>
                </div>

                {/* Product Items Card */}
                <div className="card bg-white p-6 shadow-sm rounded-xl border border-gray-100">
                    <div className="flex justify-between items-center mb-4 border-b pb-2">
                        <h2 className="text-lg font-semibold text-gray-800">Product Items</h2>
                        <button
                            type="button"
                            onClick={addItemRow}
                            className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                        >
                            <Plus size={16} /> Add Item
                        </button>
                    </div>

                    <div className="space-y-3">
                        {formData.items.map((item, index) => (
                            <div key={index} className="flex gap-4 items-start bg-gray-50 p-3 rounded-lg relative">

                                {/* Product Name with Auto-Suggest */}
                                <div className="flex-1 relative">
                                    <label className="block text-xs text-gray-500 mb-1">
                                        Product Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={item.product_name}
                                        onChange={(e) => handleItemChange(index, 'product_name', e.target.value)}
                                        className="input-field"
                                        placeholder="Type to search product..."
                                        required
                                        autoComplete="off"
                                    />

                                    {/* Suggestions Dropdown */}
                                    {suggestions[index] && suggestions[index].length > 0 && (
                                        <div
                                            ref={el => suggestionsRefs.current[index] = el}
                                            className="absolute z-10 w-full bg-white border border-gray-200 rounded-md shadow-lg mt-1 max-h-48 overflow-y-auto"
                                        >
                                            {suggestions[index].map((product) => (
                                                <div
                                                    key={product.id}
                                                    onClick={() => selectSuggestion(index, product)}
                                                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm text-gray-700 border-b border-gray-50 last:border-b-0"
                                                >
                                                    <span className="font-medium">{product.name}</span>
                                                    {product.variant && <span className="text-gray-500 ml-1">- {product.variant}</span>}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Quantity */}
                                <div className="w-32">
                                    <label className="block text-xs text-gray-500 mb-1">
                                        Quantity <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.001"
                                        min="0"
                                        value={item.quantity}
                                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                        className="input-field"
                                        placeholder="0.000"
                                        required
                                    />
                                </div>

                                {/* Remove Button */}
                                <div className="pt-6">
                                    <button
                                        type="button"
                                        onClick={() => removeItemRow(index)}
                                        className={`p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors ${formData.items.length === 1 ? 'opacity-50 cursor-not-allowed' : ''
                                            }`}
                                        disabled={formData.items.length === 1}
                                        title="Remove item"
                                    >
                                        <Minus size={20} />
                                    </button>
                                </div>

                            </div>
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-4">
                    <button
                        type="button"
                        onClick={() => navigate('/receipts')}
                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="btn-primary px-8 py-2 flex items-center gap-2"
                    >
                        {submitting ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Saving...
                            </>
                        ) : (
                            isEditMode ? 'Update Receipt' : 'Submit Receipt'
                        )}
                    </button>
                </div>

            </form>
        </div>
    );
};

export default ReceiptEntry;
