import React, { useState, useRef } from 'react';
import { Plus, Trash2, Calculator, Settings, Receipt, Home, Pencil, X, Download, Upload } from 'lucide-react';

export default function App() {
  const [curtains, setCurtains] = useState([]);

  // Form state
  const [editingId, setEditingId] = useState(null);
  const [label, setLabel] = useState('');
  const [meters, setMeters] = useState('');
  const [pricePerMeter, setPricePerMeter] = useState('');
  const [hasWavyStyle, setHasWavyStyle] = useState(false);
  const [wavyPricePerMeter, setWavyPricePerMeter] = useState('');
  const [extraFees, setExtraFees] = useState('');

  const fileInputRef = useRef(null);

  const handleExport = () => {
    const dataStr = JSON.stringify(curtains, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'curtains-estimate.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);
        if (Array.isArray(importedData)) {
          setCurtains(importedData);
        }
      } catch (error) {
        console.error("Error parsing JSON", error);
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const resetForm = () => {
    setEditingId(null);
    setLabel('');
    setMeters('');
    setPricePerMeter('');
    setHasWavyStyle(false);
    setWavyPricePerMeter('');
    setExtraFees('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!label || !meters || !pricePerMeter) return;

    const curtainData = {
      label,
      meters: parseFloat(meters) || 0,
      pricePerMeter: parseFloat(pricePerMeter) || 0,
      hasWavyStyle,
      wavyPricePerMeter: hasWavyStyle ? (parseFloat(wavyPricePerMeter) || 0) : 0,
      extraFees: parseFloat(extraFees) || 0,
    };

    if (editingId) {
      // Update existing curtain
      setCurtains(curtains.map(c =>
        c.id === editingId ? { ...c, ...curtainData } : c
      ));
    } else {
      // Add new curtain
      setCurtains([...curtains, { id: crypto.randomUUID(), ...curtainData }]);
    }

    resetForm();
  };

  const editCurtain = (curtain) => {
    setEditingId(curtain.id);
    setLabel(curtain.label);
    setMeters(curtain.meters.toString());
    setPricePerMeter(curtain.pricePerMeter.toString());
    setHasWavyStyle(curtain.hasWavyStyle);
    setWavyPricePerMeter(curtain.hasWavyStyle ? curtain.wavyPricePerMeter.toString() : '');
    setExtraFees(curtain.extraFees ? curtain.extraFees.toString() : '');
  };

  const removeCurtain = (id) => {
    setCurtains(curtains.filter(c => c.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const calculateCurtainTotal = (curtain) => {
    const basePrice = curtain.meters * curtain.pricePerMeter;
    const wavyPrice = curtain.hasWavyStyle ? (curtain.meters * curtain.wavyPricePerMeter) : 0;
    return basePrice + wavyPrice + (curtain.extraFees || 0);
  };

  const grandTotal = curtains.reduce((total, curtain) => total + calculateCurtainTotal(curtain), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-3 rounded-lg text-white">
              <Calculator size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Curtain Price Calculator</h1>
              <p className="text-slate-500">Estimate your curtain costs in EGP</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept=".json"
              className="hidden"
              ref={fileInputRef}
              onChange={handleImport}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm"
            >
              <Upload size={16} /> Import JSON
            </button>
            <button
              onClick={handleExport}
              disabled={curtains.length === 0}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download size={16} /> Export JSON
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column: Form */}
          <div className="lg:col-span-1">
            <div className={`bg-white p-6 rounded-2xl shadow-sm border transition-colors ${editingId ? 'border-indigo-400 ring-2 ring-indigo-50' : 'border-slate-200'}`}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  {editingId ? (
                    <><Pencil size={20} className="text-indigo-600" /> Edit Curtain</>
                  ) : (
                    <><Plus size={20} className="text-indigo-600" /> Add New Curtain</>
                  )}
                </h2>
                {editingId && (
                  <button onClick={resetForm} className="text-slate-400 hover:text-slate-600 p-1">
                    <X size={20} />
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Label (e.g., Salon)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Home size={16} className="text-slate-400" />
                    </div>
                    <input
                      type="text"
                      required
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="Living Room Curtain"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Total Meters</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={meters}
                      onChange={(e) => setMeters(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="0.0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Price / Meter</label>
                    <div className="relative">
                      <input
                        type="number"
                        required
                        min="0"
                        step="0.01"
                        value={pricePerMeter}
                        onChange={(e) => setPricePerMeter(e.target.value)}
                        className="w-full pl-3 pr-12 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        placeholder="0.00"
                      />
                      <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 text-sm pointer-events-none">EGP</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Extra Hidden Fees</label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={extraFees}
                      onChange={(e) => setExtraFees(e.target.value)}
                      className="w-full pl-3 pr-12 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="Optional extra cost"
                    />
                    <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 text-sm pointer-events-none">EGP</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <label className="flex items-center space-x-3 cursor-pointer p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                    <input
                      type="checkbox"
                      checked={hasWavyStyle}
                      onChange={(e) => setHasWavyStyle(e.target.checked)}
                      className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-slate-800 flex items-center gap-2">
                      <Settings size={16} className="text-indigo-500" />
                      Add Wavy Style Service
                    </span>
                  </label>
                </div>

                {hasWavyStyle && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Wavy Price / Meter</label>
                    <div className="relative">
                      <input
                        type="number"
                        required={hasWavyStyle}
                        min="0"
                        step="0.01"
                        value={wavyPricePerMeter}
                        onChange={(e) => setWavyPricePerMeter(e.target.value)}
                        className="w-full pl-3 pr-12 py-2 border border-indigo-200 bg-indigo-50 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        placeholder="0.00"
                      />
                      <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-indigo-400 text-sm pointer-events-none">EGP</span>
                    </div>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 px-4 rounded-lg transition-colors flex justify-center items-center gap-2"
                  >
                    {editingId ? <Pencil size={18} /> : <Plus size={18} />}
                    {editingId ? 'Update Curtain' : 'Add to Estimate'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: List & Totals */}
          <div className="lg:col-span-2 space-y-6">

            {/* Grand Total Card */}
            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-md flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-slate-800 p-3 rounded-full">
                  <Receipt size={28} className="text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-slate-400 text-sm font-medium">Grand Total Estimate</h3>
                  <div className="text-3xl font-bold tracking-tight">
                    {grandTotal.toFixed(2)} <span className="text-xl text-slate-400">EGP</span>
                  </div>
                </div>
              </div>
              <div className="text-right text-slate-400 text-sm">
                {curtains.length} {curtains.length === 1 ? 'item' : 'items'}
              </div>
            </div>

            {/* List of Curtains */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 px-1">Curtain Breakdown</h3>

              {curtains.length === 0 ? (
                <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center text-slate-500">
                  <Calculator size={48} className="mx-auto text-slate-300 mb-4" />
                  <p>No curtains added yet.</p>
                  <p className="text-sm">Use the form to start building your estimate.</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {curtains.map((curtain) => {
                    const basePrice = curtain.meters * curtain.pricePerMeter;
                    const wavyPrice = curtain.hasWavyStyle ? (curtain.meters * curtain.wavyPricePerMeter) : 0;
                    const total = basePrice + wavyPrice + curtain.extraFees;

                    return (
                      <div key={curtain.id} className={`bg-white p-5 rounded-2xl shadow-sm border flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center transition-colors ${editingId === curtain.id ? 'border-indigo-400 ring-1 ring-indigo-400' : 'border-slate-200 hover:border-indigo-200'}`}>
                        <div className="flex-1 space-y-2 w-full">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-lg text-slate-900">{curtain.label}</h4>
                            {curtain.hasWavyStyle && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800">
                                Wavy Style
                              </span>
                            )}
                          </div>

                          <div className="text-sm text-slate-500 flex flex-col gap-1">
                            <div className="flex flex-wrap gap-x-4">
                              <span>{curtain.meters}m @ {curtain.pricePerMeter} EGP/m = {basePrice.toFixed(2)} EGP</span>
                              {curtain.hasWavyStyle && (
                                <span className="text-indigo-600">
                                  + Wavy: {curtain.wavyPricePerMeter} EGP/m ({wavyPrice.toFixed(2)} EGP)
                                </span>
                              )}
                            </div>
                            {curtain.extraFees > 0 && (
                              <div className="text-amber-600 font-medium">
                                + Extra Fees: {curtain.extraFees.toFixed(2)} EGP
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0">
                          <div className="text-xl font-bold text-slate-900 mr-2">
                            {total.toFixed(2)} <span className="text-sm text-slate-500 font-normal">EGP</span>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => editCurtain(curtain)}
                              className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                              title="Edit item"
                            >
                              <Pencil size={18} />
                            </button>
                            <button
                              onClick={() => removeCurtain(curtain.id)}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Remove item"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}