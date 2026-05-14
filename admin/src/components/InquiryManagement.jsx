import React, { useState, useEffect } from 'react';
import { Mail, RefreshCw, Info, Calendar, User, MessageSquare, ArrowRight, Eye, DollarSign, X, ShieldCheck } from 'lucide-react';
import { auth } from '../lib/firebase';

const InquiryManagement = () => {
    const [inquiries, setInquiries] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInquiries();
    }, []);

    const fetchInquiries = async () => {
        try {
            const user = auth.currentUser;
            if (!user) return;
            const token = await user.getIdToken();
            const res = await fetch('/api/inquiries', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setInquiries(data);
            }
        } catch (error) {
            console.error("Error fetching inquiries:", error);
        } finally {
            setLoading(false);
        }
    };

    const [selectedInquiry, setSelectedInquiry] = useState(null);
    const [selectedUserProfile, setSelectedUserProfile] = useState(null);
    const [quotePrice, setQuotePrice] = useState('');
    const [adminMessage, setAdminMessage] = useState('');
    const [suggestedDuration, setSuggestedDuration] = useState('');
    const [updating, setUpdating] = useState(false);

    const fetchUserProfile = async (email) => {
        try {
            const user = auth.currentUser;
            const token = await user.getIdToken();
            const res = await fetch(`/api/users/by-email?email=${email}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setSelectedUserProfile(await res.json());
            else setSelectedUserProfile(null);
        } catch (error) { console.error(error); }
    };

    const handleSelectInquiry = (inq) => {
        setSelectedInquiry(inq);
        setQuotePrice(inq.quotedPrice || '');
        setAdminMessage(inq.adminMessage || '');
        setSuggestedDuration(inq.suggestedDetails?.duration || inq.details?.duration || '');
        fetchUserProfile(inq.email);
    };

    const handleSendQuote = async () => {
        if (!quotePrice) return;
        setUpdating(true);
        try {
            const user = auth.currentUser;
            const token = await user.getIdToken();
            const res = await fetch(`/api/inquiries/${selectedInquiry.id}`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ 
                    status: 'quoted', 
                    quotedPrice: quotePrice,
                    adminMessage: adminMessage,
                    suggestedDetails: {
                        duration: suggestedDuration || selectedInquiry.details?.duration
                    }
                })
            });
            if (res.ok) {
                fetchInquiries();
                setSelectedInquiry(null);
                setQuotePrice('');
                setAdminMessage('');
                setSuggestedDuration('');
            }
        } catch (error) { console.error(error); }
        finally { setUpdating(false); }
    };

    if (loading) return (
        <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-20 flex flex-col items-center justify-center h-full">
            <RefreshCw className="animate-spin text-black mb-4" size={32} />
            <p className="text-sm text-zinc-400 font-medium uppercase tracking-[0.2em]">Fetching Traveler Inquiries...</p>
        </div>
    );

    return (
        <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-8 flex flex-col h-full animate-fade-in font-sans">
            {/* Header */}
            <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-black text-white flex items-center justify-center shadow-lg shadow-black/10">
                        <Mail size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-black">Traveler Inquiries</h2>
                        <p className="text-xs text-zinc-400 font-medium tracking-wide italic">Manage consultation requests and platform feedback.</p>
                    </div>
                </div>
                <button 
                    onClick={fetchInquiries}
                    className="bg-black text-white px-8 py-3 rounded-full text-[11px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all flex items-center gap-3 shadow-xl shadow-black/10"
                >
                    <RefreshCw size={14} />
                    Refresh Feed
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left whitespace-nowrap">
                    <thead>
                        <tr className="border-b border-zinc-100 text-[9px] text-zinc-400 font-black uppercase tracking-[0.2em]">
                            <th className="pb-6 px-4">Traveler</th>
                            <th className="pb-6 px-4">Subject</th>
                            <th className="pb-6 px-4">Message Clip</th>
                            <th className="pb-6 px-4">Date Received</th>
                            <th className="pb-6 px-4 text-right text-zinc-200">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-50">
                        {inquiries.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="py-24 text-center">
                                    <div className="flex flex-col items-center gap-3 text-zinc-200">
                                        <MessageSquare size={48} />
                                        <p className="text-[10px] font-bold uppercase tracking-[0.4em]">No Active Inquiries</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            inquiries.map((inq) => (
                                <tr key={inq.id} className="group hover:bg-zinc-50 transition-colors">
                                    <td className="py-6 px-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center font-bold text-[10px] text-black border border-zinc-200 uppercase">
                                                {inq.firstName?.[0]}{inq.lastName?.[0]}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-black">{inq.firstName} {inq.lastName}</div>
                                                <div className="text-[10px] text-zinc-400 font-medium lowercase italic">{inq.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-6 px-4">
                                        <div className="flex flex-col gap-1.5 items-start">
                                            <div className="text-[10px] font-bold uppercase tracking-widest text-[#10b981] bg-[#10b981]/5 border border-[#10b981]/10 px-4 py-1.5 rounded-full inline-block">
                                                {inq.subject}
                                            </div>
                                            {inq.type === 'custom_package_builder' && (
                                                <div className="text-[8px] font-black uppercase tracking-[0.2em] text-zinc-400 bg-zinc-50 border border-zinc-100 px-3 py-1 rounded-full flex items-center gap-1.5">
                                                    <div className="w-1 h-1 rounded-full bg-black animate-pulse"></div>
                                                    Custom Journey
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="py-6 px-4">
                                        <p className="text-xs text-zinc-500 font-medium line-clamp-1 max-w-[240px] italic">"{inq.message}"</p>
                                    </td>
                                    <td className="py-6 px-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                                        {new Date(inq.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td className="py-6 px-4 text-right">
                                        <div className="flex items-center justify-end gap-3">
                                            {inq.status === 'quoted' && (
                                                <span className="text-[8px] font-black uppercase tracking-widest text-[#10b981] bg-[#10b981]/10 px-3 py-1 rounded-full border border-[#10b981]/20">
                                                    Quoted: ${inq.quotedPrice}
                                                </span>
                                            )}
                                            <button 
                                                onClick={() => handleSelectInquiry(inq)}
                                                className="w-10 h-10 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-300 hover:text-black hover:bg-zinc-100 transition-all border border-zinc-100"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Quote / Details Modal */}
            {selectedInquiry && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="bg-white rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto relative p-12 md:p-16 custom-scrollbar shadow-2xl">
                        <button onClick={() => { setSelectedInquiry(null); setSelectedUserProfile(null); }} className="absolute top-8 right-8 text-black/20 hover:text-black transition-colors">
                            <X size={24} />
                        </button>

                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16 border-b border-zinc-50 pb-12">
                            <div className="flex items-center gap-6">
                                <div className="w-20 h-20 rounded-full bg-zinc-100 flex items-center justify-center border-2 border-white shadow-xl overflow-hidden grayscale">
                                    {selectedUserProfile?.profilePicture ? (
                                        <img src={selectedUserProfile.profilePicture} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-xl font-black text-zinc-300">{selectedInquiry.firstName?.[0]}{selectedInquiry.lastName?.[0]}</span>
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-3xl font-bold tracking-tight mb-1">{selectedInquiry.firstName} {selectedInquiry.lastName}</h3>
                                    <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981]">Authenticated Traveler</p>
                                </div>
                            </div>
                            <div className="flex flex-col md:items-end">
                                <p className="text-[10px] uppercase font-black tracking-widest text-zinc-300 mb-2">Subject Context</p>
                                <span className="bg-black text-white px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest">{selectedInquiry.subject}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                            <div className="space-y-8">
                                <div className="p-8 rounded-[2rem] bg-zinc-50 border border-zinc-100">
                                    <h4 className="text-[10px] uppercase font-black tracking-widest text-zinc-400 mb-6">Journey Blueprint</h4>
                                    <div className="space-y-4">
                                        {selectedInquiry.details ? (
                                            <>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <p className="text-[9px] font-bold text-zinc-300 uppercase underline decoration-zinc-100 underline-offset-4 mb-1">Destinations</p>
                                                        <p className="text-xs font-bold">{selectedInquiry.details.locations?.join(', ')}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[9px] font-bold text-zinc-300 uppercase underline decoration-zinc-100 underline-offset-4 mb-1">Duration</p>
                                                        <p className="text-xs font-bold">{selectedInquiry.details.duration} Days</p>
                                                    </div>
                                                </div>
                                                <div className="pt-4 border-t border-zinc-100 grid grid-cols-3 gap-4">
                                                    <div className="text-center">
                                                        <p className="text-[8px] uppercase font-bold text-zinc-300">Living</p>
                                                        <p className="text-[10px] font-black uppercase text-black">{selectedInquiry.details.accommodation}</p>
                                                    </div>
                                                    <div className="text-center border-x border-zinc-100">
                                                        <p className="text-[8px] uppercase font-bold text-zinc-300">Movement</p>
                                                        <p className="text-[10px] font-black uppercase text-black">{selectedInquiry.details.vehicle}</p>
                                                    </div>
                                                    <div className="text-center">
                                                        <p className="text-[8px] uppercase font-bold text-zinc-300">Culinary</p>
                                                        <p className="text-[10px] font-black uppercase text-black">{selectedInquiry.details.culinary}</p>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <p className="text-sm font-medium italic text-zinc-400">No detailed blueprint available.</p>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-zinc-400 ml-2">Traveler Message</label>
                                    <div className="p-6 bg-zinc-50 rounded-[2rem] border-l-4 border-black border-zinc-100 italic text-sm text-zinc-600 leading-relaxed">
                                        "{selectedInquiry.message}"
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-10">
                                <div className="space-y-4">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-zinc-400 ml-2">Pricing Matrix (USD)</label>
                                    <div className="relative">
                                        <DollarSign size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-300" />
                                        <input 
                                            type="number" 
                                            value={quotePrice}
                                            onChange={(e) => setQuotePrice(e.target.value)}
                                            className="w-full h-16 bg-zinc-50 border border-zinc-100 rounded-3xl pl-16 pr-8 text-xl font-bold focus:bg-white focus:ring-4 focus:ring-black/5 outline-none transition-all placeholder:text-zinc-200"
                                            placeholder="Enter total quote..."
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-zinc-400 ml-2">Suggested Duration (Days)</label>
                                    <div className="relative">
                                        <Calendar size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-300" />
                                        <input 
                                            type="number" 
                                            value={suggestedDuration}
                                            onChange={(e) => setSuggestedDuration(e.target.value)}
                                            className="w-full h-16 bg-zinc-50 border border-zinc-100 rounded-3xl pl-16 pr-8 text-xl font-bold focus:bg-white focus:ring-4 focus:ring-black/5 outline-none transition-all placeholder:text-zinc-200"
                                            placeholder="Suggest days..."
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] uppercase font-black tracking-widest text-zinc-400 ml-2">Message to Traveler</label>
                                    <textarea 
                                        value={adminMessage}
                                        onChange={(e) => setAdminMessage(e.target.value)}
                                        placeholder="Explain changes/conflicts..."
                                        className="w-full h-32 bg-zinc-50 border border-zinc-100 rounded-3xl p-6 text-sm font-medium focus:bg-white focus:ring-4 focus:ring-black/5 outline-none transition-all resize-none placeholder:text-zinc-200"
                                    />
                                </div>

                                <button 
                                    onClick={handleSendQuote}
                                    disabled={updating || !quotePrice}
                                    className="h-16 bg-black text-white font-bold text-[11px] uppercase tracking-[0.3em] rounded-3xl flex items-center justify-center gap-4 hover:bg-zinc-800 disabled:opacity-50 transition-all shadow-2xl shadow-black/10 active:scale-[0.98]"
                                >
                                    {updating ? <RefreshCw className="animate-spin" size={16} /> : <Mail size={16} />}
                                    Dispatch Quote
                                </button>

                                <div className="mt-auto p-6 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 text-[10px] font-bold uppercase tracking-widest flex items-center gap-3">
                                    <ShieldCheck size={16} />
                                    Quotes and suggestions are sent to the traveler's sanctuary instantly.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="mt-12 p-6 rounded-2xl bg-zinc-50/50 border border-zinc-100/50 text-center flex items-center justify-center gap-3 animate-fade-in" style={{ animationDelay: '0.4s' }}>
                <Info size={14} className="text-zinc-400" />
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
                    Consultation protocol: Priority response within 24 hours.
                </p>
            </div>
        </div>
    );
};

export default InquiryManagement;
