import React, { useState, useEffect } from 'react';
import { Plus, X, Upload, MapPin, Image as ImageIcon, Loader2, Edit, Trash2, ArrowRight } from 'lucide-react';
import { auth } from '../lib/firebase';

const PackageManagement = () => {
    const [packages, setPackages] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [loading, setLoading] = useState(false);
    const [editId, setEditId] = useState(null);

    const getImageUrl = (url) => {
        if (!url) return '';
        if (url.startsWith('blob:') || url.startsWith('http')) return url;
        const formattedUrl = url.replace(/\\/g, '/');
        return `http://localhost:5007${formattedUrl.startsWith('/') ? '' : '/'}${formattedUrl}`;
    };

    const [formData, setFormData] = useState({
        title: '',
        days: '',
        description: '',
        price: ''
    });
    const [locations, setLocations] = useState([{ name: '', subLocations: [''] }]);
    const [images, setImages] = useState([]);
    const [previewImages, setPreviewImages] = useState([]);

    const fetchPackages = async () => {
        try {
            const res = await fetch('http://localhost:5007/api/packages');
            if (res.ok) {
                const data = await res.json();
                setPackages(data);
            }
        } catch (error) {
            console.error("Error fetching packages:", error);
        }
    };

    useEffect(() => {
        fetchPackages();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleLocationChange = (index, value) => {
        const updatedLocations = [...locations];
        updatedLocations[index].name = value;
        setLocations(updatedLocations);
    };

    const addLocation = () => {
        setLocations([...locations, { name: '', subLocations: [''] }]);
    };

    const removeLocation = (index) => {
        setLocations(locations.filter((_, i) => i !== index));
    };

    const handleSubLocationChange = (locIndex, subIndex, value) => {
        const updatedLocations = [...locations];
        updatedLocations[locIndex].subLocations[subIndex] = value;
        setLocations(updatedLocations);
    };

    const addSubLocation = (locIndex) => {
        const updatedLocations = [...locations];
        if (updatedLocations[locIndex].subLocations.length < 3) {
            updatedLocations[locIndex].subLocations.push('');
            setLocations(updatedLocations);
        }
    };

    const removeSubLocation = (locIndex, subIndex) => {
        const updatedLocations = [...locations];
        updatedLocations[locIndex].subLocations = updatedLocations[locIndex].subLocations.filter((_, i) => i !== subIndex);
        setLocations(updatedLocations);
    };

    const handleImageChange = (e) => {
        if (e.target.files) {
            const filesArray = Array.from(e.target.files);
            const totalImages = [...images, ...filesArray].slice(0, 5);
            setImages(totalImages);
            const previews = totalImages.map(file => URL.createObjectURL(file));
            setPreviewImages(previews);
        }
    };

    const removeImage = (index) => {
        const updatedImages = images.filter((_, i) => i !== index);
        const updatedPreviews = previewImages.filter((_, i) => i !== index);
        setImages(updatedImages);
        setPreviewImages(updatedPreviews);
    };

    const handleEdit = (pkg) => {
        setFormData({
            title: pkg.title || '',
            days: pkg.days || '',
            description: pkg.description || '',
            price: pkg.price || ''
        });
        setLocations(pkg.locations && pkg.locations.length > 0 ? pkg.locations : [{ name: '', subLocations: [''] }]);
        setEditId(pkg.id);
        setPreviewImages(pkg.images || []);
        setImages([]);
        setIsAdding(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this package?")) return;
        try {
            const token = await auth.currentUser?.getIdToken();
            const res = await fetch(`http://localhost:5007/api/packages/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) fetchPackages();
        } catch (error) { console.error(error); }
    };

    const resetForm = () => {
        setIsAdding(false);
        setEditId(null);
        setFormData({ title: '', days: '', description: '', price: '' });
        setLocations([{ name: '', subLocations: [''] }]);
        setImages([]);
        setPreviewImages([]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = await auth.currentUser?.getIdToken();
            const data = new FormData();
            data.append('title', formData.title);
            data.append('days', formData.days);
            data.append('description', formData.description);
            data.append('price', formData.price);
            
            // Filter out empty locations and sub-locations
            const filteredLocations = locations
                .filter(loc => loc.name.trim() !== '')
                .map(loc => ({
                    name: loc.name,
                    subLocations: loc.subLocations.filter(sub => sub.trim() !== '')
                }));
            
            data.append('locations', JSON.stringify(filteredLocations));
            images.forEach(img => data.append('images', img));

            const url = editId ? `http://localhost:5007/api/packages/${editId}` : 'http://localhost:5007/api/packages';
            const method = editId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method: method,
                headers: { 'Authorization': `Bearer ${token}` },
                body: data
            });

            if (res.ok) {
                resetForm();
                fetchPackages();
            }
        } catch (error) { console.error(error); }
        finally { setLoading(false); }
    };

    return (
        <div className="bg-white border border-zinc-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] rounded-[2rem] p-8 md:p-10 flex flex-col h-full animate-fade-in font-sans">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-8">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-black text-white flex items-center justify-center shadow-2xl shadow-black/20 group hover:scale-105 transition-transform duration-500">
                        <MapPin size={30} className="group-hover:animate-pulse" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-extrabold tracking-tight text-black flex items-center gap-2">
                           <span className="text-gradient">Package Management</span>
                        </h2>
                        <p className="text-sm text-zinc-400 font-medium tracking-wide mt-1">Design and oversee your signature travel experiences.</p>
                    </div>
                </div>
                {!isAdding && (
                    <button
                        onClick={() => { resetForm(); setIsAdding(true); }}
                        className="h-14 px-10 bg-black hover:bg-zinc-800 text-white rounded-2xl font-bold text-xs uppercase tracking-[0.2em] flex items-center gap-4 transition-all shadow-2xl shadow-black/10 hover:shadow-black/20 hover:-translate-y-1 active:scale-95"
                    >
                        <Plus size={18} strokeWidth={3} />
                        Add New Package
                    </button>
                )}
            </div>

            {/* Content Grid */}
                    <div className="flex-1 overflow-x-auto custom-scrollbar">
                        <table className="w-full text-left whitespace-nowrap min-w-[1000px]">
                            <thead>
                                <tr className="border-b border-zinc-100 text-[10px] text-zinc-400 font-black uppercase tracking-[0.2em]">
                                    <th className="pb-6 px-4">Itinerary Header</th>
                                    <th className="pb-6 px-4">Duration</th>
                                    <th className="pb-6 px-4">Price Point</th>
                                    <th className="pb-6 px-4">Destinations & Highlights</th>
                                    <th className="pb-6 px-4 text-right">Management Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-50">
                                {packages.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="py-32 text-center bg-zinc-50/30 rounded-3xl">
                                            <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                                <MapPin size={32} className="text-zinc-300" />
                                            </div>
                                            <p className="text-sm font-bold text-zinc-400 uppercase tracking-widest">No signature packages found</p>
                                        </td>
                                    </tr>
                                ) : (
                                    packages.map((pkg) => (
                                        <tr key={pkg.id} className="group hover:bg-zinc-50 transition-colors">
                                            <td className="py-6 px-4">
                                                <div className="flex items-center gap-5">
                                                    <div className="w-16 h-12 rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0 shadow-sm">
                                                        {pkg.images && pkg.images.length > 0 ? (
                                                            <img src={getImageUrl(pkg.images[0])} alt={pkg.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-zinc-300">
                                                                <ImageIcon size={20} />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-bold text-black group-hover:text-blue-600 transition-colors uppercase tracking-tight">{pkg.title}</div>
                                                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] mt-1">Package ID: {pkg.id.substring(0, 8)}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-6 px-4">
                                                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-50 border border-zinc-100 rounded-lg text-[10px] font-bold text-black uppercase italic tracking-widest">
                                                    <ArrowRight size={10} className="text-zinc-400" />
                                                    {pkg.days} Days
                                                </div>
                                            </td>
                                            <td className="py-6 px-4">
                                                <div className="text-sm font-black text-black">
                                                    <span className="text-[10px] text-zinc-400 font-medium mr-1 uppercase">USD</span>
                                                    ${pkg.price?.toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="py-6 px-4">
                                                <div className="flex flex-wrap gap-2 max-w-[320px]">
                                                    {pkg.locations?.slice(0, 5).map((loc, i) => (
                                                        <span key={i} className="text-[10px] font-black uppercase tracking-widest text-zinc-600 bg-white border border-zinc-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm">
                                                            <MapPin size={10} className="text-[#10b981]" />
                                                            {loc.name}
                                                        </span>
                                                    ))}
                                                    {pkg.locations?.length > 5 && (
                                                        <span className="text-[9px] font-bold text-zinc-300 uppercase tracking-widest p-1.5 italic">
                                                            +{pkg.locations.length - 5} more
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="py-6 px-4 text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <button 
                                                        onClick={() => handleEdit(pkg)}
                                                        className="w-10 h-10 flex items-center justify-center bg-white border border-zinc-100 rounded-xl text-zinc-400 hover:text-black hover:border-black hover:shadow-xl transition-all"
                                                        title="Edit Package"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDelete(pkg.id)}
                                                        className="w-10 h-10 flex items-center justify-center bg-white border border-zinc-100 rounded-xl text-zinc-300 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-100 transition-all"
                                                        title="Delete Package"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

            {/* Upsert Modal */}
            {isAdding && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-fade-in font-sans">
                    <div className="bg-white rounded-[2.5rem] p-8 md:p-14 relative w-full max-w-5xl max-h-[92vh] overflow-y-auto custom-scrollbar shadow-[0_40px_100px_-20px_rgba(0,0,0,0.2)] animate-fade-up">
                        <button 
                            onClick={resetForm} 
                            className="absolute top-10 right-10 w-12 h-12 rounded-full bg-zinc-50 text-zinc-400 hover:text-black hover:bg-zinc-100 transition-all flex items-center justify-center border border-zinc-100 group"
                        >
                            <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                        </button>

                        <div className="mb-12">
                            <div className="w-14 h-14 bg-black text-white rounded-2xl flex items-center justify-center mb-6 shadow-xl">
                                {editId ? <Edit size={24} /> : <Plus size={24} />}
                            </div>
                            <h3 className="text-4xl font-black tracking-tighter text-black mb-3">
                                {editId ? 'Refine Package' : 'Craft New Journey'}
                            </h3>
                            <p className="text-base font-medium text-zinc-400 italic">Curate the perfect itinerary for your travelers.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-12">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                <div className="space-y-3">
                                    <label className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-500 ml-1">Itinerary Title</label>
                                    <input required type="text" name="title" value={formData.title} onChange={handleChange} className="w-full h-16 bg-zinc-50 border border-zinc-100 rounded-2xl px-6 text-sm font-semibold text-black focus:ring-4 focus:ring-black/5 focus:bg-white outline-none transition-all placeholder:text-zinc-300" placeholder="e.g. Whispers of the Hill Country" />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-500 ml-1">Journey Duration</label>
                                    <div className="relative">
                                        <input required type="number" name="days" value={formData.days} onChange={handleChange} className="w-full h-16 bg-zinc-50 border border-zinc-100 rounded-2xl px-6 text-sm font-semibold text-black focus:ring-4 focus:ring-black/5 focus:bg-white outline-none transition-all placeholder:text-zinc-300 px-12" placeholder="7" />
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5 flex items-center justify-center">
                                            <span className="text-xs font-bold uppercase">D</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-500 ml-1">Price Point (USD)</label>
                                    <div className="relative">
                                        <input required type="number" name="price" value={formData.price} onChange={handleChange} className="w-full h-16 bg-zinc-50 border border-zinc-100 rounded-2xl px-6 text-sm font-semibold text-black focus:ring-4 focus:ring-black/5 focus:bg-white outline-none transition-all placeholder:text-zinc-300 px-12" placeholder="1200" />
                                        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-zinc-400 text-sm font-bold">$</div>
                                    </div>
                                </div>

                                <div className="md:col-span-2 space-y-6">
                                    <div className="flex items-center justify-between">
                                        <label className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-500 ml-1">Journey Itinerary (Locations & Highlights)</label>
                                        <button 
                                            type="button" 
                                            onClick={addLocation}
                                            className="px-4 py-2 bg-black text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all flex items-center gap-2"
                                        >
                                            <Plus size={14} /> Add Location
                                        </button>
                                    </div>
                                    
                                    <div className="space-y-6">
                                        {locations.map((loc, locIndex) => (
                                            <div key={locIndex} className="p-6 bg-zinc-50 border border-zinc-100 rounded-3xl space-y-4 relative group/loc">
                                                <button 
                                                    type="button"
                                                    onClick={() => removeLocation(locIndex)}
                                                    className="absolute -top-2 -right-2 w-8 h-8 bg-white border border-zinc-100 rounded-full flex items-center justify-center text-zinc-300 hover:text-rose-600 shadow-sm opacity-0 group-hover/loc:opacity-100 transition-all"
                                                >
                                                    <X size={14} />
                                                </button>
                                                
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                    <div className="md:col-span-1 space-y-2">
                                                        <label className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Location Name</label>
                                                        <input 
                                                            type="text" 
                                                            value={loc.name} 
                                                            onChange={(e) => handleLocationChange(locIndex, e.target.value)}
                                                            className="w-full h-12 bg-white border border-zinc-100 rounded-xl px-4 text-xs font-bold text-black focus:ring-2 focus:ring-black/5 outline-none"
                                                            placeholder="e.g. Galle"
                                                        />
                                                    </div>
                                                    <div className="md:col-span-2 space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <label className="text-[9px] font-black uppercase tracking-widest text-zinc-400">Highlights (Max 3)</label>
                                                            {loc.subLocations.length < 3 && (
                                                                <button 
                                                                    type="button"
                                                                    onClick={() => addSubLocation(locIndex)}
                                                                    className="text-black hover:underline text-[9px] font-bold uppercase tracking-widest"
                                                                >
                                                                    + Add Highlight
                                                                </button>
                                                            )}
                                                        </div>
                                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                            {loc.subLocations.map((sub, subIndex) => (
                                                                <div key={subIndex} className="relative">
                                                                    <input 
                                                                        type="text"
                                                                        value={sub}
                                                                        onChange={(e) => handleSubLocationChange(locIndex, subIndex, e.target.value)}
                                                                        className="w-full h-12 bg-white border border-zinc-100 rounded-xl px-4 text-xs font-semibold text-black focus:ring-2 focus:ring-black/5 outline-none pr-10"
                                                                        placeholder="e.g. Galle Fort"
                                                                    />
                                                                    {loc.subLocations.length > 1 && (
                                                                        <button 
                                                                            type="button"
                                                                            onClick={() => removeSubLocation(locIndex, subIndex)}
                                                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-300 hover:text-rose-600"
                                                                        >
                                                                            <X size={12} />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div className="md:col-span-2 space-y-3">
                                    <label className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-500 ml-1">Package Narrative</label>
                                    <textarea required name="description" value={formData.description} onChange={handleChange} rows="5" className="w-full bg-zinc-50 border border-zinc-100 rounded-2xl p-8 text-sm font-semibold text-black focus:ring-4 focus:ring-black/5 focus:bg-white outline-none transition-all resize-none shadow-inner placeholder:text-zinc-300" placeholder="Tell the story of this journey..." />
                                </div>

                                <div className="md:col-span-2 space-y-6">
                                    <label className="text-[11px] font-bold uppercase tracking-[0.15em] text-zinc-500 ml-1">Visual Assets (Up to 5)</label>
                                    <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                                        <div className="relative group aspect-square bg-zinc-50 rounded-3xl border-2 border-dashed border-zinc-200 hover:border-black hover:bg-white transition-all flex flex-col items-center justify-center text-center cursor-pointer">
                                            <input type="file" accept="image/*" multiple onChange={handleImageChange} className="hidden" id="package-images-simple" />
                                            <label htmlFor="package-images-simple" className="cursor-pointer space-y-2 p-4 w-full h-full flex flex-col items-center justify-center">
                                                <Upload size={20} className="text-zinc-300 group-hover:text-black group-hover:-translate-y-1 transition-all" />
                                                <p className="text-[9px] font-black uppercase tracking-[0.1em] text-black">Upload</p>
                                            </label>
                                        </div>
                                        
                                        {previewImages.map((src, i) => (
                                            <div key={i} className="relative aspect-square group">
                                                <img src={getImageUrl(src)} alt="preview" className="w-full h-full object-cover rounded-3xl border border-zinc-100 shadow-sm" />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl flex items-center justify-center">
                                                    <button 
                                                        type="button"
                                                        onClick={() => removeImage(i)}
                                                        className="w-10 h-10 bg-white text-black rounded-full flex items-center justify-center shadow-2xl hover:bg-black hover:text-white transition-all transform hover:scale-110"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-12 border-t border-zinc-50">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="h-16 px-16 bg-black hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-[0.2em] rounded-2xl flex items-center gap-4 transition-all disabled:opacity-50 shadow-2xl shadow-black/20 hover:-translate-y-1"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            Syncing...
                                        </>
                                    ) : (
                                        <>
                                            Confirm Package
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PackageManagement;
