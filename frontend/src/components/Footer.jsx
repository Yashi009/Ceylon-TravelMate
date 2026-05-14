import React from 'react';
import { Link } from 'react-router-dom';
import { Star, MapPin } from 'lucide-react';
import avatar from '../assets/images/local_guide_avatar.png';

const Footer = () => {
    return (
        <footer className="bg-black text-white pt-16 md:pt-24 pb-12 md:pb-16 px-6 md:px-12 font-inter">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-12 md:gap-16 mb-16 md:mb-28">

                {/* --- Left Column: Subscription --- */}
                <div className="flex-1 max-w-sm">
                    <p className="text-white/80 text-sm mb-8 leading-relaxed font-light">
                        Subscribe to learn about our latest news, updates, and adventures.
                    </p>
                    <div className="space-y-4">
                        <input
                            type="text"
                            placeholder="Your First Name"
                            className="w-full bg-[#141414] border-none rounded-2xl py-[18px] px-6 text-sm placeholder:text-zinc-600 text-white focus:outline-none focus:ring-1 focus:ring-white/20 transition-all font-light"
                        />
                        <input
                            type="email"
                            placeholder="Your Email"
                            className="w-full bg-[#141414] border-none rounded-2xl py-[18px] px-6 text-sm placeholder:text-zinc-600 text-white focus:outline-none focus:ring-1 focus:ring-white/20 transition-all font-light"
                        />
                        <input
                            type="text"
                            placeholder="Zip Code"
                            className="w-full bg-[#141414] border-none rounded-2xl py-[18px] px-6 text-sm placeholder:text-zinc-600 text-white focus:outline-none focus:ring-1 focus:ring-white/20 transition-all font-light"
                        />
                        <button className="w-full bg-white text-black font-bold rounded-full py-[18px] mt-2 hover:bg-zinc-200 transition-all duration-300">
                            Subscribe
                        </button>
                    </div>
                </div>

                {/* --- Right Column: Testimonial --- */}
                <div className="flex-[1.5]">
                    <div className="flex items-center gap-2 mb-10">
                        <div className="flex gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} size={15} fill="white" stroke="white" />
                            ))}
                        </div>
                        <span className="text-sm font-medium tracking-tight">5/5 on Google</span>
                    </div>

                    <h2 className="text-2xl md:text-3xl lg:text-4xl font-sans font-medium leading-[1.15] mb-10 md:mb-14 tracking-tight">
                        Any visitor must visit to this city to see this town's beauty and feel the ancient culture & never forget to short visit to kandy view point.
                    </h2>

                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full overflow-hidden grayscale hover:grayscale-0 transition-all duration-500">
                            <img src={avatar} alt="Wasana Rathnayaka" className="w-full h-full object-cover" />
                        </div>
                        <div>
                            <p className="font-semibold text-base mb-0.5">Wasana Rathnayaka</p>
                            <div className="flex items-center gap-1.5 text-white/40 text-[10px] uppercase tracking-[0.2em] font-bold">
                                <MapPin size={12} className="rotate-[-20deg] text-white/60" />
                                <span>Local Guide</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- Bottom Links Section --- */}
            <div className="max-w-7xl mx-auto pt-12 md:pt-20 border-t border-white/10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
                    <div>
                        <h4 className="text-zinc-500 uppercase tracking-[0.2em] text-[10px] font-bold mb-8">Packages</h4>
                        <ul className="space-y-4">
                            <li><Link to="/packagecatalog?type=cultural" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Cultural</Link></li>
                            <li><Link to="/packagecatalog?type=romantic" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Romantic</Link></li>
                            <li><Link to="/packagecatalog?type=adventure" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Adventure</Link></li>
                            <li><Link to="/packagecatalog?type=education" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Education</Link></li>
                            <li><Link to="/packagecatalog" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">All Packages</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-zinc-500 uppercase tracking-[0.2em] text-[10px] font-bold mb-8">Sites</h4>
                        <ul className="space-y-4">
                            <li><Link to="/sites/galle" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Galle</Link></li>
                            <li><Link to="/sites/colombo" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Colombo</Link></li>
                            <li><Link to="/sites/unawatuna" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Unawatuna</Link></li>
                            <li><Link to="/sites/adams-peak" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Adam's Peak</Link></li>
                            <li><Link to="/sites/temple-of-the-tooth" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Temple of the Tooth</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-zinc-500 uppercase tracking-[0.2em] text-[10px] font-bold mb-8">Policies</h4>
                        <ul className="space-y-4">
                            <li><Link to="/privacy" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Privacy Policy</Link></li>
                            <li><Link to="/return" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Return & Refund Policy</Link></li>
                            <li><Link to="/terms" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Terms & Conditions</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-zinc-500 uppercase tracking-[0.2em] text-[10px] font-bold mb-8">Traffic Tours</h4>
                        <ul className="space-y-4">
                            <li><Link to="/faq" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">FAQ</Link></li>
                            <li><Link to="/service" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Service</Link></li>
                            <li><Link to="/contact" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Contact</Link></li>
                            <li><Link to="/resources" className="text-zinc-100 hover:text-white transition-colors font-light text-[13px]">Resources</Link></li>
                        </ul>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
