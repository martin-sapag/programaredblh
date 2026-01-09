import React from 'react';

const Header = () => {
  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 py-4 md:px-6 lg:px-8">
        <h1 className="text-2xl md:text-3xl font-bold text-teal-700">
          Red de Leche Humana Neuquén
        </h1>
        <p className="text-slate-500">Sistema de Seguimiento de Expedientes - Programa 77</p>
      </div>
    </header>
  );
};

export default Header;