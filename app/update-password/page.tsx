'use client';

import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function UpdatePassword() {
  const [email, setEmail] = useState(''); // Added email state
  const [code, setCode] = useState(''); // Added code state for OTP
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    // No need to check session or listen for auth state changes here
    // The user will manually enter the code and email
    setMessage('Please enter the code from your email and your new password.');
  }, []);

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (password !== confirmPassword) {
      setMessage('Passwords do not match!');
      return;
    }

    setLoading(true);

    // Step 1: Verify the OTP code
    const { data: verifyData, error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: 'email', // Use 'email' type for OTP verification
    });

    if (verifyError) {
      setMessage(`Error verifying code: ${verifyError.message}`);
      setLoading(false);
      return;
    }

    // Step 2: Update the user's password
    const { data: updateData, error: updateError } = await supabase.auth.updateUser({
      password: password,
    });
    setLoading(false);

    if (updateError) {
      setMessage(`Error updating password: ${updateError.message}`);
    } else if (updateData.user) {
      setMessage('Your password has been updated successfully!');
      router.push('/my-journey'); // Redirect to a dashboard or sign-in page
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-24 bg-background text-foreground font-bricolage">
      <div className="bg-card p-8 rounded-4xl shadow-lg w-full max-w-sm border border-border">
        <h1 className="text-3xl font-bold mb-6 text-center">Set New Password</h1>

        <form onSubmit={handlePasswordUpdate} className="flex flex-col gap-4 w-full">
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="text"
            placeholder="Verification Code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          <Button type="submit" disabled={loading} className="w-full btn-primary">
            {loading ? 'Updating...' : 'Update Password'}
          </Button>
          {message && <p className="text-center text-sm mt-2">{message}</p>}
        </form>
      </div>
    </div>
  );
}
