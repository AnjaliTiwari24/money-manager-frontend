import React from 'react';

export const Page = ({ children, className = '' }) => {
  return (
    <div className={`min-h-screen bg-gray-50 font-sans ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</div>
    </div>
  );
};

export const Card = ({ children, className = '' }) => {
  return (
    <div className={`bg-white rounded-3xl shadow-md p-6 ${className}`}>
      {children}
    </div>
  );
};

export default function Layout({ children }) {
  return (
    <Page>
      <div className="space-y-6">{children}</div>
    </Page>
  );
}
