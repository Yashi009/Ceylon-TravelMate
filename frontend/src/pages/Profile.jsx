import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Shield, MapPin, Briefcase, Edit2, Check, X, Loader2, Camera, Plus, Trash2, Globe, Sparkles, Fingerprint, Info } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import { auth } from '../lib/firebase';

const Profile = () => {
    const { user, setUser, loading } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});
    const [languages, setLanguages] = useState([]);
    const [isSaving, setIsSaving] = useState(false);
    const [imageUploading, setImageUploading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    if (loading) return (
        <div className="min-h-screen bg-green-100 flex items-center justify-center">
            <div className="flex flex-col items-center gap-6">
                <div className="w-16 h-16 border-4 border-zinc-100 border-t-[#10b981] rounded-full animate-spin"></div>
                <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400">Syncing Identity</p>
            </div>
        </div>
    );
    if (!user) return <Navigate to="/login" />;

    const { profile } = user;

    const calculateCompletion = () => {
        let fields = ['name', 'email', 'phone', 'country', 'profilePicture'];
        if (user.role === 'guide') fields.push('experienceLevel', 'languagesSpoken');
        let filled = 0;
        fields.forEach(field => {
            if (field === 'languagesSpoken') {
                if (profile?.[field] && profile[field].length > 0) filled++;
            } else if (profile?.[field]) filled++;
        });
        return Math.round((filled / fields.length) * 100);
    };

    const completionPercentage = calculateCompletion();

    const handleEditToggle = () => {
        if (!isEditing) {
            setFormData({
                name: profile?.name || '',
                phone: profile?.phone || '',
                country: profile?.country || '',
                experienceLevel: profile?.experienceLevel || '',
            });
            const existingLangs = profile?.languagesSpoken || [];
            if (existingLangs.length > 0 && typeof existingLangs[0] === 'string') {
                setLanguages(existingLangs.map(lang => ({ language: lang, level: 'Native' })));
            } else {
                setLanguages(existingLangs);
            }
        }
        setIsEditing(!isEditing);
        setError('');
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleAddLanguage = () => setLanguages([...languages, { language: '', level: 'Intermediate' }]);
    const handleLanguageChange = (index, field, value) => {
        const updated = [...languages];
        updated[index][field] = value;
        setLanguages(updated);
    };
    const handleRemoveLanguage = (index) => setLanguages(languages.filter((_, i) => i !== index));

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setImageUploading(true);
        setError('');
        const photoData = new FormData();
        photoData.append('image', file);
        try {
            const token = await auth.currentUser.getIdToken();
            const res = await axios.put('/api/users/profile-pic', photoData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUser(prev => ({
                ...prev,
                profile: { ...prev.profile, profilePicture: res.data.imageUrl }
            }));
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || 'Failed to upload profile picture.');
        } finally {
            setImageUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        setError('');
        if (user.role === 'guide') {
            const hasEmptyLanguage = languages.some(l => !l.language || (typeof l.language === 'string' && l.language.trim() === ''));
            if (hasEmptyLanguage) {
                setError('Language name cannot be empty.');
                setIsSaving(false);
                return;
            }
        }
        try {
            const token = await auth.currentUser.getIdToken();
            const payload = {
                ...formData,
                ...(user.role === 'guide' ? { languagesSpoken: languages } : {})
            };
            const res = await axios.put('/api/users/profile', payload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUser(prev => ({
                ...prev,
                profile: { ...prev.profile, ...res.data.updatedProfile }
            }));
            setIsEditing(false);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.error || 'Failed to update profile');
        } finally {
            setIsSaving(false);
        }
    };

    const inputClass = "w-full bg-white border-none rounded-2xl py-5 px-8 text-black placeholder:text-zinc-400 focus:ring-2 focus:ring-[#10b981]/10 transition-all font-light shadow-sm mb-2";

    return (
        <div className="min-h-screen bg-green-100 text-black font-sans selection:bg-zinc-800 selection:text-white pt-32 pb-32">
            <div className="max-w-7xl mx-auto px-6">

                {/* --- HEADER & ACTIONS --- */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-12 mb-20 animate-fade-up">
                    <div className="space-y-4">
                        <div className="flex items-center gap-4">
                            <span className="w-12 h-[1px] bg-zinc-200"></span>
                            <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981]">Identity Verification</span>
                        </div>
                        <h1 className="text-5xl md:text-7xl font-medium tracking-tighter leading-none">
                            Personal <br />
                            <span className="italic underline decoration-zinc-100 underline-offset-8">Dossier</span>
                        </h1>
                    </div>

                    <div className="flex items-center gap-4">
                        {!isEditing ? (
                            <button
                                onClick={handleEditToggle}
                                className="inline-flex items-center gap-4 px-10 py-5 bg-black text-white font-bold rounded-3xl text-[10px] uppercase tracking-widest hover:bg-zinc-800 border border-black shadow-xl transition-all"
                            >
                                <Edit2 size={16} /> Edit Profile
                            </button>
                        ) : (
                            <div className="flex gap-4">
                                <button
                                    onClick={handleEditToggle}
                                    className="px-8 py-5 bg-zinc-50 border border-zinc-100 text-[10px] font-bold uppercase tracking-widest rounded-3xl hover:bg-white transition-all"
                                >
                                    Discard
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="px-10 py-5 bg-[#10b981] text-white font-bold rounded-3xl text-[10px] uppercase tracking-widest hover:bg-[#0d9488] shadow-xl shadow-[#10b981]/20 transition-all flex items-center gap-3"
                                >
                                    {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                                    Save Record
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {error && (
                    <div className="mb-12 p-6 rounded-3xl bg-red-50 text-red-600 text-[11px] font-bold uppercase tracking-widest border border-red-100 animate-fade-up">
                         {error}
                    </div>
                )}

                {/* --- ANALYTICS BAR --- */}
                <div className="mb-20 p-10 rounded-[3rem] bg-zinc-50 border border-zinc-100 shadow-2xl shadow-black/5 flex flex-col md:flex-row items-center gap-12 animate-fade-up" style={{ animationDelay: '0.1s' }}>
                    <div className="flex-1 space-y-4 w-full">
                        <div className="flex justify-between items-end px-2">
                            <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-zinc-400">Completion Integrity</p>
                            <span className="text-3xl font-medium tracking-tighter text-[#10b981]">{completionPercentage}%</span>
                        </div>
                        <div className="h-2 bg-white rounded-full overflow-hidden border border-zinc-100">
                            <div 
                                className="h-full bg-[#10b981] transition-all duration-1000 ease-out"
                                style={{ width: `${completionPercentage}%` }}
                            />
                        </div>
                    </div>
                    <div className="shrink-0">
                        {completionPercentage === 100 ? (
                            <div className="flex items-center gap-4 text-[#10b981]">
                                <Shield size={24} />
                                <p className="text-[10px] font-bold uppercase tracking-widest max-w-[200px]">Optimal performance enabled across network.</p>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4 text-zinc-400">
                                <Info size={24} />
                                <p className="text-[10px] font-bold uppercase tracking-widest max-w-[200px]">Complete records to unlock elite curator capabilities.</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    {/* --- AVATAR CARD --- */}
                    <div className="lg:col-span-4 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                        <div className="p-10 rounded-[3.5rem] bg-zinc-50 border border-zinc-100 flex flex-col items-center group relative overflow-hidden shadow-2xl shadow-black/5">
                            <div className="absolute top-0 right-0 p-8 text-zinc-100 pointer-events-none -rotate-45">
                                <Fingerprint size={120} />
                            </div>
                            
                            <div className="relative mb-10">
                                <div className="w-48 h-48 rounded-[3rem] bg-white border-8 border-white overflow-hidden shadow-inner grayscale hover:grayscale-0 transition-all duration-1000">
                                    {imageUploading ? (
                                        <div className="w-full h-full flex items-center justify-center bg-zinc-50">
                                            <Loader2 size={32} className="text-[#10b981] animate-spin" />
                                        </div>
                                    ) : profile?.profilePicture ? (
                                        <img 
                                            src={profile.profilePicture} 
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-zinc-50">
                                            <User size={64} className="text-zinc-200" />
                                        </div>
                                    )}
                                </div>
                                {!imageUploading && (
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="absolute bottom-2 right-2 w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center hover:bg-[#10b981] transition-all shadow-xl"
                                    >
                                        <Camera size={20} />
                                    </button>
                                )}
                                <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
                            </div>

                            <div className="text-center space-y-2">
                                {isEditing ? (
                                    <input 
                                        name="name" 
                                        value={formData.name} 
                                        onChange={handleChange} 
                                        className="bg-white border-zinc-100 rounded-xl px-4 py-3 text-center text-xl font-medium focus:ring-1 focus:ring-[#10b981]" 
                                    />
                                ) : (
                                    <h2 className="text-3xl font-medium tracking-tight mb-2">{profile?.name || 'Nomadic Explorer'}</h2>
                                )}
                                <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#10b981] bg-[#10b981]/5 px-6 py-2 rounded-full border border-[#10b981]/10">{user.role}</p>
                            </div>
                        </div>
                    </div>

                    {/* --- FIELDS GRID --- */}
                    <div className="lg:col-span-8 space-y-12 animate-fade-up" style={{ animationDelay: '0.3s' }}>
                        
                        {/* --- BASIC INFO --- */}
                        <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-2xl shadow-black/5">
                            <div className="flex items-center gap-4 mb-12">
                                <Mail size={18} className="text-zinc-300" />
                                <h3 className="text-3xl font-medium tracking-tight">Access Logistics</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Communication Node</label>
                                    <div className="bg-white/50 border border-zinc-50 rounded-2xl py-5 px-8 text-black/40 font-light flex items-center gap-4 cursor-not-allowed">
                                        <Shield size={14} /> {profile?.email || user.email}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Secure Line</label>
                                    <input 
                                        name="phone" 
                                        value={isEditing ? formData.phone : (profile?.phone || 'Not initialized')} 
                                        disabled={!isEditing}
                                        onChange={handleChange}
                                        placeholder="+94 ..."
                                        className={inputClass}
                                    />
                                </div>

                                <div className="space-y-4 md:col-span-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Primary Jurisdiction (Country)</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-200" size={18} />
                                        <input 
                                            name="country" 
                                            value={isEditing ? formData.country : (profile?.country || 'Pending Localization')} 
                                            disabled={!isEditing}
                                            onChange={handleChange}
                                            className={`${inputClass} pl-16`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* --- PROFESSIONAL ROLE (FOR GUIDES) --- */}
                        {user.role === 'guide' && (
                            <div className="p-10 md:p-16 rounded-[4rem] bg-zinc-50/50 border border-zinc-100 shadow-2xl shadow-black/5">
                                <div className="flex items-center gap-4 mb-12">
                                    <Briefcase size={18} className="text-zinc-300" />
                                    <h3 className="text-3xl font-medium tracking-tight">Curator Certification</h3>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
                                    <div className="space-y-6">
                                        <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Authorization Status</label>
                                        <div className="flex items-center gap-4 p-8 rounded-[2.5rem] bg-white border border-zinc-50 shadow-sm relative overflow-hidden group">
                                            <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${profile?.verificationStatus === 'verified' ? 'bg-[#10b981] text-white' : 'bg-zinc-100 text-zinc-300'}`}>
                                                <Shield size={24} />
                                            </div>
                                            <div>
                                                <p className="font-medium text-xl capitalize">{profile?.verificationStatus || 'Pending'}</p>
                                                <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 mt-1">Managed Verification</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <label className="text-[10px] font-bold uppercase tracking-widest ml-4 text-zinc-400">Service Tenure</label>
                                        {isEditing ? (
                                            <select 
                                                name="experienceLevel" 
                                                value={formData.experienceLevel} 
                                                onChange={handleChange} 
                                                className={`${inputClass} appearance-none cursor-pointer`}
                                            >
                                                <option value="" disabled>Select Level</option>
                                                <option>Beginner (0-2 years)</option>
                                                <option>Intermediate (3-5 years)</option>
                                                <option>Expert (5+ years)</option>
                                            </select>
                                        ) : (
                                            <div className="px-8 py-5 bg-white rounded-2xl border border-zinc-50 text-xl font-medium tracking-tight">{profile?.experienceLevel || 'Unspecified'}</div>
                                        )}
                                    </div>
                                </div>

                                <div className="border-t border-zinc-100 pt-16">
                                    <div className="flex items-center justify-between mb-10">
                                        <h4 className="text-[11px] font-bold uppercase tracking-[0.3em] text-zinc-300">Linguistic Capabilities</h4>
                                        {isEditing && (
                                            <button onClick={handleAddLanguage} className="bg-black text-white px-6 py-2 rounded-full text-[9px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all">Add Capability</button>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {isEditing ? (
                                            languages.map((item, index) => (
                                                <div key={index} className="flex gap-4 p-6 bg-white rounded-[2rem] border border-zinc-100 animate-fade-up shadow-sm">
                                                    <div className="flex-1 space-y-4">
                                                        <input 
                                                            placeholder="English" 
                                                            value={item.language || ''} 
                                                            onChange={(e) => handleLanguageChange(index, 'language', e.target.value)}
                                                            className="w-full bg-zinc-50 rounded-xl px-4 py-2 text-sm font-medium border-none focus:ring-1 focus:ring-[#10b981]" 
                                                        />
                                                        <select 
                                                            value={item.level || 'Intermediate'} 
                                                            onChange={(e) => handleLanguageChange(index, 'level', e.target.value)}
                                                            className="w-full bg-zinc-50 rounded-xl px-3 py-1 text-[10px] font-bold uppercase tracking-widest border-none focus:ring-1 focus:ring-[#10b981]"
                                                        >
                                                            <option>Basic</option>
                                                            <option>Intermediate</option>
                                                            <option>Fluent</option>
                                                            <option>Native</option>
                                                        </select>
                                                    </div>
                                                    <button onClick={() => handleRemoveLanguage(index)} className="text-zinc-200 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                                                </div>
                                            ))
                                        ) : (
                                            (profile?.languagesSpoken || []).map((lang, idx) => (
                                                <div key={idx} className="flex items-center gap-6 p-8 bg-white rounded-[2.5rem] border border-zinc-50 shadow-sm">
                                                    <div className="w-12 h-12 rounded-2xl bg-zinc-50 flex items-center justify-center text-[#10b981]"><Globe size={24} /></div>
                                                    <div>
                                                        <p className="font-medium text-xl leading-none mb-1">{typeof lang === 'string' ? lang : lang.language}</p>
                                                        <p className="text-[9px] font-bold uppercase tracking-widest text-zinc-400">{typeof lang === 'string' ? 'Managed' : lang.level} Mastery</p>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Profile;
