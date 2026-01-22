import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Save,
    ArrowLeft,
    Calculator,
    AlertCircle
} from 'lucide-react';
import { getReceiptById, verifyReceipt } from '@services/receipt';
import { searchProducts } from '@services/product';
import { LoadingSpinner } from '@components/Common/LoadingSpinner';

const VerificationForm = () => {
    const { receiptId } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Validating "Invoice Number"
    const [invoiceNumber, setInvoiceNumber] = useState('');

    const [receipt, setReceipt] = useState(null);
    const [verificationData, setVerificationData] = useState({ items: [] });
    const [suggestions, setSuggestions] = useState({});

    useEffect(() => {
        fetchReceipt();
    }, [receiptId]);

    const fetchReceipt = async () => {
        try {
            setLoading(true);
            const result = await getReceiptById(receiptId);

            // Handle asyncHandler wrapping: result might be {success: true, data: {...}} or just {...}
            const data = result?.data || result;

            if (!data) throw new Error('Receipt not found');

            if (data.status !== 'received_from_transport') {
                // If verified, maybe redirect?
            }

            setReceipt(data);

            // Check if items is undefined or null before mapping
            const items = data.items || [];

            const initialItems = await Promise.all(items.map(async (item) => {
                let match = null;
                try {
                    // Search for existing product match
                    if (data.company_id) {
                        const matches = await searchProducts(item.product_name, data.company_id);
                        if (matches.success && matches.data && matches.data.length > 0) {
                            match = matches.data.find(p => p.name.toLowerCase() === item.product_name.toLowerCase());
                        }
                    }
                } catch (err) {
                    // Proceed without match
                }

                return {
                    id: item.id,
                    original_name: item.product_name,
                    product_name: match ? match.name : item.product_name,
                    product_id: match ? match.id : null,
                    quantity: item.quantity,
                    base_rate: match ? match.base_rate : '',
                    gst_percentage: match ? match.gst_percentage : 18,
                    after_gst_rate: match ? match.after_gst_rate : '',
                    is_matched: !!match
                };
            }));

            setVerificationData({ items: initialItems });

        } catch (err) {
            setError(err.message || 'Failed to load receipt');
        } finally {
            setLoading(false);
        }
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...verificationData.items];
        const item = { ...newItems[index] };

        item[field] = value;

        if (field === 'base_rate' || field === 'gst_percentage') {
            const base = parseFloat(field === 'base_rate' ? value : item.base_rate) || 0;
            const gst = parseFloat(field === 'gst_percentage' ? value : item.gst_percentage) || 0;

            if (base > 0) {
                const gstValue = base * (gst / 100);
                item.after_gst_rate = (base + gstValue).toFixed(2);
            }
        }

        newItems[index] = item;
        setVerificationData({ ...verificationData, items: newItems });

        if (field === 'product_name') {
            if (value.length > 2) {
                searchProducts(value, receipt.company_id).then(res => {
                    if (res.success) {
                        setSuggestions(prev => ({ ...prev, [index]: res.data }));
                    }
                });
            } else {
                setSuggestions(prev => ({ ...prev, [index]: [] }));
            }
        }
    };

    const selectProduct = (index, product) => {
        const newItems = [...verificationData.items];
        newItems[index] = {
            ...newItems[index],
            product_name: product.name,
            product_id: product.id,
            base_rate: product.base_rate,
            gst_percentage: product.gst_percentage,
            after_gst_rate: product.after_gst_rate,
            is_matched: true
        };
        setVerificationData({ ...verificationData, items: newItems });
        setSuggestions(prev => ({ ...prev, [index]: [] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!invoiceNumber.trim()) {
            setError('Please assign an Invoice Number');
            window.scrollTo(0, 0);
            return;
        }

        const invalidItems = verificationData.items.filter(i => !i.base_rate || !i.after_gst_rate);
        if (invalidItems.length > 0) {
            setError(`Please set rates for all items. (${invalidItems.length} remaining)`);
            return;
        }

        try {
            setSubmitting(true);

            const payload = {
                items: verificationData.items,
                invoice_number: invoiceNumber.trim(),
                company_id: receipt.company_id,
                receipt_date: receipt.receipt_date, // Using receipt date as invoice date default
                set_as_final: true
            };

            const result = await verifyReceipt(receiptId, payload);

            setSuccess('Receipt verified successfully! Invoice has been updated/created.');

            setTimeout(() => {
                navigate('/receipts/verify');
            }, 2000);

        } catch (err) {
            console.error('VerificationForm ERROR:', err);
            setError(err.message || 'Verification failed');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={() => navigate('/receipts/verify')}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <ArrowLeft size={24} className="text-gray-600" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Verify Receipt</h1>
                    <p className="text-gray-600">LR No: <span className="font-mono font-medium text-blue-600">{receipt?.lr_number}</span></p>
                </div>
            </div>

            {error && <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>}
            {success && <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-lg">{success}</div>}

            <div className="flex flex-col lg:flex-row gap-6">

                {/* Left: Receipt Details */}
                <div className="lg:w-1/3 space-y-6">
                    <div className="card p-5 bg-gray-50 border-gray-200">
                        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <AlertCircle size={18} /> Receipt Info
                        </h3>
                        <div className="space-y-3 text-sm">
                            <div>
                                <label className="text-gray-500 block">Company</label>
                                <p className="font-medium text-gray-900">{receipt?.company?.name}</p>
                            </div>
                            <div>
                                <label className="text-gray-500 block">Transport</label>
                                <p className="font-medium text-gray-900">{receipt?.transport?.name}</p>
                            </div>
                            <div>
                                <label className="text-gray-500 block">Date</label>
                                <p className="font-medium text-gray-900">{receipt?.receipt_date}</p>
                            </div>
                            <div>
                                <label className="text-gray-500 block">Entered By</label>
                                <p className="font-medium text-gray-900 text-xs text-gray-600">
                                    Worker (ID: {receipt?.entered_by?.slice(0, 8)}...)
                                </p>
                            </div>

                            {/* Invoice Number Input for Verification */}
                            <div className="pt-4 border-t border-gray-100">
                                <label className="text-gray-700 font-semibold block mb-1">
                                    Assign Invoice Number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={invoiceNumber}
                                    onChange={(e) => setInvoiceNumber(e.target.value)}
                                    className="input-field w-full"
                                    placeholder="Enter Invoice No."
                                    required
                                />
                                <p className="text-xs text-gray-400 mt-1">
                                    All items will be assigned to this invoice.
                                </p>
                            </div>

                        </div>
                    </div>
                </div>

                {/* Right: Verification Form */}
                <div className="lg:w-2/3">
                    <form onSubmit={handleSubmit} className="card p-0 overflow-hidden">
                        <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                            <h3 className="font-semibold text-gray-800">Verify Items & Set Rates</h3>
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                {verificationData.items.length} Items to Verify
                            </span>
                        </div>

                        <div className="p-6 space-y-8">
                            {verificationData.items.map((item, index) => (
                                <div key={item.id} className="relative pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="flex-1">
                                            <label className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1 block">
                                                Product Name
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    className={`input-field w-full ${item.is_matched ? 'border-green-300 bg-green-50' : 'border-yellow-300 bg-yellow-50'}`}
                                                    value={item.product_name}
                                                    onChange={(e) => handleItemChange(index, 'product_name', e.target.value)}
                                                />
                                                {suggestions[index] && suggestions[index].length > 0 && (
                                                    <div className="absolute z-10 w-full bg-white shadow-xl max-h-48 overflow-y-auto border rounded-md mt-1">
                                                        {suggestions[index].map(p => (
                                                            <div
                                                                key={p.id}
                                                                onClick={() => selectProduct(index, p)}
                                                                className="p-2 hover:bg-gray-50 cursor-pointer text-sm"
                                                            >
                                                                <div className="font-medium">{p.name}</div>
                                                                <div className="text-xs text-gray-500 flex gap-2">
                                                                    <span>Rate: {p.base_rate}</span>
                                                                    <span>GST: {p.gst_percentage}%</span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                            {item.original_name !== item.product_name && (
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Original: {item.original_name}
                                                </p>
                                            )}
                                        </div>

                                        <div className="ml-4 text-right">
                                            <label className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1 block">
                                                Quantity
                                            </label>
                                            <div className="text-xl font-bold text-gray-900">
                                                {item.quantity}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg">
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Base Rate (₹)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                className="input-field text-right"
                                                value={item.base_rate}
                                                onChange={(e) => handleItemChange(index, 'base_rate', e.target.value)}
                                                placeholder="0.00"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">GST (%)</label>
                                            <select
                                                className="input-field"
                                                value={item.gst_percentage}
                                                onChange={(e) => handleItemChange(index, 'gst_percentage', e.target.value)}
                                            >
                                                <option value="0">0%</option>
                                                <option value="5">5%</option>
                                                <option value="12">12%</option>
                                                <option value="18">18%</option>
                                                <option value="28">28%</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1 font-bold text-green-700">Final Rate (₹)</label>
                                            <input
                                                type="number"
                                                readOnly
                                                className="input-field bg-gray-100 text-right font-bold text-green-800"
                                                value={item.after_gst_rate}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-t border-gray-200">
                            <div className="text-sm text-gray-500">
                                <AlertCircle size={16} className="inline mr-1" />
                                Verifying will lock this receipt and update the invoice.
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="btn-primary flex items-center gap-2 px-6 py-2.5"
                            >
                                {submitting ? (
                                    <>Verifying...</>
                                ) : (
                                    <>
                                        <Save size={18} /> Verify & Finalize
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

            </div>
        </div>
    );
};

export default VerificationForm;
