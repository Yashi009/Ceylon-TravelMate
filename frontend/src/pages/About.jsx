import React from 'react';
import { Globe, Leaf, Compass, ShieldCheck, Clock, MapPin, ArrowRight } from 'lucide-react';
import dancer from '../assets/images/b2.jpg';
import stiltFishermen from '../assets/images/stilt-fishermen.png';
import sigiriya from '../assets/images/sigiriya.png';
import hero from '../assets/images/hero.png';
import tourClassic from '../assets/images/tour-classic.png';

const About = () => {
    return (
        <div className="min-h-screen bg-green-100 text-black font-sans  selection:text-white pt-20">

            {/* --- HERO SECTION --- (Inspiration 1) */}
            <section className="relative h-[80vh] flex flex-col items-center justify-center text-center overflow-hidden px-6">
                {/* Subtle Background Watermark/Illustration Link */}
                <div className="absolute inset-0 z-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                    <img src={dancer} alt="Background Watermark" className="w-[800px] grayscale" />
                </div>

                <div className="relative z-10 max-w-5xl mx-auto animate-fade-up">
                    <h1 className="text-5xl md:text-8xl font-medium tracking-tight leading-[1.05] mb-8 text-black">
                        Refreshingly <br />
                        <span className="relative inline-block text-[#10b981]">
                            Sri Lanka

                        </span>
                    </h1>

                    <p className="text-zinc-500 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto mb-16 font-light">
                        Where every journey feels like a new discovery, blending nature, culture, and adventure in the heart of the island.
                    </p>

                    {/* Ayubowan Sinhala Branding */}
                    <div className="flex flex-col items-center gap-4 animate-fade-up" style={{ animationDelay: '0.3s' }}>
                        <span className="text-4xl md:text-7xl font-medium text-[#10b981] tracking-[0.1em]">ආයුබෝවන්</span>
                        <span className="text-2xl md:text-4xl font-light text-zinc-900 tracking-[0.2em] uppercase">Ayubowan</span>
                    </div>
                </div>

                {/* Scroll Indicator */}
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-30">
                    <div className="w-[1px] h-8 "></div>
                </div>
            </section>

            {/* --- CORE GALLERY SECTION --- (Inspiration 2) */}
            <section className="py-24 px-6 md:px-12">
                <div className="max-w-8xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
                        {/* Image Card 1 */}
                        <div className="relative aspect-[3/4] rounded-[3rem] overflow-hidden group shadow-2xl shadow-black/5 animate-fade-up">
                            <img
                                src={sigiriya}
                                alt="Heritage"
                                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-[3s] ease-out"
                            />
                            <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end h-full">
                                <span className="text-white/40 text-[10px] uppercase tracking-[0.4em] font-bold mb-2">Heritage</span>
                                <h4 className="text-white text-2xl font-medium tracking-tight">Ancient Wisdom</h4>
                            </div>
                        </div>

                        {/* Image Card 2 */}
                        <div className="relative aspect-[3/4] rounded-[3rem] overflow-hidden group shadow-2xl shadow-black/5 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                            <img
                                src={stiltFishermen}
                                alt="Tradition"
                                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-[3s] ease-out"
                            />
                            <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end h-full">
                                <span className="text-white/40 text-[10px] uppercase tracking-[0.4em] font-bold mb-2">Lifestyle</span>
                                <h4 className="text-white text-2xl font-medium tracking-tight">Timeless Connection</h4>
                            </div>
                        </div>

                        {/* Image Card 3 */}
                        <div className="relative aspect-[3/4] rounded-[3rem] overflow-hidden group shadow-2xl shadow-black/5 animate-fade-up" style={{ animationDelay: '0.4s' }}>
                            <img
                                src={dancer}
                                alt="Culture"
                                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-[3s] ease-out"
                            />
                            <div className="absolute inset-x-0 bottom-0 p-10 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end h-full">
                                <span className="text-white/40 text-[10px] uppercase tracking-[0.4em] font-bold mb-2">Artistry</span>
                                <h4 className="text-white text-2xl font-medium tracking-tight">Rhythm of the Soul</h4>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- PHILOSOPHY SECTION --- */}
            <section className="py-32 px-6 md:px-12  border-y border-zinc-100">
                <div className="max-w-4xl mx-auto text-center">
                    <div className="flex items-center justify-center gap-4 mb-12">
                        <span className="w-12 h-[1px] bg-zinc-200"></span>
                        <span className="text-[11px] font-bold uppercase tracking-[0.4em] text-zinc-400">Our Identity</span>
                        <span className="w-12 h-[1px] bg-zinc-200"></span>
                    </div>
                    <h2 className="text-4xl md:text-6xl font-medium tracking-tighter text-black mb-12 leading-[1.1]">
                        Transforming travels <br /> into transformations.
                    </h2>
                    <p className="text-zinc-500 text-xl md:text-2xl leading-relaxed font-light mb-16 italic">
                        "Ceylon TravelMate was founded on a simple belief: that travel should move you. Not just from one place to another, but from one state of mind to a higher sense of wonder."
                    </p>
                </div>
            </section>

            {/* --- SERVICE CARDS --- (Inspiration 3) */}
            <section className="py-32 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-24">
                        <h3 className="text-4xl md:text-5xl font-medium tracking-tight text-black mb-6">
                            What We <span className="underline decoration-zinc-200 underline-offset-8">Bring</span> to You
                        </h3>
                    </div>

                    <div className="space-y-12">
                        {/* Service Card 1 */}
                        <div className="flex flex-col md:flex-row items-center gap-10 p-10 md:p-12 rounded-[2.5rem] bg-[#ecf5f9] border border-zinc-100 hover:shadow-2xl hover:shadow-black/5 transition-all duration-700 group">
                            <div className="w-full md:w-[280px] aspect-[4/3] rounded-[1.5rem] overflow-hidden shrink-0 shadow-lg shadow-black/5">
                                <img src={tourClassic} alt="Explore" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
                            </div>
                            <div className="flex flex-col gap-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-white text-[#10b981] shadow-sm">
                                        <Leaf size={24} />
                                    </div>
                                    <h4 className="text-3xl font-medium tracking-tight">Explore Without Limits</h4>
                                </div>
                                <p className="text-zinc-500 text-lg leading-relaxed font-light">
                                    Let the roads of Sri Lanka lead you to hidden treasures, from misty mountains to golden beaches, as we create journeys that touch your heart and soul.
                                </p>
                                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-black group-hover:text-[#10b981] transition-colors">
                                    Discover More <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform duration-500" />
                                </div>
                            </div>
                        </div>

                        {/* Service Card 2 */}
                        <div className="flex flex-col md:flex-row items-center gap-10 p-10 md:p-12 rounded-[2.5rem] bg-[#ecf5f9] border border-zinc-100 hover:shadow-2xl hover:shadow-black/5 transition-all duration-700 group">
                            <div className="w-full md:w-[280px] aspect-[4/3] rounded-[1.5rem] overflow-hidden shrink-0 shadow-lg shadow-black/5">
                                <img src={hero} alt="Guides" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
                            </div>
                            <div className="flex flex-col gap-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-white text-[#10b981] shadow-sm">
                                        <Globe size={24} />
                                    </div>
                                    <h4 className="text-3xl font-medium tracking-tight">Guided by Stories</h4>
                                </div>
                                <p className="text-zinc-500 text-lg leading-relaxed font-light">
                                    Travel with experienced local curators who reveal the soul of the island—where every temple tells a story, and every forest is alive with nature.
                                </p>
                                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-black group-hover:text-[#10b981] transition-colors">
                                    Meet Our Guides <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform duration-500" />
                                </div>
                            </div>
                        </div>

                        {/* Service Card 3 */}
                        <div className="flex flex-col md:flex-row items-center gap-10 p-10 md:p-12 rounded-[2.5rem] bg-[#ecf5f9] border border-zinc-100 hover:shadow-2xl hover:shadow-black/5 transition-all duration-700 group">
                            <div className="w-full md:w-[280px] aspect-[4/3] rounded-[1.5rem] overflow-hidden shrink-0 shadow-lg shadow-black/5">
                                <img src={sigiriya} alt="Safety" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
                            </div>
                            <div className="flex flex-col gap-6">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 rounded-xl bg-white text-[#10b981] shadow-sm">
                                        <ShieldCheck size={24} />
                                    </div>
                                    <h4 className="text-3xl font-medium tracking-tight">Secure Expeditions</h4>
                                </div>
                                <p className="text-zinc-500 text-lg leading-relaxed font-light">
                                    Every detail of your trip is managed by our 24/7 concierge, ensuring your adventure is as safe as it is breathtaking.
                                </p>
                                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-black group-hover:text-[#10b981] transition-colors">
                                    Learn About Safety <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform duration-500" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- FINAL STATS SECTION --- (Balanced with Footer) */}
            <section className="pt-32 pb-24 px-6 md:px-12 bg-black text-white border-t border-white/5">
                <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-x-12 gap-y-16 text-center">
                    <div className="space-y-4 animate-fade-up">
                        <span className="text-5xl md:text-7xl font-medium tracking-tighter text-white">12+</span>
                        <p className="text-zinc-500 text-[10px] uppercase tracking-[0.3em] font-bold">Years Experience</p>
                    </div>
                    <div className="space-y-4 animate-fade-up" style={{ animationDelay: '0.1s' }}>
                        <span className="text-5xl md:text-7xl font-medium tracking-tighter text-white">50k</span>
                        <p className="text-zinc-500 text-[10px] uppercase tracking-[0.3em] font-bold">Happy Travelers</p>
                    </div>
                    <div className="space-y-4 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                        <span className="text-5xl md:text-7xl font-medium tracking-tighter text-white">100%</span>
                        <p className="text-zinc-500 text-[10px] uppercase tracking-[0.3em] font-bold">Local Curated</p>
                    </div>
                    <div className="space-y-4 animate-fade-up" style={{ animationDelay: '0.3s' }}>
                        <span className="text-5xl md:text-7xl font-medium tracking-tighter text-white">4.9</span>
                        <p className="text-zinc-500 text-[10px] uppercase tracking-[0.3em] font-bold">Average Score</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default About;
