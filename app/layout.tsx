import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { SupabaseProvider } from '@/components/SupabaseProvider';
import { headers } from 'next/headers'; // Import headers
import { cn } from '@/lib/utils'; // Import cn utility

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Converso",
  description: "Real-time AI Teaching Platform",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = createSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  const headersList = await headers(); // Await the headers() call
  const pathname = headersList.get('x-pathname') || ''; // Get the current pathname

  const isEmbedWidget = pathname.startsWith('/embed-widget');

  return (
    <html lang="en">
      <body className={`${bricolage.variable} antialiased`}>
        <SupabaseProvider initialSession={session}>
          <Navbar /> {/* Always render Navbar for main app */}
          {children}
        </SupabaseProvider>
      </body>
    </html>
  );
}
