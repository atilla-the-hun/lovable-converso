'use client';

import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignIn, setIsSignIn] = useState(true);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);

    if (error) {
      alert(error.message);
    } else {
      router.push('/');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${location.origin}/api/auth/callback`,
      },
    });
    setLoading(false);

    if (error) {
      alert(error.message);
    } else {
      alert('Check your email for a verification link!');
      setIsSignIn(true); // Switch to sign-in view after successful sign-up
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${location.origin}/api/auth/callback`, // Redirect to my-journey page after magic link sign-in
      },
    });
    setLoading(false);

    if (error) {
      alert(error.message);
    } else {
      alert('Password reset code sent to your email. Check your inbox!');
      router.push('/update-password'); // Redirect to the update password page
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-24 bg-background text-foreground font-bricolage">
      <div className="bg-card p-8 rounded-4xl shadow-lg w-full max-w-sm border border-border">
        <h1 className="text-3xl font-bold mb-6 text-center">
          {showForgotPassword ? 'Reset Password' : (isSignIn ? 'Sign In' : 'Sign Up')}
        </h1>

        {showForgotPassword ? (
          <form onSubmit={handleForgotPassword} className="flex flex-col gap-4 w-full">
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button type="submit" disabled={loading} className="w-full btn-primary">
              {loading ? 'Sending...' : 'Send Reset Email'}
            </Button>
            <Button
              type="button"
              variant="link"
              onClick={() => setShowForgotPassword(false)}
              className="text-center text-sm"
            >
              Back to Sign In
            </Button>
          </form>
        ) : (
          <form onSubmit={isSignIn ? handleSignIn : handleSignUp} className="flex flex-col gap-4 w-full">
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" disabled={loading} className="w-full btn-primary">
              {loading ? (isSignIn ? 'Signing In...' : 'Signing Up...') : (isSignIn ? 'Sign In' : 'Sign Up')}
            </Button>

            <div className="flex justify-center items-center text-sm mt-2">
              <Button
                type="button"
                variant="link"
                onClick={() => setIsSignIn(!isSignIn)}
                className="text-primary cursor-pointer"
              >
                {isSignIn ? 'Need an account? Sign Up' : 'Already have an account? Sign In'}
              </Button>
            </div>
            {isSignIn && (
              <div className="flex justify-center items-center text-sm mt-2">
                <Button
                  type="button"
                  variant="link"
                  onClick={() => setShowForgotPassword(true)}
                  className="text-muted-foreground cursor-pointer"
                >
                  Forgot Password?
                </Button>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
