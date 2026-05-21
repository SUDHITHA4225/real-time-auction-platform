import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

type SocketClient = {
  on: (event: string, listener: (...args: unknown[]) => void) => void;
  emit: (event: string, ...args: unknown[]) => void;
  disconnect: () => void;
};

type Bid = {
  id: number;
  user_email?: string;
  amount: string;
  created_at: string;
};

type Auction = {
  id: number;
  title: string;
  description: string;
  end_time: string;
  status: string;
  highest_bid: string | null;
  bids: Bid[];
};

function formatCountdown(milliseconds: number) {
  if (milliseconds <= 0) {
    return '00:00';
  }
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export default function AuctionPage() {
  const router = useRouter();
  const { id } = router.query;
  const { data: session } = useSession();
  const [auction, setAuction] = useState<Auction | null>(null);
  const [bidAmount, setBidAmount] = useState('');
  const [message, setMessage] = useState('');
  const [timeOffset, setTimeOffset] = useState(0);
  const [countdown, setCountdown] = useState('');
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<SocketClient | null>(null);

  const auctionId = useMemo(() => (typeof id === 'string' ? Number(id) : NaN), [id]);

  useEffect(() => {
    if (!id) return;

    async function loadData() {
      const [auctionResp, timeResp] = await Promise.all([
        fetch(`/api/auctions/${id}`),
        fetch('/api/time'),
      ]);

      if (!auctionResp.ok) {
        setMessage('Auction not found');
        return;
      }

      const auctionData = await auctionResp.json();
      const timeData = await timeResp.json();
      setAuction(auctionData);
      setTimeOffset(new Date(timeData.serverTime).getTime() - Date.now());
    }

    loadData();
  }, [id]);

  useEffect(() => {
    if (!auctionId || Number.isNaN(auctionId)) return;

    let socket: SocketClient | null = null;

    async function connectSocket() {
      const { io } = await import('socket.io-client');
      socket = io({ path: '/api/socket' });
      socketRef.current = socket;

      socket.on('connect', () => {
        setConnected(true);
        socket?.emit('join-auction', auctionId);
      });

      socket.on('bid:new', (payload: unknown) => {
        const payloadData = payload as {
          id: number;
          amount: string;
          created_at: string;
          end_time?: string;
        };
        setAuction((current) => {
          if (!current) return current;
          const nextBids = [
            {
              id: payload.id,
              user_email: session?.user?.email || 'You',
              amount: payload.amount,
              created_at: payload.created_at,
            },
            ...current.bids,
          ];
          return {
            ...current,
            highest_bid: payload.amount,
            end_time: payload.end_time || current.end_time,
            bids: nextBids,
          };
        });
      });

      socket.on('auction:ended', () => {
        setAuction((current) => (current ? { ...current, status: 'CLOSED' } : current));
      });

      socket.on('disconnect', () => setConnected(false));
    }

    connectSocket();

    return () => {
      socket?.disconnect();
    };
  }, [auctionId, session?.user?.email]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!auction) return;
      const endTime = new Date(auction.end_time).getTime();
      const now = Date.now() + timeOffset;
      setCountdown(formatCountdown(endTime - now));
    }, 1000);

    return () => clearInterval(interval);
  }, [auction, timeOffset]);

  async function handleBidSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');

    if (!bidAmount) {
      setMessage('Enter a bid amount.');
      return;
    }

    const response = await fetch(`/api/auctions/${auctionId}/bid`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: Number(bidAmount) }),
    });

    const body = await response.json();
    if (!response.ok) {
      setMessage(body.message || 'Bid failed.');
      return;
    }

    setBidAmount('');
    setMessage('Bid placed successfully.');
  }

  return (
    <div className="page-shell">
      <header className="header">
        <div>
          <h1>Auction Details</h1>
          <p>Live bidding and synchronized countdown.</p>
        </div>
        <div className="top-actions">
          <Link href="/" className="button">Back to listings</Link>
        </div>
      </header>

      <main>
        {!auction ? (
          <p>Loading auction...</p>
        ) : (
          <section className="card auction-detail">
            <div className="auction-header">
              <div>
                <h2>{auction.title}</h2>
                <p>{auction.description}</p>
              </div>
              <div>
                <p>Status: <strong>{auction.status}</strong></p>
                <p>Countdown: <strong>{countdown}</strong></p>
                <p>Highest bid: <strong>${auction.highest_bid ?? 'No bids yet'}</strong></p>
                <p>Socket: <strong>{connected ? 'Connected' : 'Disconnected'}</strong></p>
              </div>
            </div>

            <div className="bid-panel">
              {session?.user ? (
                <form onSubmit={handleBidSubmit}>
                  <label>
                    Bid amount
                    <input
                      value={bidAmount}
                      onChange={(event) => setBidAmount(event.target.value)}
                      type="number"
                      min="0"
                      step="0.01"
                      disabled={auction.status !== 'ACTIVE'}
                    />
                  </label>
                  <button className="button" type="submit" disabled={auction.status !== 'ACTIVE'}>
                    Place bid
                  </button>
                </form>
              ) : (
                <div>
                  <p>Please sign in to place a bid.</p>
                  <Link href="/auth/signin" className="button">
                    Sign in
                  </Link>
                </div>
              )}
              {message && <p className="message">{message}</p>}
            </div>

            <div className="bid-history">
              <h3>Bid history</h3>
              {auction.bids.length === 0 ? (
                <p>No bids yet.</p>
              ) : (
                <ul>
                  {auction.bids.map((bid) => (
                    <li key={bid.id}>
                      <span>{bid.user_email}</span>
                      <span>${bid.amount}</span>
                      <span>{new Date(bid.created_at).toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
