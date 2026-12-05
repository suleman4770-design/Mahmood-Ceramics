import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, Clock3, RefreshCw, Search, Users } from 'lucide-react';

const statuses = ['Pending', 'Confirmed', 'Rescheduled', 'Completed', 'Cancelled'];

function displayDate(value) {
  if (!value) return 'Date not set';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}
function displayDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function AdminMeetingsPage({ token }) {
  const [meetings, setMeetings] = useState([]);
  const [draftStatuses, setDraftStatuses] = useState({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingId, setSavingId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function api(url, options = {}) {
    const response = await fetch(url, {
      cache: 'no-store',
      ...options,
      headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Request failed.');
    return data;
  }

  async function loadMeetings({ quiet = false } = {}) {
    if (quiet) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await api('/api/admin/meetings');
      const nextMeetings = Array.isArray(data.meetings) ? data.meetings : [];
      setMeetings(nextMeetings);
      setDraftStatuses(current => {
        const next = { ...current };
        nextMeetings.forEach(meeting => {
          const existingDraft = next[meeting.id];
          next[meeting.id] = existingDraft && existingDraft !== meeting.status ? existingDraft : meeting.status;
        });
        return next;
      });
      setError('');
    } catch (loadError) {
      setError(loadError.message || 'Could not load meeting requests.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadMeetings();
    const interval = window.setInterval(() => loadMeetings({ quiet: true }), 15000);
    return () => window.clearInterval(interval);
    // The page is mounted only after admin authentication; reload when its token changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function updateStatus(meeting) {
    const status = draftStatuses[meeting.id] || meeting.status;
    setSavingId(meeting.id);
    setError('');
    setSuccess('');
    try {
      const data = await api(`/api/admin/meetings/${encodeURIComponent(meeting.id)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      setMeetings(current => current.map(item => item.id === meeting.id ? data.meeting : item));
      setDraftStatuses(current => ({ ...current, [meeting.id]: data.meeting.status }));
      setSuccess(`Meeting ${meeting.trackingId} updated to ${data.meeting.status}.`);
    } catch (updateError) {
      setError(updateError.message || 'Could not update this meeting.');
    } finally {
      setSavingId('');
    }
  }

  const filteredMeetings = useMemo(() => {
    const term = search.trim().toLowerCase();
    return meetings.filter(meeting => {
      const matchesStatus = statusFilter === 'All statuses' || meeting.status === statusFilter;
      const matchesSearch = !term || [meeting.trackingId, meeting.name, meeting.phone, meeting.meetingType].some(value => String(value || '').toLowerCase().includes(term));
      return matchesStatus && matchesSearch;
    });
  }, [meetings, search, statusFilter]);

  const pendingCount = meetings.filter(meeting => meeting.status === 'Pending').length;
  const confirmedCount = meetings.filter(meeting => meeting.status === 'Confirmed').length;

  return (
    <section className="admin-page-content">
      <div className="admin-page-heading">
        <div><p className="section-kicker">Studio control</p><h1>Meeting requests</h1><p>Review customer requests, update their status and keep each tracking code in sync.</p></div>
        <button type="button" className="admin-heading-action" onClick={() => loadMeetings({ quiet: true })} disabled={refreshing}><RefreshCw size={15} className={refreshing ? 'is-spinning' : ''} /> Refresh requests</button>
      </div>

      <div className="admin-metrics-grid meeting-admin-metrics">
        <article className="admin-metric-card"><span>Total requests</span><p className="admin-metric-value">{meetings.length}</p><small>All meeting requests received through the website.</small></article>
        <article className="admin-metric-card"><span>Pending</span><p className="admin-metric-value">{pendingCount}</p><small>Requests waiting for the studio to review.</small></article>
        <article className="admin-metric-card"><span>Confirmed</span><p className="admin-metric-value">{confirmedCount}</p><small>Requests with a confirmed meeting status.</small></article>
      </div>

      <div className="admin-meetings-toolbar">
        <label className="admin-meetings-search"><Search size={16} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by tracking code, name or phone" aria-label="Search meeting requests" /></label>
        <select className="field admin-meetings-filter" value={statusFilter} onChange={event => setStatusFilter(event.target.value)} aria-label="Filter meetings by status">
          <option>All statuses</option>{statuses.map(status => <option key={status}>{status}</option>)}
        </select>
        <span className="admin-meetings-count">{filteredMeetings.length} of {meetings.length} requests</span>
      </div>

      {error && <p className="admin-meeting-alert is-error" role="alert">{error}</p>}
      {success && <p className="admin-meeting-alert is-success" role="status">{success}</p>}

      {loading ? (
        <div className="admin-meetings-empty"><RefreshCw size={22} className="is-spinning" /><p>Loading meeting requests…</p></div>
      ) : filteredMeetings.length ? (
        <div className="admin-meeting-list">
          {filteredMeetings.map(meeting => {
            const selectedStatus = draftStatuses[meeting.id] || meeting.status;
            const dirty = selectedStatus !== meeting.status;
            return (
              <article className="admin-meeting-card" key={meeting.id}>
                <div className="admin-meeting-card-main">
                  <div className="admin-meeting-person">
                    <span className="admin-meeting-avatar"><Users size={17} /></span>
                    <div><h2>{meeting.name}</h2><a href={`tel:${String(meeting.phone || '').replace(/[^+\d]/g, '')}`}>{meeting.phone}</a></div>
                  </div>
                  <div className="admin-meeting-code"><span>Tracking code</span><strong>{meeting.trackingId}</strong></div>
                  <span className={`meeting-status-pill status-${meeting.status.toLowerCase()}`}>{meeting.status}</span>
                </div>
                <div className="admin-meeting-details">
                  <div><CalendarDays size={15} /><span>{displayDate(meeting.date)}</span></div>
                  <div><Clock3 size={15} /><span>{meeting.time}</span></div>
                  <div><span className="admin-meeting-type">{meeting.meetingType}</span></div>
                </div>
                {meeting.notes && <p className="admin-meeting-notes"><strong>Customer note</strong>{meeting.notes}</p>}
                <div className="admin-meeting-update">
                  <label className="field-label">Update status<select className="field" value={selectedStatus} onChange={event => setDraftStatuses(current => ({ ...current, [meeting.id]: event.target.value }))}>{statuses.map(status => <option key={status}>{status}</option>)}</select></label>
                  <button type="button" className="btn-primary admin-meeting-save" disabled={!dirty || savingId === meeting.id} onClick={() => updateStatus(meeting)}>{savingId === meeting.id ? 'Saving…' : <><Check size={15} /> Save status</>}</button>
                  <span className="admin-meeting-updated">Last update: {displayDateTime(meeting.updatedAt)}</span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="admin-meetings-empty"><CalendarDays size={26} /><h2>{meetings.length ? 'No matching requests' : 'No meeting requests yet'}</h2><p>{meetings.length ? 'Try another search term or status filter.' : 'New requests submitted through the website will appear here automatically.'}</p></div>
      )}
    </section>
  );
}
