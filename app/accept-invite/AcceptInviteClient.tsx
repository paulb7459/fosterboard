'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { redeemInvite } from '@/lib/actions/invite';
import { createClient } from '@/lib/supabase/client';

interface AcceptInviteClientProps {
  token: string;
  orgName: string;
  email: string;
  isLoggedIn: boolean;
}

export function AcceptInviteClient({
  token,
  orgName,
  email,
  isLoggedIn,
}: AcceptInviteClientProps) {
  const router = useRouter();
  const [mode, setMode] = useState<'prompt' | 'signup' | 'signin'>(
    isLoggedIn ? 'prompt' : 'prompt'
  );
  const [formEmail, setFormEmail] = useState(email);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const handleAcceptInvite = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await redeemInvite(token);
      if (result.error) {
        setError(result.error);
      } else {
        router.push('/profile');
      }
    } catch {
      setError('Failed to accept invite');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: signUpError } = await supabase.auth.signUp({
        email: formEmail,
        password,
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      // After signup, redeem the invite
      const result = await redeemInvite(token);
      if (result.error) {
        setError(result.error);
      } else {
        router.push('/profile');
      }
    } catch {
      setError('Failed to sign up');
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: formEmail,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      // After signin, redeem the invite
      const result = await redeemInvite(token);
      if (result.error) {
        setError(result.error);
      } else {
        router.push('/profile');
      }
    } catch {
      setError('Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  // If already logged in, show accept button
  if (isLoggedIn) {
    return (
      <Container className="py-16">
        <Card className="max-w-md mx-auto p-6">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4 text-center">
            Join {orgName}
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6 text-center">
            You&apos;ve been invited to join as a foster. Click below to accept.
          </p>

          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md mb-4 flex items-start gap-2 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400">
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <Button
            onClick={handleAcceptInvite}
            className="w-full"
            disabled={loading}
          >
            {loading ? 'Accepting...' : 'Accept Invite'}
          </Button>
        </Card>
      </Container>
    );
  }

  // Show auth options
  if (mode === 'prompt') {
    return (
      <Container className="py-16">
        <Card className="max-w-md mx-auto p-6">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4 text-center">
            Join {orgName}
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6 text-center">
            You&apos;ve been invited to join as a foster. Create an account or sign
            in to accept.
          </p>

          <div className="space-y-3">
            <Button onClick={() => setMode('signup')} className="w-full">
              Create Account
            </Button>
            <Button
              onClick={() => setMode('signin')}
              variant="secondary"
              className="w-full"
            >
              Sign In
            </Button>
          </div>
        </Card>
      </Container>
    );
  }

  // Show signup or signin form
  return (
    <Container className="py-16">
      <Card className="max-w-md mx-auto p-6">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-4 text-center">
          {mode === 'signup' ? 'Create Account' : 'Sign In'}
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mb-6 text-center">
          {mode === 'signup'
            ? `Create an account to join ${orgName}`
            : `Sign in to accept your invite to ${orgName}`}
        </p>

        <form
          onSubmit={mode === 'signup' ? handleSignUp : handleSignIn}
          className="space-y-5"
        >
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md flex items-start gap-2 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400">
              <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              type="email"
              id="email"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'signup'
              ? 'Create Account & Join'
              : 'Sign In & Join'}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}
            className="text-sm text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            {mode === 'signup'
              ? 'Already have an account? Sign in'
              : "Don't have an account? Create one"}
          </button>
        </div>
      </Card>
    </Container>
  );
}
