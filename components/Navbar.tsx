"use client";

import Link from "next/link";
import Image from "next/image";
import NavItems from "@/components/NavItems";
import MobileMenu from "@/components/MobileMenu";
import { useSupabase } from "@/components/SupabaseProvider";
import { useRouter, usePathname } from "next/navigation"; // Import usePathname
import { useState, useEffect } from 'react'; // Import useState and useEffect
import { Session } from '@supabase/supabase-js'; // Import Session type

const Navbar = () => {
    const { supabase } = useSupabase(); // Removed session from here, will get it in useEffect
    const router = useRouter();
    const pathname = usePathname(); // Get current pathname
    const [session, setSession] = useState<Session | null>(null); // Local state for session

    useEffect(() => {
        const getAndSetSession = async () => {
            const { data: { session: currentSession } } = await supabase.auth.getSession();
            setSession(currentSession);
            console.log('Navbar: Initial session check:', currentSession);
        };

        getAndSetSession();

        const { data: authListener } = supabase.auth.onAuthStateChange(
            (event, currentSession) => {
                console.log('Navbar: Auth state change event:', event, 'Session:', currentSession);
                setSession(currentSession); // Update local session state
                if (event === 'SIGNED_OUT') {
                    router.push('/sign-in'); // Ensure redirect on sign out
                }
            }
        );

        return () => {
            authListener.subscription.unsubscribe();
        };
    }, [supabase, router]);

    const handleSignOut = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.error('Error signing out:', error);
            alert(`Error signing out: ${error.message}`);
            // Fallback: If sign out fails on server, try to clear client session
            if (error.message === 'Auth session missing!') { // Specific error for this case
                await supabase.auth.setSession({ access_token: '', refresh_token: '' }); // Clear tokens
                setSession(null); // Force local state update
                router.push('/sign-in');
            }
        } else {
            // If signOut succeeds, onAuthStateChange will handle setSession(null) and redirect
            // No explicit router.push here as onAuthStateChange will trigger it
        }
    };

    return (
        <nav className="navbar">
            <Link href="/">
                <div className="flex items-center gap-2.5 cursor-pointer">
                    <Image
                        src="/images/logo.svg"
                        alt="logo"
                        width={46}
                        height={44}
                    />
                </div>
            </Link>
            <div className="flex items-center gap-8">
                {session && (
                    <div className="hidden md:flex">
                        <NavItems />
                    </div>
                )}
                {!session && (pathname !== '/sign-in' && pathname !== '/sign-up') ? ( // Conditionally render Sign In button
                    <Link href="/sign-in">
                        <button className="btn-signin">Sign In</button>
                    </Link>
                ) : session ? ( // Only show Sign Out if session exists
                    <button onClick={handleSignOut} className="btn-signin">Sign Out</button>
                ) : null} {/* Render nothing if no session and on sign-in/sign-up page */}
                {session && (
                    <MobileMenu />
                )}
            </div>
        </nav>
    );
};

export default Navbar
