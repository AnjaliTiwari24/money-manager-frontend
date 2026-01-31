import React, { useState, useEffect } from 'react';
import { PlusCircle, LogOut, User } from 'lucide-react';
import { getTransactions, addTransaction, updateTransaction, deleteTransaction } from '../api/axiosConfig';
import Dashboard from './Dashboard';
import TransactionList from './TransactionList';
import TransactionModal from './TransactionModal';
import AccountList from './AccountList';
import api from '../api/axiosConfig';

// This component contains the main application logic (formerly App.jsx)
function MoneyManager({ user, onLogout }) {
    const [transactions, setTransactions] = useState([]);
    const [accounts, setAccounts] = useState([]); // Store accounts
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentTransaction, setCurrentTransaction] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.id) {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        setLoading(true);
        try {
            await Promise.all([fetchTransactions(), fetchAccounts()]);
        } catch (error) {
            console.error("Error loading data", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchTransactions = async () => {
        try {
            const response = await api.get(`/transactions?userId=${user.id}`);
            setTransactions(response.data);
        } catch (error) {
            console.error("Error fetching transactions:", error);
        }
    };

    const fetchAccounts = async () => {
        try {
            const res = await api.get(`/accounts/user/${user.id}`);
            setAccounts(res.data);
        } catch (err) {
            console.error("Error fetching accounts", err);
        }
    };

    const handleAdd = () => {
        if (accounts.length === 0) {
            alert("Please add an Account first (e.g., Bank, Cash).");
            return;
        }
        setCurrentTransaction(null);
        setIsModalOpen(true);
    };

    const handleEdit = (transaction) => {
        setCurrentTransaction(transaction);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this transaction? (Account balance will be reverted)")) {
            try {
                await deleteTransaction(id);
                fetchData(); // Refresh both transactions and accounts
            } catch (error) {
                console.error("Error deleting transaction:", error);
            }
        }
    };

    const handleSubmit = async (formData) => {
        try {
            // Ensure userId is attached
            const dataToSend = { ...formData, userId: user.id };

            if (currentTransaction) {
                await updateTransaction(currentTransaction.id, dataToSend);
            } else {
                await addTransaction(dataToSend);
            }
            setIsModalOpen(false);
            fetchData(); // Refresh all
        } catch (error) {
            console.error("Error saving transaction:", error);
            alert("Failed to save transaction. " + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 font-sans">

            {/* Navbar with User Info */}
            <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">MoneyManager</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            {/* User Display */}
                            <div className="hidden sm:flex items-center px-3 py-1 bg-gray-50 rounded-full border border-gray-100 text-gray-700">
                                <User size={16} className="mr-2 text-blue-500" />
                                <span className="font-medium mr-1 text-sm">Hi,</span>
                                <span className="font-bold text-blue-700 text-sm">{user?.username || 'User'}</span>
                            </div>

                            {/* Account ID Display */}
                            {user?.accountId && (
                                <div className="hidden sm:flex items-center px-3 py-1 bg-blue-50 rounded-full border border-blue-200 text-gray-700">
                                    <span className="text-xs text-gray-600 mr-2">ID:</span>
                                    <span className="font-bold text-blue-700 text-xs">{user.accountId}</span>
                                </div>
                            )}

                            <button
                                onClick={handleAdd}
                                className="flex items-center px-4 py-2 text-sm font-bold rounded-full shadow-lg text-white bg-blue-600 hover:bg-blue-700 transition transform hover:-translate-y-0.5"
                            >
                                <PlusCircle className="mr-2" size={18} />
                                Add New
                            </button>

                            <button
                                onClick={onLogout}
                                className="p-2 text-gray-400 hover:text-red-500 transition"
                                title="Logout"
                            >
                                <LogOut size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* Left Column: Accounts & Stats */}
                        <div className="space-y-6">
                            <AccountList user={user} onAccountsUpdate={setAccounts} />
                            <Dashboard transactions={transactions} user={user} accounts={accounts} onDataRefresh={fetchData} />
                        </div>

                        {/* Right Column: Transactions */}
                        <div className="lg:col-span-2">
                            <TransactionList
                                transactions={transactions}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        </div>
                    </div>
                )}

            </main>

            {/* Modal */}
            <TransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleSubmit}
                initialData={currentTransaction}
                accounts={accounts}
            />

        </div>
    );
}

export default MoneyManager;
