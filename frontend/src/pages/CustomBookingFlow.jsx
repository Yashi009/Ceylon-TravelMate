import { auth } from '../lib/firebase';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Users, Car, Palmtree, UserCheck, CreditCard, ChevronRight, ChevronLeft, CalendarClock, ShieldCheck, Eye, X, CheckCircle2 } from 'lucide-react';

const STEPS = [
    { id: 1, title: 'Confirm Timeline' },
    { id: 2, title: 'Guide Selection' },
    { id: 3, title: 'Review & Pay' }
];

const CustomBookingFlow = () => {
    const { inquiryId } = useParams();
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();
    
    const [inquiry, setInquiry] = useState(null);
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(true);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);

    // Form State
    const [startDate, setStartDate] = useState('');
    const [language, setLanguage] = useState('English');
    const [selectedGuide, setSelectedGuide] = useState(null);
    const [guides, setGuides] = useState([]);

    useEffect(() => {
        const fetchInquiry = async () => {
            try {
                const token = await auth.currentUser?.getIdToken();
                const res = await fetch('/api/inquiries/user', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const myInquiries = await res.json();
                    const found = myInquiries.find(i => i.id === inquiryId);
                    if (found) {
                        setInquiry(found);
                        if (found.details?.startDate) setStartDate(found.details.startDate);
                    }
                }
            } catch (error) {
                console.error("Error fetching inquiry", error);
            } finally {
                setLoading(false);
            }
        };
        fetchInquiry();
    }, [inquiryId]);

    useEffect(() => {
        if (currentStep === 2) {
            const fetchGuides = async () => {
                try {
                    const res = await fetch(`/api/users/guides?language=${language}`);
                    if (res.ok) setGuides(await res.json());
                } catch (e) { console.error(e); }
            };
            setSelectedGuide(null);
            fetchGuides();
        }
    }, [currentStep, language]);

    const handleNext = () => { if (currentStep < 3) setCurrentStep(currentStep + 1); window.scrollTo(0, 0); };
    const handlePrev = () => { if (currentStep > 1) setCurrentStep(currentStep - 1); window.scrollTo(0, 0); };

    const handlePayment = async () => {
        try {
            setIsProcessingPayment(true);
            const token = await auth.currentUser.getIdToken();
            const payload = {
                packageId: 'custom-' + inquiry.id,
                packageName: inquiry.subject,
                totalCalculated: inquiry.quotedPrice,
                passengers: inquiry.details?.guests || 1,
                startDate,
                days: inquiry.suggestedDetails?.duration || inquiry.details?.duration || 7,
                accommodation: inquiry.details?.accommodation || 'luxury',
                vehicle: inquiry.details?.vehicle || 'car',
                food: inquiry.details?.culinary || 'local',
                locations: inquiry.details?.locations || [],
                language,
                guideId: selectedGuide,
                isInquiry: true,
                inquiryId: inquiry.id
            };

            const response = await fetch('/api/payment/create-checkout-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error('Payment initialization failed');
            const data = await response.json();
            if (data.url) {
                sessionStorage.setItem('recentBookingPayload', JSON.stringify(payload));
                window.location.href = data.url;
            }
        } catch (error) {
            console.error(error);
            alert("Payment could not be started.");
            setIsProcessingPayment(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-green-100 flex items-center justify-center">
            <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-4 border-zinc-100 border-t-[#10b981] rounded-full animate-spin"></div>
                <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400">Loading Proposal</p>
            </div>
        </div>
    );

    if (!inquiry) return <div className="min-h-screen bg-green-100 pt-32 text-center text-xl font-medium">Proposal Not Found</div>;

    return (
        <div className="min-h-screen bg-green-100 text-black font-sans pt-24 pb-32">
            <div className="max-w-6xl mx-auto px-6">
                
                <div className="mb-20 animate-fade-up">
                    <div className="flex items-center gap-4 mb-4">
                        <span className="w-12 h-[1px] bg-zinc-200"></span>
                        <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981]">Custom Reservations</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-medium tracking-tighter text-black mb-6">
                        Finalize Your <br />
                        <span className="italic underline decoration-zinc-100 underline-offset-8">Custom</span> Proposal
                    </h1>
                    <p className="text-zinc-400 text-lg font-light">{inquiry.subject} / {inquiry.suggestedDetails?.duration || inquiry.details?.duration || 7} Days Bespoke</p>
                </div>

                <div className="flex flex-wrap gap-8 md:gap-16 mb-24 animate-fade-up">
                    {STEPS.map((step) => (
                        <div key={step.id} className="flex items-center gap-4 shrink-0">
                            <div className={`w-10 h-10 rounded-full border flex items-center justify-center text-[11px] font-bold transition-all duration-500 ${currentStep >= step.id ? 'bg-[#10b981] border-[#10b981] text-white' : 'bg-transparent border-zinc-100 text-zinc-300'}`}>
                                {currentStep > step.id ? <CheckCircle2 size={16} /> : `0${step.id}`}
                            </div>
                            <span className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors duration-500 ${currentStep >= step.id ? 'text-black' : 'text-zinc-300'}`}>
                                {step.title}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    <div className="lg:col-span-8 animate-fade-up">
                        
                        {currentStep === 1 && (
                            <div className="space-y-12">
                                <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-xl">
                                    <h3 className="text-3xl font-medium tracking-tight mb-12 whitespace-nowrap">Timeline Confirmation</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Descent Start Date</label>
                                            <div className="relative">
                                                <CalendarClock className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-300 pointer-events-none" size={20} />
                                                <input 
                                                    type="date" 
                                                    value={startDate}
                                                    onChange={(e) => setStartDate(e.target.value)}
                                                    min={new Date().toISOString().split('T')[0]}
                                                    className="w-full bg-white border-zinc-100 rounded-3xl py-6 pl-16 pr-8 text-lg font-light focus:ring-2 focus:ring-[#10b981]/10 outline-none"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Expedition Conclusion</label>
                                            <div className={`w-full py-6 px-10 rounded-3xl border border-dashed text-lg font-light flex items-center gap-4 ${startDate ? 'bg-[#10b981]/5 border-[#10b981]/20 text-[#10b981]' : 'bg-white border-zinc-100 text-zinc-300'}`}>
                                                {startDate ? (() => {
                                                    const start = new Date(startDate);
                                                    start.setDate(start.getDate() + (inquiry.suggestedDetails?.duration || inquiry.details?.duration || 7) - 1);
                                                    return start.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                                                })() : 'Awaiting initialization'}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {currentStep === 2 && (
                            <div className="space-y-12">
                                <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-xl">
                                    <h3 className="text-3xl font-medium tracking-tight mb-12">Linguistics</h3>
                                    <div className="space-y-4">
                                        <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Preferred Conversation</label>
                                        <select 
                                            value={language}
                                            onChange={(e) => setLanguage(e.target.value)}
                                            className="w-full bg-white border border-zinc-100 rounded-3xl py-6 px-10 text-xl font-light focus:ring-2 focus:ring-[#10b981]/10 outline-none appearance-none cursor-pointer"
                                        >
                                            <option>English</option>
                                            <option>Russian</option>
                                            <option>French</option>
                                            <option>German</option>
                                            <option>Chinese</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-xl">
                                    <h3 className="text-3xl font-medium tracking-tight mb-12">Local Curators</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto max-h-[500px] pr-4 custom-scrollbar">
                                        {guides.length === 0 ? (
                                            <div className="col-span-full py-12 px-10 border-2 border-dashed border-zinc-100 rounded-3xl text-center flex flex-col items-center gap-6">
                                                <UserCheck size={40} className="text-zinc-100" />
                                                <p className="text-zinc-400 font-light text-lg">Platform mapping suggest default curated guide assignment.</p>
                                            </div>
                                        ) : (
                                            guides.map((guide) => (
                                                <div 
                                                    key={guide.id}
                                                    onClick={() => setSelectedGuide(guide.id)}
                                                    className={`p-8 rounded-3xl border-2 transition-all duration-500 cursor-pointer flex items-center gap-6 ${selectedGuide === guide.id ? 'bg-white border-[#10b981] shadow-xl' : 'bg-transparent border-zinc-100'}`}
                                                >
                                                    <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-md grayscale hover:grayscale-0 transition-all duration-500">
                                                        {guide.profilePicture ? <img src={guide.profilePicture} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-zinc-100 flex items-center justify-center text-zinc-300"><UserCheck size={24} /></div>}
                                                    </div>
                                                    <div className="flex-1">
                                                        <h5 className="font-medium text-lg leading-tight mb-1">{guide.name}</h5>
                                                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#10b981]">Rating: {guide.rating} ⭐</p>
                                                    </div>
                                                    {selectedGuide === guide.id && <ShieldCheck className="text-[#10b981]" size={24} />}
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {currentStep === 3 && (
                            <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-xl">
                                <h3 className="text-3xl font-medium tracking-tight mb-12">Proposal Review</h3>
                                <div className="space-y-6">
                                    <div className="flex justify-between items-end pb-6 border-b border-zinc-100">
                                        <div className="space-y-1">
                                            <h5 className="font-medium text-lg">Bespoke Quotation</h5>
                                            <p className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">{inquiry.suggestedDetails?.duration || inquiry.details?.duration || 7} Days / {inquiry.details?.guests} Pax</p>
                                        </div>
                                        <span className="text-2xl font-light">${inquiry.quotedPrice}</span>
                                    </div>
                                    <div className="p-6 bg-white rounded-3xl border border-zinc-100 mt-8">
                                        <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-4">Included Specifications</p>
                                        <ul className="grid grid-cols-2 gap-y-4 gap-x-8">
                                            <li className="text-xs font-medium flex items-center gap-2"><div className="w-1.5 h-1.5 bg-[#10b981] rounded-full"></div> {inquiry.details?.locations?.join(', ')}</li>
                                            <li className="text-xs font-medium flex items-center gap-2 capitalize"><div className="w-1.5 h-1.5 bg-[#10b981] rounded-full"></div> {inquiry.details?.accommodation} Level</li>
                                            <li className="text-xs font-medium flex items-center gap-2 capitalize"><div className="w-1.5 h-1.5 bg-[#10b981] rounded-full"></div> {inquiry.details?.vehicle} Transport</li>
                                            <li className="text-xs font-medium flex items-center gap-2 capitalize"><div className="w-1.5 h-1.5 bg-[#10b981] rounded-full"></div> {inquiry.details?.culinary} Culinary</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                    </div>

                    <div className="lg:col-span-4 animate-fade-up">
                        <div className="p-10 rounded-[3rem] bg-black text-white shadow-2xl sticky top-32">
                            <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-white/40 mb-10">Quoted Statement</h4>
                            
                            <div className="space-y-8 mb-16">
                                <div className="flex justify-between items-start">
                                    <span className="text-white/60 font-light">Custom Quote</span>
                                    <span className="text-xl font-medium">${inquiry.quotedPrice}</span>
                                </div>
                                <div className="pt-8 border-t border-white/10 flex justify-between items-end">
                                    <span className="text-2xl font-medium tracking-tight">Final Amount</span>
                                    <span className="text-5xl font-medium tracking-tighter text-[#10b981]">${inquiry.quotedPrice}</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {currentStep < 3 ? (
                                    <button 
                                        onClick={handleNext}
                                        disabled={currentStep === 1 && startDate === ''}
                                        className="w-full bg-[#10b981] hover:bg-[#0d9488] text-white font-bold py-6 rounded-3xl flex items-center justify-center gap-4 transition-all duration-500 disabled:opacity-30 group"
                                    >
                                        Proceed
                                        <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                    </button>
                                ) : (
                                    <button 
                                        onClick={handlePayment}
                                        disabled={isProcessingPayment}
                                        className="w-full bg-[#10b981] hover:bg-[#0d9488] text-white font-bold py-6 rounded-3xl flex items-center justify-center gap-4 transition-all duration-500 disabled:opacity-30 group"
                                    >
                                        {isProcessingPayment ? 'Securing...' : 'Authenticate & Pay'}
                                        <CreditCard size={18} />
                                    </button>
                                )}
                                
                                <button 
                                    onClick={handlePrev}
                                    className={`w-full py-6 rounded-3xl text-white/40 font-bold uppercase tracking-widest text-[10px] hover:text-white transition-colors ${currentStep === 1 ? 'hidden' : 'block'}`}
                                >
                                    Go Back
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomBookingFlow;
