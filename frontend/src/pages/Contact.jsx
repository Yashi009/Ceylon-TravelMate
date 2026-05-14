import React, { useState } from 'react';
import { Mail, Phone, Clock, MapPin, Send, Instagram, Twitter, Facebook, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import sigiriya from '../assets/images/sigiriya.png';
import ella from '../assets/images/ella.png';
import mirissa from '../assets/images/mirissa.png';

const Contact = () => {
    const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', subject: '', message: '' });
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [resMsg, setResMsg] = useState('');

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        try {
            const res = await fetch('/api/inquiries', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                setStatus('success');
                setResMsg(data.message);
                setFormData({ firstName: '', lastName: '', email: '', subject: '', message: '' });
            } else {
                setStatus('error');
                alert(data.error || 'Submission failed');
            }
        } catch (error) {
            setStatus('error');
            console.error('Contact error:', error);
        }
    };

    return (
        <div className="min-h-screen bg-green-100 text-black font-sans selection:bg-zinc-800 selection:text-white pt-20">

            {/* --- LET'S CONNECT SECTION --- (Inspiration 1) */}
            <section className="py-24 px-6 md:px-12 lg:px-24">
                <div className="max-w-8xl mx-auto flex flex-col lg:flex-row gap-24">

                    {/* Left side: Contact Info */}
                    <div className="lg:w-5/12 animate-fade-up">
                        <h1 className="text-6xl md:text-8xl font-medium tracking-tighter leading-none mb-20 text-black">
                            Let's <br /> Connect
                        </h1>

                        <div className="space-y-16">
                            <div>
                                <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400 mb-4">Email Address</h4>
                                <a href="mailto:traffictours@companyname.com" className="text-2xl md:text-3xl font-medium text-[#10b981] hover:underline decoration-zinc-200 underline-offset-8">
                                    traffictours@companyname.com
                                </a>
                            </div>

                            <div>
                                <h4 className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400 mb-4">Working Hours</h4>
                                <p className="text-xl md:text-2xl font-light text-zinc-600 leading-relaxed">
                                    Mon — Sat, 8:00 AM — 5:00 PM (SLT) <br />
                                    <span className="text-zinc-400">UTC +5:30</span>
                                </p>
                            </div>

                            <div className="pt-8 flex gap-8">
                                <a href="#" className="w-12 h-12 rounded-full border border-zinc-100 flex items-center justify-center text-zinc-400 hover:text-black hover:border-black transition-all duration-500">
                                    <Instagram size={20} />
                                </a>
                                <a href="#" className="w-12 h-12 rounded-full border border-zinc-100 flex items-center justify-center text-zinc-400 hover:text-black hover:border-black transition-all duration-500">
                                    <Twitter size={20} />
                                </a>
                                <a href="#" className="w-12 h-12 rounded-full border border-zinc-100 flex items-center justify-center text-zinc-400 hover:text-black hover:border-black transition-all duration-500">
                                    <Facebook size={20} />
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Right side: Modern Form */}
                    <div className="lg:w-7/12 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                        {status === 'success' ? (
                            <div className="bg-zinc-50/50 p-16 rounded-[4rem] border border-[#10b981]/10 flex flex-col items-center justify-center text-center space-y-8 h-full shadow-2xl shadow-black/5 animate-fade-up">
                                <div className="w-24 h-24 rounded-[2rem] bg-[#10b981]/10 flex items-center justify-center text-[#10b981]">
                                    <CheckCircle2 size={48} />
                                </div>
                                <div className="space-y-3">
                                    <h3 className="text-4xl font-medium tracking-tight">Consultation Logged</h3>
                                    <p className="text-zinc-500 font-light text-xl leading-relaxed max-w-sm mx-auto">{resMsg}</p>
                                </div>
                                <button onClick={() => setStatus('idle')} className="text-[10px] font-bold uppercase tracking-widest text-[#10b981] underline decoration-[#10b981]/20 underline-offset-8">Send another inquiry</button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-zinc-50/50 p-10 md:p-16 rounded-[4rem] border border-zinc-100 shadow-2xl shadow-black/5">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-bold uppercase tracking-widest ml-4">First Name</label>
                                    <input required name="firstName" value={formData.firstName} onChange={handleChange} type="text" placeholder="Enter your first name" className="w-full bg-zinc-100 border-none rounded-2xl py-5 px-8 text-black placeholder:text-zinc-400 focus:ring-2 focus:ring-[#10b981]/20 transition-all font-light" />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-bold uppercase tracking-widest ml-4">Last Name</label>
                                    <input required name="lastName" value={formData.lastName} onChange={handleChange} type="text" placeholder="Enter your last name" className="w-full bg-zinc-100 border-none rounded-2xl py-5 px-8 text-black placeholder:text-zinc-400 focus:ring-2 focus:ring-[#10b981]/20 transition-all font-light" />
                                </div>
                                <div className="md:col-span-2 space-y-3">
                                    <label className="text-[10px] font-bold uppercase tracking-widest ml-4">Email Address *</label>
                                    <input required name="email" value={formData.email} onChange={handleChange} type="email" placeholder="Enter your email" className="w-full bg-zinc-100 border-none rounded-2xl py-5 px-8 text-black placeholder:text-zinc-400 focus:ring-2 focus:ring-[#10b981]/20 transition-all font-light" />
                                </div>
                                <div className="md:col-span-2 space-y-3">
                                    <label className="text-[10px] font-bold uppercase tracking-widest ml-4">Subject *</label>
                                    <input required name="subject" value={formData.subject} onChange={handleChange} type="text" placeholder="Enter subject" className="w-full bg-zinc-100 border-none rounded-2xl py-5 px-8 text-black placeholder:text-zinc-400 focus:ring-2 focus:ring-[#10b981]/20 transition-all font-light" />
                                </div>
                                <div className="md:col-span-2 space-y-3">
                                    <label className="text-[10px] font-bold uppercase tracking-widest ml-4">Message *</label>
                                    <textarea required name="message" value={formData.message} onChange={handleChange} rows="6" placeholder="Enter your message" className="w-full bg-zinc-100 border-none rounded-3xl py-6 px-8 text-black placeholder:text-zinc-400 focus:ring-2 focus:ring-[#10b981]/20 transition-all font-light resize-none"></textarea>
                                </div>
                                <div className="md:col-span-2 pt-6">
                                    <button disabled={status === 'loading'} className="w-full bg-[#10b981] hover:bg-[#0d9488] text-white font-bold py-6 rounded-3xl flex items-center justify-center gap-4 transition-all duration-500 shadow-xl shadow-[#10b981]/10 group disabled:opacity-50">
                                        {status === 'loading' ? (
                                            <Loader2 className="animate-spin" size={24} />
                                        ) : (
                                            <>
                                                Send Message
                                                <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </section>

            {/* --- GALLERY SECTION --- (Inspiration 2) */}
            <section className="py-32  border-y border-zinc-100 overflow-hidden">
                <div className="max-w-8xl mx-auto px-6 md:px-12">
                    <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-24 animate-fade-up">
                        <h2 className="text-4xl md:text-6xl font-medium tracking-tighter text-black leading-none">
                            Go to places <br /> you will remember.
                        </h2>
                        <p className="text-zinc-400 text-lg md:text-xl font-light mb-2">
                            Explore the most breathtaking corners <br className="hidden md:block" /> of the pearl of the Indian Ocean.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Place Card 1 */}
                        <div className="group relative aspect-square rounded-[3rem] overflow-hidden shadow-2xl shadow-black/5 animate-fade-up">
                            <img src={ella} alt="Riverstone" className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-[3s]" />
                            <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end h-full">
                                <h4 className="text-white text-xl font-medium tracking-tight translate-y-2 group-hover:translate-y-0 transition-transform duration-700">Mountain Peaks</h4>
                                <span className="text-white/40 text-[10px] uppercase tracking-widest font-bold mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-700">Central Highlands</span>
                            </div>
                        </div>

                        {/* Place Card 2 */}
                        <div className="group relative aspect-square rounded-[3rem] overflow-hidden shadow-2xl shadow-black/5 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                            <img src={sigiriya} alt="Sigiriya" className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-[3s]" />
                            <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end h-full">
                                <h4 className="text-white text-xl font-medium tracking-tight translate-y-2 group-hover:translate-y-0 transition-transform duration-700">Ancient Fortress</h4>
                                <span className="text-white/40 text-[10px] uppercase tracking-widest font-bold mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-700">Cultural Triangle</span>
                            </div>
                        </div>

                        {/* Place Card 3 */}
                        <div className="group relative aspect-square rounded-[3rem] overflow-hidden shadow-2xl shadow-black/5 animate-fade-up" style={{ animationDelay: '0.4s' }}>
                            <img src={mirissa} alt="Mirissa" className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-[3s]" />
                            <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end h-full">
                                <h4 className="text-white text-xl font-medium tracking-tight translate-y-2 group-hover:translate-y-0 transition-transform duration-700">Coastal Dreams</h4>
                                <span className="text-white/40 text-[10px] uppercase tracking-widest font-bold mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-700">Southern Province</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- MAP SECTION --- */}
            <section className="py-32 px-6 md:px-12 relative overflow-hidden">
                <div className="max-w-8xl mx-auto flex flex-col md:flex-row items-center gap-24">
                    <div className="md:w-1/2 animate-fade-up">
                        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-zinc-50 border border-zinc-100 text-[10px] font-bold uppercase tracking-widest text-[#10b981] mb-8">
                            <MapPin size={12} /> Local Atelier
                        </div>
                        <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-black mb-10 leading-tight">
                            Meet us at the heart <br /> of the Promenade.
                        </h2>
                        <div className="space-y-8">
                            <div className="flex gap-6">
                                <div className="p-4 rounded-2xl bg-zinc-50 text-black shrink-0 h-fit">
                                    <MapPin size={24} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold uppercase tracking-widest mb-1 text-zinc-400">Our Address</p>
                                    <p className="text-xl md:text-2xl font-light text-zinc-600">123 Galle Face Promenade, <br /> Colombo 03, Sri Lanka</p>
                                </div>
                            </div>
                            <div className="flex gap-6">
                                <div className="p-4 rounded-2xl bg-zinc-50 text-black shrink-0 h-fit">
                                    <Phone size={24} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold uppercase tracking-widest mb-1 text-zinc-400">Private Line</p>
                                    <p className="text-xl md:text-2xl font-light text-zinc-600">+94 11 234 5678</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="md:w-1/2 w-full aspect-video md:aspect-auto md:h-[600px] rounded-[4rem] overflow-hidden shadow-2xl shadow-black/5 animate-fade-up" style={{ animationDelay: '0.3s' }}>
                        {/* Placeholder for Google Map - Use a themed dark-light image toggle later */}
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d126743.58290458638!2d79.786164!3d6.9218374!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae253d10f7a70ad%3A0x2db2e1b06f32e2e9!2sColombo!5e0!3m2!1sen!2slk!4v1714000000000!5m2!1sen!2slk"
                            width="100%"
                            height="100%"
                            style={{ border: 0, filter: 'grayscale(1) contrast(1.2) opacity(0.8)' }}
                            allowFullScreen=""
                            loading="lazy"
                        ></iframe>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Contact;
