import React, { useState, useEffect } from 'react';
import { X, Delete } from 'lucide-react';

const PinValidationModal = ({ isOpen, onClose, onSuccess, correctPin }) => {
    const [pin, setPin] = useState('');
    const [error, setError] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setPin('');
            setError(false);
        }
    }, [isOpen]);

    const handleNumClick = (num) => {
        if (pin.length < 4) {
            const newPin = pin + num;
            setPin(newPin);
            setError(false);

            // Auto submit on 4th digit
            if (newPin.length === 4) {
                setTimeout(() => validate(newPin), 100);
            }
        }
    };

    const handleDelete = () => {
        setPin(prev => prev.slice(0, -1));
        setError(false);
    };

    const validate = (inputPin) => {
        if (inputPin === correctPin) {
            onSuccess();
            onClose();
        } else {
            setError(true);
            setPin(''); // Clear on error
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs overflow-hidden animate-in fade-in zoom-in duration-200">

                {/* Header */}
                <div className="p-4 flex justify-between items-center border-b border-gray-100">
                    <h3 className="font-bold text-gray-800">Enter PIN</h3>
                    <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 flex flex-col items-center">

                    {/* Security Text */}
                    <p className="text-sm text-gray-500 mb-6 text-center">
                        Enter your 4-digit security PIN to view balance.
                    </p>

                    {/* Dots Display */}
                    <div className="flex gap-4 mb-8">
                        {[0, 1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className={`w-4 h-4 rounded-full border-2 transition-all duration-200 
                                    ${i < pin.length
                                        ? (error ? 'bg-red-500 border-red-500' : 'bg-blue-600 border-blue-600')
                                        : 'border-gray-300'}`}
                            />
                        ))}
                    </div>

                    {/* Error Message */}
                    {error && (
                        <p className="text-red-500 text-xs font-bold mb-4 animate-pulse">Incorrect PIN. Try again.</p>
                    )}

                    {/* Keypad */}
                    <div className="grid grid-cols-3 gap-4 w-full max-w-[240px]">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                            <button
                                key={num}
                                onClick={() => handleNumClick(num.toString())}
                                className="h-14 w-14 rounded-full bg-gray-50 hover:bg-blue-50 text-xl font-bold text-gray-700 hover:text-blue-600 flex items-center justify-center transition-colors active:scale-95"
                            >
                                {num}
                            </button>
                        ))}
                        <div className="col-start-2">
                            <button
                                onClick={() => handleNumClick('0')}
                                className="h-14 w-14 rounded-full bg-gray-50 hover:bg-blue-50 text-xl font-bold text-gray-700 hover:text-blue-600 flex items-center justify-center transition-colors active:scale-95"
                            >
                                0
                            </button>
                        </div>
                        <div className="col-start-3 flex justify-center items-center">
                            <button
                                onClick={handleDelete}
                                className="h-14 w-14 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-500 flex items-center justify-center transition-colors active:scale-95"
                            >
                                <Delete size={24} />
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default PinValidationModal;
