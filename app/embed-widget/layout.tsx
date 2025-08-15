'use client'; // Add use client directive
import React, { useEffect } from 'react'; // Import useEffect
import '@/app/globals.css'; // Import global styles
import { Bricolage_Grotesque } from "next/font/google"; // Import the font

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export default function EmbeddedRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Apply styles to html and body when component mounts
    document.documentElement.style.height = '100%';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.height = '100%';
    document.body.style.overflow = 'hidden';

    // Cleanup function to remove styles when component unmounts
    return () => {
      document.documentElement.style.height = '';
      document.documentElement.style.overflow = '';
      document.body.style.height = '';
      document.body.style.overflow = '';
    };
  }, []); // Empty dependency array ensures this runs once on mount and cleanup on unmount

  return (
    <>
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '70px',
        zIndex: 1, // Ensure it's on top
        
        backgroundColor: 'white' // White background
      }}></div>
      {children}
    </>
  );
}
