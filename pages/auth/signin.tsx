import { useState } from 'react';
import { useRouter } from 'next/router';
import { signIn } from 'next-auth/react';
import Link from 'next/link';

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    const response = await signIn('credentials', {
      redirect: false,
      email,
      password,
    });

    if (response?.ok) {
      router.push('/');
      return;
    }

    setError('Sign in failed. Check your credentials.');
  }

  return (
    <div className="page-shell">
      <header className="header">
        <h1>Sign In</h1>
        <p>Use your account to place bids.</p>
      </header>

      <main>
        <div className="card form-card">
          <form onSubmit={handleSubmit}>
            <label>
              Email
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
            </label>

            <label>
              Password
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
            </label>

            <button type="submit" className="button">Sign in</button>
          </form>
          {error && <p className="message error">{error}</p>}
          <p>
            Don&apos;t have an account? <Link href="/register"><a>Register</a></Link>
          </p>
        </div>
      </main>
    </div>
  );
}
