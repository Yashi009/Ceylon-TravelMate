import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

const ProtectedRoute = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                try {
                    const userDoc = await getDoc(doc(db, 'users', user.uid));
                    if (userDoc.exists() && userDoc.data().role === 'admin') {
                        setIsAuthenticated(true);
                    } else {
                        console.warn("Access denied: User is not an administrator.");
                        await signOut(auth); // Sign out if they aren't an admin
                        setIsAuthenticated(false);
                    }
                } catch (error) {
                    console.error("Error verifying admin status:", error);
                    setIsAuthenticated(false);
                }
            } else {
                setIsAuthenticated(false);
            }
        });

        return () => unsubscribe();
    }, []);

    if (isAuthenticated === null) {
        // Loading state
        return (
            <div className="flex h-screen w-full items-center justify-center bg-zinc-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-zinc-200 border-t-black rounded-full animate-spin" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400">Verifying Administrative Privileges</p>
                </div>
            </div>
        );
    }

    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
