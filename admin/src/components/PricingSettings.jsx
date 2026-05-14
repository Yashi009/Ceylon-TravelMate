import React, { useState, useEffect } from 'react';
import { Save, RefreshCw, Palmtree, Car, Utensils, ShieldCheck, Settings as SettingsIcon, Info } from 'lucide-react';
import { auth } from '../lib/firebase';

const PricingSettings = () => {
    const [pricing, setPricing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchPricing();
    }, []);

    const fetchPricing = async () => {
        try {
            const res = await fetch('/api/settings/pricing');
            if (res.ok) {
                const data = await res.json();
                setPricing(data);
            }
        } catch (e) {
            console.error('Fetch pricing failed', e);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        setSaving(true);
        setMessage('');
        try {
            const user = auth.currentUser;
            if (!user) {
                alert("Session expired. Please login again.");
                return;
            }
            const token = await user.getIdToken();
            const res = await fetch('/api/settings/pricing', {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify(pricing)
            });
            if (res.ok) {
                setMessage('Global pricing updated successfully.');
                setTimeout(() => setMessage(''), 3000);
            } else {
                const err = await res.json();
                alert(err.error || "Update failed");
            }
        } catch (e) {
            console.error('Update pricing failed', e);
            alert("An error occurred while saving.");
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (category, type, value) => {
        setPricing(prev => ({
            ...prev,
            [category]: {
                ...prev[category],
                [type]: parseFloat(value) || 0
            }
        }));
    };

    if (loading) return (
        <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-20 flex flex-col items-center justify-center h-full">
            <RefreshCw className="animate-spin text-black mb-4" size={32} />
            <p className="text-sm text-zinc-400 font-medium">Fetching Pricing Matrix...</p>
        </div>
    );

    if (!pricing) return (
        <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-20 flex flex-col items-center justify-center h-full">
            <Info className="text-zinc-200 mb-6" size={48} />
            <p className="text-zinc-500 font-medium italic">Could not load pricing settings. Please check your connection.</p>
        </div>
    );

    return (
        <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-8 flex flex-col h-full animate-fade-in font-sans">
            {/* Header */}
            <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-black text-white flex items-center justify-center shadow-lg shadow-black/10">
                        <SettingsIcon size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-black">Pricing Settings</h2>
                        <p className="text-xs text-zinc-400 font-medium tracking-wide">Adjust global travel option multipliers.</p>
                    </div>
                </div>
                <button 
                    onClick={handleUpdate}
                    disabled={saving}
                    className="bg-black text-white px-8 py-3 rounded-full text-[11px] font-bold uppercase tracking-widest hover:bg-zinc-800 disabled:opacity-50 transition-all flex items-center gap-3 shadow-xl shadow-black/10"
                >
                    {saving ? <RefreshCw className="animate-spin" size={14} /> : <Save size={14} />}
                    Save Changes
                </button>
            </div>

            {message && (
                <div className="mb-8 bg-emerald-50 border border-emerald-100 text-emerald-600 p-4 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center gap-3 animate-fade-in">
                    <ShieldCheck size={18} />
                    {message}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                {/* Accommodations */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3 pb-2 border-b border-zinc-100">
                        <Palmtree size={18} className="text-zinc-400" />
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-black">Accommodations</h4>
                    </div>
                    <div className="space-y-4">
                        {Object.entries(pricing.accommodations).map(([type, price]) => (
                            <div key={type} className="space-y-2">
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1 capitalize">{type}</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300 text-sm">$</span>
                                    <input 
                                        type="number" 
                                        value={price}
                                        onChange={(e) => handleChange('accommodations', type, e.target.value)}
                                        className="w-full bg-zinc-50 border-none rounded-xl py-3 pl-8 pr-4 text-sm font-medium focus:ring-1 focus:ring-black focus:bg-white transition-all outline-none"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Vehicles */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3 pb-2 border-b border-zinc-100">
                        <Car size={18} className="text-zinc-400" />
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-black">Vehicles</h4>
                    </div>
                    <div className="space-y-4">
                        {Object.entries(pricing.vehicles).map(([type, price]) => (
                            <div key={type} className="space-y-2">
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1 capitalize">{type}</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300 text-sm">$</span>
                                    <input 
                                        type="number" 
                                        value={price}
                                        onChange={(e) => handleChange('vehicles', type, e.target.value)}
                                        className="w-full bg-zinc-50 border-none rounded-xl py-3 pl-8 pr-4 text-sm font-medium focus:ring-1 focus:ring-black focus:bg-white transition-all outline-none"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Culinary */}
                <div className="space-y-6">
                    <div className="flex items-center gap-3 pb-2 border-b border-zinc-100">
                        <Utensils size={18} className="text-zinc-400" />
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-black">Culinary</h4>
                    </div>
                    <div className="space-y-4">
                        {Object.entries(pricing.foods).map(([type, price]) => (
                            <div key={type} className="space-y-2">
                                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1 capitalize">{type}</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-300 text-sm">$</span>
                                    <input 
                                        type="number" 
                                        value={price}
                                        onChange={(e) => handleChange('foods', type, e.target.value)}
                                        className="w-full bg-zinc-50 border-none rounded-xl py-3 pl-8 pr-4 text-sm font-medium focus:ring-1 focus:ring-black focus:bg-white transition-all outline-none"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-12 p-6 rounded-xl bg-zinc-50 text-center flex items-center justify-center gap-3">
                <Info size={14} className="text-zinc-400" />
                <p className="text-[10px] text-zinc-400 font-medium tracking-tight">
                    All updates are applied instantly to the global booking state. Values multiply by guest count and duration.
                </p>
            </div>
        </div>
    );
};

export default PricingSettings;
