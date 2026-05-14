import React, { useState, useEffect } from 'react';
import { Users, Briefcase, Search, Mail, Trash2, CheckCircle } from 'lucide-react';
import { auth } from '../lib/firebase';

const UserManagement = ({ role }) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await fetch(`http://localhost:5007/api/users?role=${role}`);
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [role]);

    const handleApproveGuide = async (id) => {
        try {
            const user = auth.currentUser;
            if (!user) {
                alert("Please log in to approve guides.");
                return;
            }
            const token = await user.getIdToken();
            const res = await fetch(`http://localhost:5007/api/users/${id}/approve`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: 'approved' })
            });

            if (res.ok) {
                setUsers(users.map(u => u.id === id ? { ...u, verificationStatus: 'approved' } : u));
                alert("Guide approved successfully.");
            } else {
                const data = await res.json();
                alert(`Error approving guide: ${data.error}`);
            }
        } catch (error) {
            console.error("Error approving guide:", error);
            alert("Error approving guide. Please try again.");
        }
    };

    const filteredUsers = users.filter(user =>
        (user.name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (user.email?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (user.displayName?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const isGuide = role === 'guide';
    const Icon = isGuide ? Briefcase : Users;
    const title = isGuide ? 'Guider Management' : 'Traveler Management';
    const description = isGuide
        ? 'Review and verify travel guiders registered on the platform.'
        : 'Manage all travelers registered on the platform.';

    return (
        <div className="bg-white border border-zinc-200 shadow-sm rounded-2xl p-8 flex flex-col h-full animate-fade-in">
            <div className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-black text-white flex items-center justify-center shadow-lg shadow-black/10">
                        <Icon size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold tracking-tight text-black">{title}</h2>
                        <p className="text-xs text-zinc-400 font-medium tracking-wide">{description}</p>
                    </div>
                </div>

                <div className="relative w-full md:w-80 group">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-black transition-colors" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search users..."
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-3.5 pl-11 pr-4 text-sm font-medium text-black placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-x-auto custom-scrollbar">
                <table className="w-full text-left whitespace-nowrap min-w-[800px]">
                    <thead>
                        <tr className="border-b border-zinc-100 text-[10px] text-zinc-400 font-black uppercase tracking-widest">
                            <th className="pb-6 px-4">User</th>
                            <th className="pb-6 px-4">Contact</th>
                            {isGuide && <th className="pb-6 px-4">Languages</th>}
                            <th className="pb-6 px-4">{isGuide ? 'Experience & Status' : 'Preferences'}</th>
                            <th className="pb-6 px-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-50">
                        {loading ? (
                            <tr>
                                <td colSpan={isGuide ? 5 : 4} className="py-20 text-center">
                                    <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Loading records...</span>
                                </td>
                            </tr>
                        ) : filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan={isGuide ? 5 : 4} className="py-20 text-center">
                                    <span className="text-xs font-bold text-zinc-300 uppercase tracking-widest">No users found</span>
                                </td>
                            </tr>
                        ) : (
                            filteredUsers.map(user => (
                                <tr key={user.id} className="group hover:bg-zinc-50 transition-colors">
                                    <td className="py-6 px-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-11 h-11 rounded-full overflow-hidden bg-zinc-100 border border-zinc-200 flex items-center justify-center font-bold text-xs text-black shrink-0">
                                                {user.profilePicture ? (
                                                    <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                                                ) : (
                                                    (user.name || user.displayName || 'U').charAt(0).toUpperCase()
                                                )}
                                            </div>
                                            <div>
                                                <div className="text-sm font-bold text-black">{user.name || user.displayName || 'Unnamed User'}</div>
                                                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-0.5">ID: {user.id.substring(0, 8)}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-6 px-4">
                                        <div className="flex flex-col gap-1.5">
                                            <div className="flex items-center gap-2 text-xs font-medium text-black">
                                                <Mail size={14} className="text-zinc-300" />
                                                {user.email}
                                            </div>
                                            {user.phoneNumber && <div className="text-[10px] font-bold text-zinc-400 tracking-wider ml-6 uppercase whitespace-nowrap">{user.phoneNumber}</div>}
                                        </div>
                                    </td>

                                    {isGuide && (
                                        <td className="py-6 px-4">
                                            <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                                                {user.languagesSpoken && user.languagesSpoken.length > 0 ? (
                                                    user.languagesSpoken.map((lang, idx) => (
                                                        <span key={idx} className="text-[9px] font-bold uppercase tracking-widest bg-zinc-50 text-zinc-500 border border-zinc-100 px-2.5 py-1 rounded-md">
                                                            {typeof lang === 'object' ? `${lang.language}` : lang}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-xs text-zinc-300 italic">None</span>
                                                )}
                                            </div>
                                        </td>
                                    )}

                                    <td className="py-6 px-4">
                                        {isGuide ? (
                                            <div className="flex flex-col gap-2">
                                                <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-700 bg-zinc-100 px-3 py-1.5 rounded-lg inline-block w-max">
                                                    {user.experienceLevel || 'Unspecified'}
                                                </div>
                                                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border ${user.verificationStatus === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                                    <div className={`w-1 h-1 rounded-full ${user.verificationStatus === 'approved' ? 'bg-emerald-500' : 'bg-orange-500'}`}></div>
                                                    <span className="text-[9px] font-bold uppercase tracking-widest">{user.verificationStatus === 'approved' ? 'Verified' : 'Pending'}</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-[10px] font-medium text-zinc-400 max-w-[200px] leading-relaxed line-clamp-2 uppercase">
                                                {user.preferences || 'No preferences specified.'}
                                            </div>
                                        )}
                                    </td>

                                    <td className="py-6 px-4 text-right">
                                        <div className="flex items-center justify-end gap-3">
                                            {isGuide && user.verificationStatus !== 'approved' && (
                                                <button onClick={() => handleApproveGuide(user.id)} className="w-9 h-9 flex items-center justify-center bg-black text-white hover:bg-emerald-500 rounded-xl transition-all shadow-sm" title="Approve Guide">
                                                    <CheckCircle size={16} />
                                                </button>
                                            )}
                                            <button className="w-9 h-9 flex items-center justify-center bg-white text-zinc-300 hover:text-rose-600 hover:bg-rose-50 border border-zinc-100 rounded-xl transition-all" title="Delete User">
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
        </div>
    );
};

export default UserManagement;
