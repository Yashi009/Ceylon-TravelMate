import React, { useState, useEffect } from 'react';
import { Plus, Trash2, MapPin, Sparkles, RefreshCw, X, Check, Save } from 'lucide-react';
import { auth } from '../lib/firebase';

const RecommendationManagement = () => {
    const [recommendations, setRecommendations] = useState({});
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null); // 'city-add', 'city-delete', 'place-add', 'place-delete'
    const [newCity, setNewCity] = useState('');
    const [newPlace, setNewPlace] = useState('');
    const [selectedCity, setSelectedCity] = useState(null);

    useEffect(() => {
        fetchRecommendations();
    }, []);

    const fetchRecommendations = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/recommendations');
            if (res.ok) {
                const data = await res.json();
                setRecommendations(data);
                if (Object.keys(data).length > 0 && !selectedCity) {
                    setSelectedCity(Object.keys(data)[0]);
                }
            }
        } catch (error) {
            console.error("Error fetching recommendations:", error);
        } finally {
            setLoading(false);
        }
    };

    const getAuthToken = async () => {
        const user = auth.currentUser;
        if (!user) throw new Error('Not authenticated');
        return await user.getIdToken();
    };

    const addCity = async () => {
        if (!newCity || recommendations[newCity]) return;
        setActionLoading('city-add');
        try {
            const token = await getAuthToken();
            const res = await fetch('/api/recommendations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ city: newCity, highlights: [] })
            });

            if (res.ok) {
                setRecommendations(prev => ({ ...prev, [newCity]: [] }));
                setSelectedCity(newCity);
                setNewCity('');
            } else {
                const err = await res.json();
                alert(err.error || 'Failed to add location');
            }
        } catch (error) {
            console.error(error);
            alert('Server error');
        } finally {
            setActionLoading(null);
        }
    };

    const removeCity = async (city) => {
        if (!window.confirm(`Are you sure you want to permanently delete ${city} and all its highlights?`)) return;
        setActionLoading(`delete-${city}`);
        try {
            const token = await getAuthToken();
            const res = await fetch(`/api/recommendations/${city}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setRecommendations(prev => {
                    const next = { ...prev };
                    delete next[city];
                    return next;
                });
                if (selectedCity === city) setSelectedCity(null);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setActionLoading(null);
        }
    };

    const syncHighlights = async (city, newHighlights) => {
        try {
            const token = await getAuthToken();
            const res = await fetch(`/api/recommendations/${city}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ highlights: newHighlights })
            });
            return res.ok;
        } catch (error) {
            console.error(error);
            return false;
        }
    };

    const addPlace = async () => {
        if (!newPlace || !selectedCity) return;
        const currentHighlights = recommendations[selectedCity] || [];
        const nextHighlights = [...currentHighlights, newPlace];
        
        setActionLoading('place-op');
        const success = await syncHighlights(selectedCity, nextHighlights);
        if (success) {
            setRecommendations(prev => ({ ...prev, [selectedCity]: nextHighlights }));
            setNewPlace('');
        } else {
            alert('Failed to update highlights');
        }
        setActionLoading(null);
    };

    const removePlace = async (city, place) => {
        const nextHighlights = recommendations[city].filter(p => p !== place);
        
        setActionLoading(`place-del-${place}`);
        const success = await syncHighlights(city, nextHighlights);
        if (success) {
            setRecommendations(prev => ({ ...prev, [city]: nextHighlights }));
        }
        setActionLoading(null);
    };

    if (loading) return (
        <div className="flex h-full items-center justify-center p-20">
            <RefreshCw className="animate-spin text-zinc-300" size={32} />
        </div>
    );

    return (
        <div className="space-y-12 animate-fade-in p-8 bg-white border border-zinc-200 rounded-[2rem] shadow-sm">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-zinc-100 pb-10">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 bg-black text-white rounded-2xl flex items-center justify-center shadow-xl shadow-black/10">
                        <Sparkles size={28} />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight text-black">Builder Insights</h2>
                        <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-zinc-400 mt-1 italic">Live Database Management (No Drafts)</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-4 bg-emerald-50 text-emerald-600 px-6 py-3 rounded-full border border-emerald-100 shadow-sm animate-pulse-slow">
                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                    <span className="text-[10px] font-bold uppercase tracking-widest">Live Sync Active</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                {/* City List */}
                <div className="lg:col-span-4 space-y-8 border-r border-zinc-100 pr-12">
                    <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-300 ml-4 italic">Register New Hub</label>
                        <div className="flex gap-3">
                            <input 
                                type="text"
                                value={newCity}
                                onChange={(e) => setNewCity(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && addCity()}
                                disabled={actionLoading === 'city-add'}
                                className="flex-1 bg-zinc-50 border border-zinc-100 p-4 rounded-2xl outline-none focus:bg-white focus:ring-4 focus:ring-black/5 transition-all text-sm font-bold placeholder:text-zinc-200 shadow-inner disabled:opacity-50"
                                placeholder="e.g. Ella, Kandy..."
                            />
                            <button 
                                onClick={addCity}
                                disabled={!newCity || actionLoading === 'city-add'}
                                className="w-12 h-12 bg-black text-white rounded-xl flex items-center justify-center transition-all hover:bg-emerald-500 shadow-lg shadow-black/10 active:scale-95 group disabled:opacity-50"
                            >
                                {actionLoading === 'city-add' ? <RefreshCw className="animate-spin" size={18} /> : <Plus size={20} className="group-hover:rotate-90 transition-transform" />}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3 max-h-[550px] overflow-y-auto custom-scrollbar pr-4">
                        <label className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-300 ml-4 italic">Operational Regions</label>
                        {Object.keys(recommendations).sort().map(city => (
                            <div 
                                key={city}
                                onClick={() => setSelectedCity(city)}
                                className={`flex items-center justify-between p-5 rounded-2xl cursor-pointer transition-all border group ${selectedCity === city ? 'bg-black text-white border-black shadow-xl shadow-black/10 scale-[1.02]' : 'bg-white text-zinc-500 border-zinc-50 hover:border-zinc-200 hover:bg-zinc-50'}`}
                            >
                                <div className="flex items-center gap-4">
                                    <MapPin size={16} className={selectedCity === city ? 'text-white' : 'text-zinc-200'} />
                                    <span className="text-sm font-bold uppercase tracking-widest">{city}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`text-[9px] font-black italic ${selectedCity === city ? 'text-white/30' : 'text-zinc-300'}`}>
                                        {recommendations[city].length} Gems
                                    </span>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); removeCity(city); }}
                                        disabled={actionLoading === `delete-${city}`}
                                        className="opacity-0 group-hover:opacity-100 p-2 text-zinc-300 hover:text-rose-500 transition-all active:scale-90 disabled:opacity-50"
                                    >
                                        {actionLoading === `delete-${city}` ? <RefreshCw className="animate-spin" size={14} /> : <Trash2 size={16} />}
                                    </button>
                                </div>
                            </div>
                        ))}
                        {Object.keys(recommendations).length === 0 && (
                            <div className="py-12 px-6 rounded-3xl border border-dashed border-zinc-100 text-center space-y-4">
                                <MapPin size={24} className="mx-auto text-zinc-100" />
                                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-300 leading-relaxed italic">The database is void. Register your first exploration hub above.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Places Management */}
                <div className="lg:col-span-8 animate-fade-up">
                    {selectedCity ? (
                        <div className="space-y-10">
                            <div className="flex items-center gap-4 mb-2">
                                <span className="w-12 h-[1px] bg-zinc-200"></span>
                                <span className="text-[10px] font-black uppercase tracking-[0.5em] text-[#10b981]">{selectedCity} Inventory</span>
                            </div>

                            <div className="p-10 rounded-[3rem] bg-zinc-50 border border-zinc-100 space-y-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-300 ml-4 italic">Append Encounter</label>
                                    <div className="flex gap-4">
                                        <input 
                                            type="text"
                                            value={newPlace}
                                            onChange={(e) => setNewPlace(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && addPlace()}
                                            disabled={actionLoading === 'place-op'}
                                            className="flex-1 bg-white border border-zinc-100 p-5 rounded-3xl outline-none focus:ring-4 focus:ring-black/5 transition-all text-sm font-bold shadow-sm placeholder:text-zinc-200 disabled:opacity-50"
                                            placeholder="Experience Name (e.g. Whale Watching)"
                                        />
                                        <button 
                                            onClick={addPlace}
                                            disabled={!newPlace || actionLoading === 'place-op'}
                                            className="px-10 bg-black text-white rounded-3xl text-[10px] font-bold uppercase tracking-widest hover:bg-[#10b981] transition-all flex items-center gap-3 shadow-xl shadow-black/10 active:scale-95 disabled:opacity-50"
                                        >
                                            {actionLoading === 'place-op' ? <RefreshCw className="animate-spin" size={16} /> : <Plus size={16} />} 
                                            Add Gem
                                        </button>
                                    </div>
                                    <p className="text-[9px] font-bold text-zinc-400 italic ml-4 leading-relaxed">
                                        * Each "Gem" is persisted to the database immediately upon clicking Add.
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {recommendations[selectedCity].map(place => (
                                        <div 
                                            key={place}
                                            className="flex items-center justify-between p-6 bg-white border border-zinc-100 rounded-2xl group hover:shadow-lg transition-all"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-2 h-2 rounded-full bg-zinc-100 group-hover:bg-[#10b981] transition-colors"></div>
                                                <span className="text-xs font-bold uppercase tracking-widest text-zinc-600 group-hover:text-black">{place}</span>
                                            </div>
                                            <button 
                                                onClick={() => removePlace(selectedCity, place)}
                                                disabled={actionLoading === `place-del-${place}`}
                                                className="opacity-0 group-hover:opacity-100 p-2 text-zinc-300 hover:text-rose-500 transition-all disabled:opacity-50"
                                            >
                                                {actionLoading === `place-del-${place}` ? <RefreshCw className="animate-spin" size={14} /> : <Trash2 size={16} />}
                                            </button>
                                        </div>
                                    ))}
                                    {recommendations[selectedCity].length === 0 && (
                                        <div className="col-span-full py-20 text-center border-2 border-dashed border-zinc-100 rounded-[2rem] flex flex-col items-center gap-4">
                                            <MapPin size={32} className="text-zinc-100" />
                                            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-300 italic">No encounters logged for this hub yet.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="p-8 rounded-[2rem] bg-zinc-900 text-white border border-zinc-800 text-[10px] font-bold uppercase tracking-[0.4em] flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <Sparkles size={18} className="text-[#10b981]" />
                                    <span>Changes are live and visible to travelers instantly.</span>
                                </div>
                                <div className="flex items-center gap-2 text-zinc-500">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                    <span className="text-[8px]">Encrypted Stream</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center p-20 text-center space-y-8 bg-zinc-50 border border-dashed border-zinc-100 rounded-[4rem]">
                            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-zinc-100 animate-bounce">
                                <MapPin size={40} />
                            </div>
                            <div className="max-w-xs">
                                <h3 className="text-xl font-bold tracking-tight text-zinc-300">No Hub Selected</h3>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-300 mt-2 italic">Select a hub from the operational inventory to manage encounters.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RecommendationManagement;

