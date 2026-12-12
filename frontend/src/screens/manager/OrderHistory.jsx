import Dropdown from '../../components/Dropdown.jsx';
import activeIndicator from '../../assets/orderhistory/active-indicator.svg';
import './OrderHistory.css';
import { useState, useEffect, useCallback, useRef } from 'react';
import { getOrderHistory, voidOrderStatus } from '../../api.js';
import { useDebounce } from '../../hooks/useDebounce';
import {Link} from "react-router-dom";

// Map the dropdown's display strings to the backend's whitelist keys.
const SORT_MAP = {
  'Order ID (low to high)': 'id_order_asc',
  'Order ID (high to low)': 'id_order_desc',
  'Total (low to high)': 'total_asc',
  'Total (high to low)': 'total_desc',
  'Newest First': 'time_desc',
  'Oldest First': 'time_asc',
};

const TIME_MAP = {
  'All Time': 'all_time',
  'Last 24 Hours': 'last_24hr',
  'Last 7 Days': 'last_7d',
  'Last 30 Days': 'last_30d',
};

export default function OrderHistory() {
  // Filter state.
  const [q] = useState('');
  const debouncedQ = useDebounce(q, 300);
  const [sort, setSort] = useState('id_order_asc');
  const [time, setTime] = useState('all_time');

  // Infinite-scroll state.
  const [orders, setOrders] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  // Sentinel reference.
  const sentinelRef = useRef(null);

  // Void-order state.
  const [voidId, setVoidId] = useState('');
  const [voiding, setVoiding] = useState(false);
  const [voidMessage, setVoidMessage] = useState(null);

  // Reset the list whenever a filter changes (use debouncedQ).
  useEffect(() => {
    setOrders([]);
    setCursor(null);
    setHasMore(true);
  }, [debouncedQ, sort, time]);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const { data, nextCursor, hasMore: more } = await getOrderHistory({
        q: debouncedQ, sort, time, cursor,
      });
      setOrders(prev => [...prev, ...data]);
      setCursor(nextCursor);
      setHasMore(more);
    } catch (error) {
      console.error('Error fetching order data:', error);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [debouncedQ, sort, time, cursor, loading, hasMore]);

  const handleVoidOrder = useCallback(async () => {
    const trimmed = voidId.trim();

    // Validate: must be a positive integer.
    if (!/^\d+$/.test(trimmed)) {
      setVoidMessage({ type: 'error', text: 'Please enter a valid numeric Order ID.' });
      return;
    }

    // Confirmation window — voiding is destructive, so require explicit confirmation.
    const confirmed = window.confirm(
        `Are you sure you want to void order #${trimmed}? This cannot be undone.`
    );
    if (!confirmed) return;

    setVoiding(true);
    setVoidMessage(null);
    try {
      await voidOrderStatus(trimmed);
      setVoidMessage({ type: 'success', text: `Order #${trimmed} voided.` });
      setVoidId('');

      // Refresh the list so the voided order reflects its new status.
      setOrders([]);
      setCursor(null);
      setHasMore(true);
    } catch (error) {
      console.error('Error voiding order:', error);
      setVoidMessage({ type: 'error', text: `Failed to void order #${trimmed}.` });
    } finally {
      setVoiding(false);
    }
  }, [voidId]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
        entries => { if (entries[0].isIntersecting) loadMore(); },
        { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);
  
  return (
    <div className="orderhistory" role="main">
      <div className="orderhistory-header">
        <h1 className="orderhistory-title">Order History</h1>
        <Link to="/manager" className="orderhistory-btn">
          Back to Manager
        </Link>
        <div className="orderhistory-void-group">
          <div className="orderhistory-field">
            <div className="orderhistory-field-input">
              <span className="orderhistory-field-label">Order ID</span>
              <input
                  className="orderhistory-field-text"
                  type="text"
                  value={voidId}
                  onChange={(e) => setVoidId(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleVoidOrder(); }}
                  disabled={voiding}
              />
            </div>
            <img className="orderhistory-field-line" src={activeIndicator} alt="" />
            <p className="orderhistory-field-support">
              {voidMessage
                  ? <span style={{ color: voidMessage.type === 'error' ? 'crimson' : 'green' }}>
                    {voidMessage.text}
                  </span>
                  : 'Input Order ID to Void'}
            </p>
          </div>
          <button
              type="button"
              className="orderhistory-void"
              onClick={handleVoidOrder}
              disabled={voiding || !voidId.trim()}
          >
            {voiding ? 'Voiding…' : 'Void an Order'}
          </button>
        </div>
      </div>

      <div className="orderhistory-controls">
        {/*<div className="orderhistory-search">*/}
        {/*  <input*/}
        {/*      className="orderhistory-search-input"*/}
        {/*      type="text"*/}
        {/*      placeholder="Search"*/}
        {/*      value={q}*/}
        {/*      onChange={(e) => setQ(e.target.value)}*/}
        {/*  />*/}
        {/*</div>*/}
        <div className="orderhistory-dd">
          <Dropdown
            label="Sort By"
            options={Object.keys(SORT_MAP)}
            onChange={(label) => setSort(SORT_MAP[label] ?? 'id_order_asc')}
          />
        </div>
        <div className="orderhistory-dd">
          <Dropdown
              label="Time Period"
              options={Object.keys(TIME_MAP)}
              onChange={(label) => setTime(TIME_MAP[label] ?? 'all_time')}
          />
        </div>
      </div>

      <div className="orderhistory-panel">
        <table border="1" cellPadding="10" style={{ borderCollapse: 'separate', width: '100%' }}>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Order Name</th>
              <th>Order Status</th>
              <th>Ticket Number</th>
              <th>Total Spent</th>
              <th>Time Created At</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id_order}>
                <td>{order.id_order}</td>
                <td style={{ whiteSpace: 'pre-line' }}>{order.name}</td>
                <td>{order.status}</td>
                <td>{order.ticket_number}</td>
                <td>{order.total_spent}</td>
                <td>{new Date(order.time_created_at).toLocaleString()}</td>
              </tr>
            ))}
            {loading && <tr><td colSpan="5">Loading…</td></tr>}
            {!loading && !hasMore && orders.length === 0 && (
                <tr><td colSpan="5">No orders found.</td></tr>
            )}
            {!loading && !hasMore && orders.length > 0 && (
                <tr><td colSpan="5">No more orders.</td></tr>
            )}
          </tbody>
        </table>
        {/* Sentinel: observed for scroll-into-view */}
        <div ref={sentinelRef} style={{ height: 1 }} />
      </div>
    </div>
  );
}
