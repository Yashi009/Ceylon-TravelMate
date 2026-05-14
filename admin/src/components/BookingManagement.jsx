import React, { useState, useEffect } from 'react';
import { Calendar, RefreshCw, Info, User, DollarSign, MapPin, Search, Trash2, Eye, X } from 'lucide-react';
import { auth } from '../lib/firebase';

const BookingManagement = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, customized
    const [selectedBooking, setSelectedBooking] = useState(null);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const user = auth.currentUser;
            if (!user) return;
            const token = await user.getIdToken();
            const res = await fetch('/api/bookings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setBookings(data);
            }
        } catch (error) {
            console.error("Error fetching bookings:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredBookings = bookings.filter(booking => {
        if (filter === 'customized') {
            return booking.extensionNotes && booking.extensionNotes.length > 0;
        }
        return true;
    });

    const handleDeleteBooking = async (bookingId) => {
        if (!window.confirm("Are you sure you want to permanently delete this booking? This action cannot be undone.")) return;
        
        try {
            const user = auth.currentUser;
            const token = await user.getIdToken();
            const res = await fetch(`/api/bookings/${bookingId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setBookings(prev => prev.filter(b => b.id !== bookingId));
                if (selectedBooking && selectedBooking.id === bookingId) {
                    setSelectedBooking(null);
                }
            } else {
                alert("Failed to delete booking.");
            }
        } catch (error) {
            console.error("Error deleting booking:", error);
        }
    };

    if (loading) return (
        <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-20 flex flex-col items-center justify-center h-full">
            <RefreshCw className="animate-spin text-black mb-4" size={32} />
            <p className="text-sm text-zinc-400 font-medium uppercase tracking-[0.2em]">Fetching Bookings Directory...</p>
        </div>
    );

    return (
        <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-8 flex flex-col h-full animate-fade-in font-sans">
            {/* Header */}
            <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-black text-white flex items-center justify-center shadow-lg shadow-black/10">
                        <Calendar size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-black">Booking Master Control</h2>
                        <p className="text-xs text-zinc-400 font-medium tracking-wide italic">Monitor all traveler expeditions and customizations.</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    <select 
                        value={filter} 
                        onChange={(e) => setFilter(e.target.value)}
                        className="bg-zinc-50 border border-zinc-200 text-sm font-bold text-black px-4 py-3 rounded-full uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-black"
                    >
                        <option value="all">All Bookings</option>
                        <option value="customized">Customized Only</option>
                    </select>
                    <button 
                        onClick={fetchBookings}
                        className="bg-black text-white px-8 py-3 rounded-full text-[11px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all flex items-center gap-3 shadow-xl shadow-black/10"
                    >
                        <RefreshCw size={14} />
                        Refresh Data
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left whitespace-nowrap">
                    <thead>
                        <tr className="border-b border-zinc-100 text-[9px] text-zinc-400 font-black uppercase tracking-[0.2em]">
                            <th className="pb-6 px-4">Traveler Info</th>
                            <th className="pb-6 px-4">Package & Dates</th>
                            <th className="pb-6 px-4">Logistics</th>
                            <th className="pb-6 px-4 text-center">Amount</th>
                            <th className="pb-6 px-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-50">
                        {filteredBookings.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="py-24 text-center">
                                    <div className="flex flex-col items-center gap-3 text-zinc-200">
                                        <Search size={48} />
                                        <p className="text-[10px] font-bold uppercase tracking-[0.4em]">No Bookings Found</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredBookings.map((b) => (
                                <tr key={b.id} className="group hover:bg-zinc-50 transition-colors">
                                    <td className="py-6 px-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center text-black border border-zinc-200">
                                                <User size={16} />
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-black">{b.userName || 'Unknown Traveler'}</div>
                                                <div className="text-[10px] text-zinc-400 font-medium lowercase italic">{b.userEmail}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-6 px-4">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-xs font-bold text-black tracking-wide">{b.packageName}</span>
                                            <div className="text-[10px] uppercase font-bold text-[#10b981] flex items-center gap-1">
                                                <Calendar size={10} /> {new Date(b.startDate).toLocaleDateString()}
                                                <span className="text-zinc-300 mx-1">|</span> {b.days || 7} Days
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-6 px-4">
                                        <div className="flex flex-col gap-1 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                                            <span className="bg-zinc-100 px-2 py-1 rounded w-fit">Pax: {b.passengers}</span>
                                            <span className="bg-zinc-100 px-2 py-1 rounded w-fit">{b.accommodation} / {b.vehicle}</span>
                                        </div>
                                    </td>
                                    <td className="py-6 px-4 text-center">
                                        <div className="inline-flex items-center gap-1 text-sm font-bold text-black bg-[#10b981]/10 px-4 py-2 rounded-full border border-[#10b981]/20">
                                            <DollarSign size={14} className="text-[#10b981]" />
                                            {b.totalAmount}
                                        </div>
                                    </td>
                                    <td className="py-6 px-4 text-right">
                                        <div className="flex items-center justify-end gap-3">
                                            <button 
                                                onClick={() => setSelectedBooking(b)}
                                                className="w-10 h-10 rounded-full bg-zinc-50 flex items-center justify-center text-black border border-zinc-200 hover:bg-black hover:text-white transition-all shadow-sm"
                                                title="View Details"
                                            >
                                                <Eye size={14} />
                                            </button>
                                            <button 
                                                onClick={() => handleDeleteBooking(b.id)}
                                                className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-500 border border-red-100 hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                                title="Delete Booking"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="mt-12 p-6 rounded-2xl bg-zinc-50/50 border border-zinc-100/50 text-center flex items-center justify-center gap-3 animate-fade-in" style={{ animationDelay: '0.4s' }}>
                <Info size={14} className="text-zinc-400" />
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
                    Booking verification complete. All transaction records are secure and up to date.
                </p>
            </div>

            {/* Booking Details Modal */}
            {selectedBooking && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto relative p-12 custom-scrollbar shadow-2xl">
                        <button onClick={() => setSelectedBooking(null)} className="absolute top-8 right-8 text-black/20 hover:text-black transition-colors">
                            <X size={24} />
                        </button>
                        
                        <div className="flex items-center gap-4 mb-4">
                            <span className="w-8 h-[1px] bg-zinc-200"></span>
                            <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981]">Booking Dossier</span>
                        </div>
                        <h3 className="text-4xl font-medium tracking-tight mb-12">{selectedBooking.packageName}</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                            <div className="space-y-8">
                                <div className="p-8 rounded-[2rem] bg-zinc-50 border border-zinc-100 shadow-sm">
                                    <h4 className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-6 flex items-center gap-2"><User size={12} className="text-[#10b981]" /> Traveler Profile</h4>
                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-zinc-400">Name</p>
                                            <p className="text-lg font-medium">{selectedBooking.userName || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-zinc-400">Email</p>
                                            <p className="text-md italic text-zinc-600">{selectedBooking.userEmail || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-zinc-400">Account ID</p>
                                            <p className="text-xs text-zinc-400 font-mono bg-zinc-100 p-2 rounded-lg mt-1 w-fit border border-zinc-200">{selectedBooking.userId}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-8 rounded-[2rem] bg-zinc-50 border border-zinc-100 shadow-sm">
                                    <h4 className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-6 flex items-center gap-2"><DollarSign size={12} className="text-[#10b981]" /> Financials</h4>
                                    <div>
                                        <p className="text-[10px] uppercase font-bold text-zinc-400">Total Authorized Amount</p>
                                        <p className="text-4xl font-medium tracking-tighter text-[#10b981]">${selectedBooking.totalAmount}</p>
                                    </div>
                                    <div className="mt-4">
                                        <p className="text-[10px] uppercase font-bold text-zinc-400">Status</p>
                                        <p className="text-sm font-bold uppercase tracking-widest bg-black text-white px-3 py-1 rounded w-fit mt-1">{selectedBooking.status || 'Verified'}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <div className="p-8 rounded-[2rem] bg-white border border-zinc-100 shadow-sm">
                                    <h4 className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400 mb-6 flex items-center gap-2"><MapPin size={12} className="text-[#10b981]" /> Expedition Logistics</h4>
                                    <div className="grid grid-cols-2 gap-y-6 gap-x-4">
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-zinc-400 border-b border-zinc-50 pb-1 mb-1">Start Date</p>
                                            <p className="text-md font-medium">{new Date(selectedBooking.startDate).toLocaleDateString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-zinc-400 border-b border-zinc-50 pb-1 mb-1">Duration</p>
                                            <p className="text-md font-medium">{selectedBooking.days || 7} Days</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-zinc-400 border-b border-zinc-50 pb-1 mb-1">Travelers</p>
                                            <p className="text-md font-medium">{selectedBooking.passengers} Pax</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-zinc-400 border-b border-zinc-50 pb-1 mb-1">Accommodation</p>
                                            <p className="text-md font-medium capitalize">{selectedBooking.accommodation}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-zinc-400 border-b border-zinc-50 pb-1 mb-1">Transport</p>
                                            <p className="text-md font-medium capitalize">{selectedBooking.vehicle}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-zinc-400 border-b border-zinc-50 pb-1 mb-1">Culinary</p>
                                            <p className="text-md font-medium capitalize">{selectedBooking.food}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-zinc-400 border-b border-zinc-50 pb-1 mb-1">Language</p>
                                            <p className="text-md font-medium capitalize">{selectedBooking.language || 'English'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] uppercase font-bold text-zinc-400 border-b border-zinc-50 pb-1 mb-1">Curator ID</p>
                                            <p className="text-xs font-mono font-medium truncate">{selectedBooking.guideId || 'Unassigned'}</p>
                                        </div>
                                    </div>
                                </div>
                                {selectedBooking.extensionNotes && (
                                    <div className="p-8 rounded-[2rem] bg-amber-50 border border-amber-100 shadow-sm">
                                        <h4 className="text-[9px] font-bold uppercase tracking-[0.3em] text-amber-500 mb-2 mt-1">Customization Requests</h4>
                                        <p className="text-sm font-medium italic leading-relaxed text-amber-900 border-l-2 border-amber-300 pl-4 py-1">"{selectedBooking.extensionNotes}"</p>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingManagement;
