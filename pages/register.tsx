import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');

    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (response.ok) {
      setMessage('Registration successful! Redirecting to sign in...');
      setTimeout(() => router.push('/auth/signin'), 1000);
      return;
    }

    const body = await response.json();
    setMessage(body.message || 'Registration failed');
  }

  return (
    <div className="page-shell">
      <header className="header">
        <h1>Register</h1>
        <p>Create a new bidding account.</p>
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
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required minLength={8} />
            </label>

            <button type="submit" className="button">Register</button>
          </form>

          {message && <p className="message">{message}</p>}
          <p>
            Already have an account? <Link href="/auth/signin"><a>Sign in</a></Link>
          </p>
        </div>
      </main>
    </div>
  );
}
