import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, Map, Download, CalendarCheck, ArrowRight, ShieldCheck, Ticket } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';

const PaymentSuccess = () => {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get('session_id');
    const [loading, setLoading] = useState(true);
    const [bookingRef] = useState(`BKG-${Math.random().toString(36).substring(2, 9).toUpperCase()}`);
    const [bookingDetails, setBookingDetails] = useState(null);
    const [isSaved, setIsSaved] = useState(false);
    const statusUpdated = React.useRef(false);

    useEffect(() => {
        const verifyAndSaveBooking = async () => {
            if (!user) return;
            const isExtension = searchParams.get('extension') === 'true';
            
            if (isExtension) {
                const bookingId = searchParams.get('bookingId');
                const additionalDays = searchParams.get('days');
                const additionalCost = searchParams.get('cost');
                const notes = searchParams.get('notes');
                
                if (!isSaved && bookingId) {
                    try {
                        const token = await auth.currentUser?.getIdToken();
                        const res = await fetch(`/api/bookings/extend/${bookingId}`, {
                            method: 'PUT',
                            headers: { 
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({ additionalDays, additionalCost, notes })
                        });
                        if (res.ok) {
                            setIsSaved(true);
                            setBookingDetails({
                                packageName: 'Expedition Extension',
                                startDate: 'Added to existing timeline',
                                passengers: 'Shared',
                                totalCalculated: additionalCost,
                                notes: notes
                            });
                        }
                    } catch (error) { console.error(error); }
                }
                setLoading(false);
                return;
            }


            // Mark inquiry as closed if it exists in the URL
            const inqId = searchParams.get('inquiryId');
            if (inqId && !statusUpdated.current) {
                try {
                    const token = await auth.currentUser?.getIdToken();
                    const res = await fetch(`/api/inquiries/${inqId}`, {
                        method: 'PUT',
                        headers: { 
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}` 
                        },
                        body: JSON.stringify({ status: 'closed' })
                    });
                    if (res.ok) statusUpdated.current = true;
                } catch (e) { console.error("Inquiry update failure", e); }
            }

            const cachedPayload = sessionStorage.getItem('recentBookingPayload');
            if (cachedPayload) {
                const details = JSON.parse(cachedPayload);
                setBookingDetails(details);
                if (!isSaved) {
                    try {
                        const token = await auth.currentUser?.getIdToken();
                        const response = await fetch('/api/bookings', {
                            method: 'POST',
                            headers: { 
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                ...details,
                                userId: user.uid,
                                userEmail: user.email,
                                userName: user.profile?.name || 'Traveler'
                            })
                        });
                        if (response.ok) {
                            setIsSaved(true);
                            sessionStorage.removeItem('recentBookingPayload');
                        }
                    } catch (error) { console.error(error); }
                }
            }
            setTimeout(() => setLoading(false), 2000);
        };
        verifyAndSaveBooking();
    }, [sessionId, user, isSaved, searchParams]);


    if (loading) return (
        <div className="min-h-screen bg-green-100 flex items-center justify-center">
            <div className="flex flex-col items-center gap-8">
                <div className="w-20 h-20 border-4 border-zinc-100 border-t-[#10b981] rounded-full animate-spin"></div>
                <div className="text-center">
                    <h2 className="text-2xl font-medium tracking-tight mb-2">Finalizing Reservation</h2>
                    <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400">Authenticating with Central Bank</p>
                </div>
            </div>
        </div>
    );

    const handleDownloadInvoice = () => {
        try {
            const doc = new jsPDF();
            const greenColor = [16, 185, 129];
            
            // Header Background
            doc.setFillColor(20, 20, 20);
            doc.rect(0, 0, 210, 45, 'F');
            
            // Title
            doc.setFont("helvetica", "bold");
            doc.setFontSize(24);
            doc.setTextColor(255, 255, 255);
            doc.text("CEYLON TRAVELMATE", 15, 20);
            
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.text("Official Booking & Payment Receipt", 15, 30);
            
            // Right Side Header
            doc.setFont("helvetica", "bold");
            doc.setFontSize(16);
            doc.setTextColor(...greenColor);
            doc.text("PAID IN FULL", 195, 20, { align: 'right' });
            
            doc.setFontSize(10);
            doc.setTextColor(200, 200, 200);
            doc.text(`Date: ${new Date().toLocaleDateString()}`, 195, 30, { align: 'right' });
            
            // Booking Reference
            doc.setTextColor(50, 50, 50);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(12);
            doc.text("Booking Reference:", 15, 60);
            doc.setFontSize(14);
            doc.setTextColor(...greenColor);
            doc.text(bookingRef, 60, 60);

            // User Info (from user context)
            doc.setTextColor(50, 50, 50);
            doc.setFontSize(12);
            doc.text("Billed To:", 15, 75);
            doc.setFont("helvetica", "normal");
            doc.text(user?.profile?.name || user?.email || 'Valued Traveler', 15, 82);
            doc.text(user?.email || '', 15, 88);
            
            // Payment Status
            doc.setFont("helvetica", "bold");
            doc.text("Payment Status:", 130, 75);
            doc.setFont("helvetica", "normal");
            doc.text("Successful / Verified Secure", 130, 82);
            
            const isExtension = bookingDetails?.packageName === 'Expedition Extension';

            // Table Data
            let tableRows = [];
            if (isExtension) {
                tableRows = [
                    ['Service', 'Expedition Extension'],
                    ['Additional Days', `${bookingDetails?.days || searchParams.get('days')} Days`],
                    ['Notes', bookingDetails?.notes || 'None']
                ];
            } else {
                tableRows = [
                    ['Expedition Name', bookingDetails?.packageName || 'N/A'],
                    ['Start Date', bookingDetails?.startDate || 'N/A'],
                    ['Duration', `${bookingDetails?.days || 1} Days`],
                    ['Travelers', `${bookingDetails?.passengers || 1} Guests`],
                    ['Accommodation Standard', bookingDetails?.accommodation || 'Standard'],
                    ['Transport Vehicle', bookingDetails?.vehicle || 'Car'],
                    ['Culinary Selection', bookingDetails?.food || 'Local'],
                    ['Preferred Language', bookingDetails?.language || 'English']
                ];
            }

            autoTable(doc, {
                startY: 100,
                head: [['Description', 'Selection Details']],
                body: tableRows,
                theme: 'grid',
                headStyles: { fillColor: [20, 20, 20], textColor: [255, 255, 255], fontStyle: 'bold' },
                alternateRowStyles: { fillColor: [245, 245, 245] },
                styles: { fontSize: 11, cellPadding: 6 },
                columnStyles: { 0: { fontStyle: 'bold', cellWidth: 70 } }
            });

            const finalY = doc.lastAutoTable.finalY || 150;
            
            // Total Amount
            doc.setFillColor(...greenColor);
            doc.rect(120, finalY + 10, 75, 25, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.text("Total Paid:", 125, finalY + 26);
            doc.setFontSize(18);
            doc.text(`$${bookingDetails?.totalCalculated || '0.00'}`, 190, finalY + 27, { align: 'right' });

            // Footer
            doc.setTextColor(150, 150, 150);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.text("Thank you for choosing Ceylon TravelMate. Your bespoke journey is confirmed.", 105, 280, { align: 'center' });

            doc.save(`Ceylon-TravelMate-${bookingRef}.pdf`);
        } catch (e) { alert("PDF Error"); console.error(e); }
    };

    return (
        <div className="min-h-screen bg-green-100 text-black font-sans selection:bg-zinc-800 selection:text-white pt-32 pb-32 overflow-hidden">
            
            {/* --- HERO CELEBRATION --- */}
            <div className="max-w-4xl mx-auto px-6 text-center mb-24 animate-fade-up">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-[2.5rem] bg-[#10b981]/10 text-[#10b981] mb-10">
                    <CheckCircle2 size={48} />
                </div>
                <h1 className="text-5xl md:text-8xl font-medium tracking-tighter text-black mb-8 leading-none">
                    Expedition <br />
                    <span className="italic underline decoration-zinc-100 underline-offset-8 text-[#10b981]">Confirmed</span>
                </h1>
                <p className="text-zinc-500 text-xl font-light max-w-xl mx-auto leading-relaxed">
                    Your bespoke journey through the heart of the island has been successfully reserved. Our curators are initializing your itinerary.
                </p>
            </div>

            <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16">
                
                {/* --- RECEIPT DETAILS --- */}
                <div className="lg:col-span-7 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                    <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-2xl shadow-black/5 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-12 opacity-[0.05] pointer-events-none">
                            <Ticket size={200} />
                        </div>

                        <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-16 border-b border-zinc-100 pb-12">
                            <div>
                                <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400 mb-2">Reference ID</h4>
                                <p className="text-3xl font-medium tracking-tighter">{bookingRef}</p>
                            </div>
                            <div className="md:text-right">
                                <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981] mb-2">Payment Status</h4>
                                <div className="flex items-center md:justify-end gap-2 text-xl font-medium">
                                    <div className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse"></div>
                                    Verified Secure
                                </div>
                            </div>
                        </div>

                        {bookingDetails && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-y-12 gap-x-8 mb-16">
                                <div>
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Package</h4>
                                    <p className="text-lg font-medium">{bookingDetails.packageName}</p>
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Expedition Date</h4>
                                    <p className="text-lg font-medium">{bookingDetails.startDate}</p>
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Duration</h4>
                                    <p className="text-lg font-medium">{bookingDetails.days || searchParams.get('days') || 1} Days</p>
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Travelers</h4>
                                    <p className="text-lg font-medium">{bookingDetails.passengers} Guests</p>
                                </div>
                                {bookingDetails.packageName !== 'Expedition Extension' && (
                                    <>
                                        <div>
                                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Accommodation</h4>
                                            <p className="text-lg font-medium capitalize">{bookingDetails.accommodation}</p>
                                        </div>
                                        <div>
                                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Transport</h4>
                                            <p className="text-lg font-medium capitalize">{bookingDetails.vehicle}</p>
                                        </div>
                                        <div>
                                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Culinary</h4>
                                            <p className="text-lg font-medium capitalize">{bookingDetails.food}</p>
                                        </div>
                                        <div>
                                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Language</h4>
                                            <p className="text-lg font-medium capitalize">{bookingDetails.language}</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        <div className="flex justify-between items-end pt-12 border-t border-zinc-100">
                            <div>
                                <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Total Authorized</h4>
                                <p className="text-5xl font-medium tracking-tighter text-[#10b981]">${bookingDetails?.totalCalculated || '0.00'}</p>
                            </div>
                            <button onClick={handleDownloadInvoice} className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.4em] text-black hover:text-[#10b981] transition-colors group">
                                Download PDF <Download size={16} className="group-hover:-translate-y-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* --- NEXT STEPS --- */}
                <div className="lg:col-span-5 space-y-8 animate-fade-up" style={{ animationDelay: '0.4s' }}>
                    <h3 className="text-2xl font-medium tracking-tight mb-8">Arrival Protocols</h3>
                    
                    <div className="p-8 rounded-[2.5rem] bg-zinc-50 border border-zinc-100 flex gap-6 group hover:shadow-xl transition-all duration-700">
                        <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-[#10b981] shadow-sm">
                            <Map size={24} />
                        </div>
                        <div>
                            <h4 className="font-medium text-lg mb-2">Dynamic Itinerary</h4>
                            <p className="text-zinc-500 font-light leading-relaxed">Access your real-time day-by-day logistics from your private dashboard.</p>
                        </div>
                    </div>

                    <div className="p-8 rounded-[2.5rem] bg-zinc-50 border border-zinc-100 flex gap-6 group hover:shadow-xl transition-all duration-700">
                        <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-[#10b981] shadow-sm">
                            <ShieldCheck size={24} />
                        </div>
                        <div>
                            <h4 className="font-medium text-lg mb-2">Curator Introduction</h4>
                            <p className="text-zinc-500 font-light leading-relaxed">Your assigned local guide will initiate contact via SMS/WhatsApp within 24 hours.</p>
                        </div>
                    </div>

                    <div className="pt-8">
                        <Link to="/user-dashboard" className="w-full bg-black hover:bg-zinc-800 text-white font-bold py-6 rounded-3xl flex items-center justify-center gap-4 transition-all duration-500 group">
                            Enter Dashboard
                            <ArrowRight size={18} className="group-hover:translate-x-2 transition-transform" />
                        </Link>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PaymentSuccess;
