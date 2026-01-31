import React, { useState, useEffect } from 'react';
import { Plus, Wallet, CreditCard, Landmark, Eye, EyeOff, Trash2 } from 'lucide-react';
import api from '../api/axiosConfig';
import PinValidationModal from './PinValidationModal';

export default function AccountList({ user, onAccountsUpdate }) {
    const [accounts, setAccounts] = useState([]);
    const [showAdd, setShowAdd] = useState(false);
    const [newAccount, setNewAccount] = useState({ name: '', type: 'CASH', balance: 0, pin: '' });

    // Track visible balance state for each account ID
    const [visibleBalances, setVisibleBalances] = useState({});

    // PIN Validation State
    const [pinModalOpen, setPinModalOpen] = useState(false);
    const [selectedAccountId, setSelectedAccountId] = useState(null);
    const [selectedAccountPin, setSelectedAccountPin] = useState(null);

    useEffect(() => {
        if (user?.id) {
            fetchAccounts();
        }
    }, [user]);

    const fetchAccounts = async () => {
        try {
            const res = await api.get(`/accounts/user/${user.id}`);
            setAccounts(res.data);
            if (onAccountsUpdate) onAccountsUpdate(res.data);
        } catch (err) {
            console.error("Error fetching accounts", err);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            // PIN is now MANDATORY
            const accountData = { ...newAccount, userId: user.id };
            if (!accountData.pin || accountData.pin.length !== 4) {
                alert("PIN is required and must be 4 digits");
                return;
            }

            await api.post('/accounts', accountData);
            setNewAccount({ name: '', type: 'CASH', balance: 0, pin: '' });
            setShowAdd(false);
            fetchAccounts();
        } catch (err) {
            alert("Failed to create account");
        }
    };

    const handleToggleVisibility = (account) => {
        const isVisible = visibleBalances[account.id];

        if (isVisible) {
            // Hide immediately
            setVisibleBalances(prev => ({ ...prev, [account.id]: false }));
        } else {
            // Show - check for PIN
            if (account.pin) {
                setSelectedAccountId(account.id);
                setSelectedAccountPin(account.pin);
                setPinModalOpen(true);
            } else {
                // Should not happen for new accounts, but for legacy ones
                setVisibleBalances(prev => ({ ...prev, [account.id]: true }));
            }
        }
    };

    const handlePinSuccess = () => {
        if (selectedAccountId) {
            setVisibleBalances(prev => ({ ...prev, [selectedAccountId]: true }));
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'BANK': return <Landmark className="text-blue-500" />;
            case 'WALLET': return <Wallet className="text-orange-500" />;
            default: return <CreditCard className="text-green-500" />;
        }
    };

    return (
        <div className="bg-white rounded-xl shadow p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Your Accounts</h2>
                <button
                    onClick={() => setShowAdd(!showAdd)}
                    className="p-2 bg-blue-50 text-blue-600 rounded-full hover:bg-blue-100 transition-colors"
                >
                    <Plus size={20} />
                </button>
            </div>

            {showAdd && (
                <form onSubmit={handleCreate} className="mb-4 p-4 bg-gray-50 rounded-lg flex flex-wrap gap-2 items-end border border-gray-200">
                    <div className="flex-1 min-w-[120px]">
                        <label className="text-xs text-gray-500">Name</label>
                        <input
                            className="w-full p-2 border rounded"
                            placeholder="e.g. HDFC"
                            value={newAccount.name}
                            onChange={e => setNewAccount({ ...newAccount, name: e.target.value })}
                            required
                        />
                    </div>
                    <div className="flex-1 min-w-[100px]">
                        <label className="text-xs text-gray-500">Type</label>
                        <select
                            className="w-full p-2 border rounded"
                            value={newAccount.type}
                            onChange={e => setNewAccount({ ...newAccount, type: e.target.value })}
                        >
                            <option value="CASH">Cash</option>
                            <option value="BANK">Bank</option>
                            <option value="WALLET">Wallet</option>
                        </select>
                    </div>
                    <div className="flex-1 min-w-[100px]">
                        <label className="text-xs text-gray-500">Initial Balance</label>
                        <input
                            type="number"
                            className="w-full p-2 border rounded"
                            value={newAccount.balance}
                            onChange={e => setNewAccount({ ...newAccount, balance: parseFloat(e.target.value) })}
                            required
                        />
                    </div>
                    <div className="flex-1 min-w-[80px]">
                        <label className="text-xs text-gray-500 font-bold text-red-500">PIN (Required)</label>
                        <input
                            type="password"
                            maxLength="4"
                            className="w-full p-2 border rounded border-red-200 focus:border-red-500"
                            placeholder="4 digits"
                            value={newAccount.pin}
                            required
                            onChange={e => {
                                const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                                setNewAccount({ ...newAccount, pin: val });
                            }}
                        />
                    </div>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">Add</button>
                </form>
            )}

            <div className="grid grid-cols-1 gap-4">
                {accounts.map(acc => (
                    <div key={acc.id} className="relative p-4 border border-gray-100 rounded-lg bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 overflow-hidden group hover:border-blue-200 transition-colors">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white rounded-full shadow-sm shrink-0">
                                {getIcon(acc.type)}
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <p className="font-semibold text-gray-800 truncate">{acc.name}</p>
                                    {acc.pin && <span title="Secured with PIN">🔒</span>}
                                </div>
                                <p className="text-xs text-gray-500">{acc.type}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handleToggleVisibility(acc)}
                                className="font-bold text-gray-900 text-lg whitespace-nowrap min-w-[80px] text-right cursor-pointer hover:bg-gray-100 rounded px-2 py-1 transition-colors"
                                title={acc.pin ? "Enter PIN to view" : "Click to show/hide"}
                            >
                                {visibleBalances[acc.id] ? `₹${acc.balance.toLocaleString()}` : '••••••'}
                            </button>
                            <button
                                onClick={() => handleToggleVisibility(acc)}
                                className={`p-2 rounded-full transition-all shadow-sm ${acc.pin ? 'text-purple-600 bg-purple-50 hover:bg-purple-100' : 'text-blue-600 bg-blue-50 hover:bg-blue-100'}`}
                                title={visibleBalances[acc.id] ? "Hide Balance" : (acc.pin ? "Enter PIN to view" : "Show Balance")}
                            >
                                {visibleBalances[acc.id] ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (window.confirm(`Are you sure you want to delete account "${acc.name}"?`)) {
                                        api.delete(`/accounts/${acc.id}`)
                                            .then(() => fetchAccounts())
                                            .catch(err => {
                                                console.error("Delete Error:", err);
                                                alert(`Failed to delete account. Error: ${err.response ? err.response.status : err.message}`);
                                            });
                                    }
                                }}
                                className="p-2 text-red-500 bg-red-50 rounded-full hover:bg-red-100 transition-all shadow-sm ml-1"
                                title="Delete Account"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
                {accounts.length === 0 && !showAdd && (
                    <p className="text-gray-400 text-sm col-span-3 text-center py-2">No accounts yet. Click + to add one.</p>
                )}
            </div>

            <PinValidationModal
                isOpen={pinModalOpen}
                onClose={() => setPinModalOpen(false)}
                onSuccess={handlePinSuccess}
                correctPin={selectedAccountPin}
            />
        </div>
    );
}
