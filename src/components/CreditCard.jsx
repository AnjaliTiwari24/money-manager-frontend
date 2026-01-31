import React from 'react';

export default function CreditCard({
  name = 'Jane Doe',
  number = '•••• •••• •••• 4242',
  expiry = '12/26',
  balance = '$5,420.50',
  className = '',
}) {
  return (
    <div className={`rounded-3xl shadow-md bg-dark-card text-white p-6 w-full max-w-sm ${className}`}>
      <div className="flex justify-between items-start">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
          <div className="w-2 h-6 bg-white rounded-sm" />
        </div>
        <div className="text-sm opacity-80">VISA</div>
      </div>

      <div className="mt-6 text-xs opacity-80">Balance</div>
      <div className="text-2xl font-bold mt-1">{balance}</div>

      <div className="mt-6 flex justify-between items-center">
        <div>
          <div className="text-xs opacity-80">Card Holder</div>
          <div className="font-medium">{name}</div>
        </div>
        <div>
          <div className="text-xs opacity-80">Expires</div>
          <div className="font-medium">{expiry}</div>
        </div>
      </div>

      <div className="mt-4 text-sm tracking-widest opacity-90">{number}</div>
    </div>
  );
}
