import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';

type AuctionSummary = {
  id: number;
  title: string;
  current_price: string;
  end_time: string;
};

export default function Home() {
  const { data: session } = useSession();
  const [auctions, setAuctions] = useState<AuctionSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAuctions() {
      const response = await fetch('/api/auctions');
      const data = await response.json();
      setAuctions(data);
      setLoading(false);
    }
    loadAuctions();
  }, []);

  return (
    <div className="page-shell">
      <header className="header">
        <div>
          <h1>Real-Time Auction Platform</h1>
          <p>Live bidding with server-authoritative time and Socket.IO updates.</p>
        </div>
        <div className="top-actions">
          {session?.user ? (
            <>
              <span>Signed in as {session.user.email}</span>
              <button onClick={() => signOut()}>Sign out</button>
            </>
          ) : (
            <>
              <button onClick={() => signIn()}>Sign in</button>
              <Link href="/register">
                <a className="button">Register</a>
              </Link>
            </>
          )}
        </div>
      </header>

      <main>
        <section className="card">
          <h2>Active Auctions</h2>
          {loading ? (
            <p>Loading auctions...</p>
          ) : auctions.length === 0 ? (
            <p>No active auctions available.</p>
          ) : (
            <div className="auction-grid">
              {auctions.map((auction) => (
                <article key={auction.id} className="auction-card">
                  <h3>{auction.title}</h3>
                  <p>Current price: ${auction.current_price}</p>
                  <p>Ends at: {new Date(auction.end_time).toLocaleString()}</p>
                  <Link href={`/auctions/${auction.id}`}>
                    <a className="button">View Auction</a>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
