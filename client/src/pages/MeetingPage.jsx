import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight, CalendarDays, Check, CircleCheck, Clock3, Copy, MapPin,
  RefreshCw, Search, TicketCheck
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import Toast from '../components/Toast.jsx';

const timeSlots = ['10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'];
const meetingTypes = ['Studio visit', 'Product consultation', 'Wholesale enquiry', 'Custom order discussion', 'Online meeting'];
const initialForm = { name: '', phone: '', date: '', time: '10:00 AM', meetingType: 'Studio visit', notes: '' };

function formatDate(value) {
  if (!value) return 'Not set';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
}

function formatUpdated(value) {
  if (!value) return 'Not updated yet';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not updated yet' : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function MeetingPage({ settings }) {
  const location = useLocation();
  const [form, setForm] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMeeting, setSuccessMeeting] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [lookupCode, setLookupCode] = useState('');
  const [lookupMeeting, setLookupMeeting] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  useEffect(() => {
    if (location.hash === '#meeting-form') {
      window.setTimeout(() => {
        document.getElementById('meeting-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [location.hash]);

  const update = (key, value) => {
    setForm(current => ({ ...current, [key]: value }));
    if (fieldErrors[key]) setFieldErrors(current => ({ ...current, [key]: '' }));
  };

  async function lookupMeetingStatus(code = lookupCode, { quiet = false } = {}) {
    const normalized = String(code || '').trim().toUpperCase();
    if (!normalized) {
      setLookupError('Enter the tracking code from your meeting confirmation.');
      setLookupMeeting(null);
      return;
    }
    if (!quiet) setChecking(true);
    try {
      const response = await fetch(`/api/meetings/${encodeURIComponent(normalized)}`, { cache: 'no-store' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not find that meeting.');
      setLookupMeeting(data.meeting);
      setLookupCode(normalized);
      setLookupError('');
    } catch (lookupFailure) {
      if (!quiet) {
        setLookupMeeting(null);
        setLookupError(lookupFailure.message || 'Could not check the meeting status.');
      }
    } finally {
      if (!quiet) setChecking(false);
    }
  }

  useEffect(() => {
    if (!lookupMeeting?.trackingId) return undefined;
    const refresh = () => lookupMeetingStatus(lookupMeeting.trackingId, { quiet: true });
    const interval = window.setInterval(refresh, 10000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', refresh);
    };
    // Poll the currently looked-up tracking code. The function reads the code explicitly.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lookupMeeting?.trackingId]);

  async function sendRequest(event) {
    event.preventDefault();
    setError('');
    const errors = {};
    if (!form.name.trim()) errors.name = 'Please enter your name.';
    if (!form.phone.trim()) errors.phone = 'Please enter your phone number.';
    if (!form.date) errors.date = 'Please choose a preferred date.';

    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      setToast({ type: 'error', title: 'Missing required details', message: 'Please complete the highlighted fields before submitting.' });
      const firstKey = Object.keys(errors)[0];
      event.currentTarget.querySelector(`[name="${firstKey}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, name: form.name.trim(), phone: form.phone.trim(), notes: form.notes.trim() })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Your meeting request could not be submitted. Please try again.');
      setSuccessMeeting(data.meeting);
      setLookupCode(data.meeting.trackingId);
      setLookupMeeting(data.meeting);
      setForm(initialForm);
      setFieldErrors({});
      setToast({ type: 'success', title: 'Meeting request received', message: 'Your tracking code is ready. Keep it safe to check your status.' });
    } catch (submitError) {
      setError(submitError.message || 'Something went wrong. Please try again.');
      setToast({ type: 'error', title: 'Could not submit request', message: submitError.message || 'Please try again.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function copyTrackingCode() {
    if (!successMeeting?.trackingId) return;
    try {
      await navigator.clipboard.writeText(successMeeting.trackingId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setToast({ type: 'error', title: 'Copy not available', message: 'Please select and copy the tracking code manually.' });
    }
  }

  function startAnotherRequest() {
    setSuccessMeeting(null);
    setError('');
    window.setTimeout(() => document.getElementById('meeting-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  }

  return (
    <div className="page-shell meeting-page">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <section className="page-intro container-wide meeting-intro">
        <p className="section-kicker">Studio visits</p>
        <div className="page-intro-row">
          <div><h1 className="page-title">Let us make<br /><em>time to meet</em></h1></div>
          <div className="meeting-intro-copy">
            <p>Tell us what you would like to talk about and choose a time that suits you. The studio will review your request and update its status.</p>
            <a href="#track-meeting" className="meeting-track-link">Already have a tracking code? Check your request <ArrowUpRight size={15} /></a>
          </div>
        </div>
      </section>

      <section className="meeting-content container-wide">
        <aside className="meeting-aside">
          <div className="meeting-aside-card">
            <p className="section-kicker">Studio note</p>
            <h2>Good conversations start with a visit</h2>
            <p>Come by to see the pieces up close, talk about a custom idea, or explore a collection for your space.</p>
            <div className="meeting-aside-detail">
              <MapPin size={16} strokeWidth={1.5} />
              <span>Studio visit details will be shared when your meeting is confirmed.</span>
            </div>
          </div>
          <div className="meeting-contact-note">
            <span>Prefer email</span>
            <a href={`mailto:${settings.contactEmail || 'hello@example.com'}`}>
              {settings.contactEmail || 'hello@example.com'} <ArrowUpRight size={14} strokeWidth={1.5} />
            </a>
          </div>
        </aside>

        <form id="meeting-form" className="meeting-form" onSubmit={sendRequest} noValidate>
          {successMeeting ? (
            <div className="meeting-success-state" role="status">
              <span className="meeting-success-icon"><CircleCheck size={24} strokeWidth={1.5} /></span>
              <p className="section-kicker">Request submitted</p>
              <h2>Your meeting request is with the studio.</h2>
              <p className="meeting-success-copy">Keep this tracking code. You can use it below at any time to see the latest status of your request.</p>
              <div className="meeting-code-display">
                <div><span>Your tracking code</span><strong>{successMeeting.trackingId}</strong></div>
                <button type="button" className="meeting-copy-button" onClick={copyTrackingCode} aria-label="Copy tracking code">
                  {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy code'}
                </button>
              </div>
              <div className="meeting-success-meta">
                <span><strong>Initial status</strong> Pending</span>
                <span><strong>Preferred date</strong> {formatDate(successMeeting.date)}</span>
              </div>
              <button type="button" className="btn-outline meeting-another-button" onClick={startAnotherRequest}>Submit another request</button>
            </div>
          ) : (
            <>
              <div className="meeting-form-heading">
                <div><p className="section-kicker">Your details</p><h2>Book a meeting</h2></div>
                <span className="meeting-required-note">* Required</span>
              </div>
              <div className="form-grid">
                <label className="field-label">
                  Your name *
                  <input name="name" className={`field ${fieldErrors.name ? 'field-invalid' : ''}`} required autoComplete="name" value={form.name} onChange={event => update('name', event.target.value)} placeholder="Your name" aria-invalid={Boolean(fieldErrors.name)} />
                  {fieldErrors.name && <span className="field-error-text">{fieldErrors.name}</span>}
                </label>
                <label className="field-label">
                  Phone number *
                  <input name="phone" className={`field ${fieldErrors.phone ? 'field-invalid' : ''}`} required type="tel" autoComplete="tel" value={form.phone} onChange={event => update('phone', event.target.value)} placeholder="+92 300 1234567" aria-invalid={Boolean(fieldErrors.phone)} />
                  {fieldErrors.phone && <span className="field-error-text">{fieldErrors.phone}</span>}
                </label>
                <label className="field-label">
                  Meeting type
                  <select className="field" value={form.meetingType} onChange={event => update('meetingType', event.target.value)}>
                    {meetingTypes.map(type => <option key={type}>{type}</option>)}
                  </select>
                </label>
                <label className="field-label">
                  Preferred date *
                  <span className="input-with-icon">
                    <CalendarDays size={16} strokeWidth={1.5} />
                    <input name="date" className={`field ${fieldErrors.date ? 'field-invalid' : ''}`} type="date" min={today} required value={form.date} onChange={event => update('date', event.target.value)} aria-invalid={Boolean(fieldErrors.date)} />
                  </span>
                  {fieldErrors.date && <span className="field-error-text">{fieldErrors.date}</span>}
                </label>
                <label className="field-label full-field">
                  Preferred time
                  <span className="input-with-icon">
                    <Clock3 size={16} strokeWidth={1.5} />
                    <select className="field" value={form.time} onChange={event => update('time', event.target.value)}>
                      {timeSlots.map(time => <option key={time}>{time}</option>)}
                    </select>
                  </span>
                </label>
                <label className="field-label full-field">
                  <span>Anything we should know <span className="optional-label">(optional)</span></span>
                  <textarea className="field meeting-notes" value={form.notes} onChange={event => update('notes', event.target.value)} placeholder="Share a little context to help us prepare" maxLength={1200} />
                </label>
              </div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button type="submit" className="btn-primary meeting-submit" disabled={submitting}>
                <TicketCheck size={16} strokeWidth={1.5} /> {submitting ? 'Submitting request…' : 'Submit meeting request'} <ArrowUpRight size={16} strokeWidth={1.5} />
              </button>
              <p className="meeting-privacy-note">This is a meeting request, not a confirmed booking. The studio will update your status after reviewing availability.</p>
            </>
          )}
        </form>
      </section>

      <section id="track-meeting" className="meeting-track-section container-wide">
        <div className="meeting-track-heading">
          <div><p className="section-kicker">Request updates</p><h2>Track your meeting</h2><p>Enter the tracking code you received after submitting your request.</p></div>
          <span className="meeting-track-heading-icon"><Search size={22} strokeWidth={1.5} /></span>
        </div>
        <form className="meeting-lookup-form" onSubmit={event => { event.preventDefault(); lookupMeetingStatus(); }}>
          <label className="field-label" htmlFor="meeting-tracking-code">Tracking code</label>
          <div className="meeting-lookup-controls">
            <input id="meeting-tracking-code" className="field meeting-lookup-input" value={lookupCode} onChange={event => setLookupCode(event.target.value.toUpperCase())} placeholder="Example: MC-A1B2C3D4E5F6A7B8" autoCapitalize="characters" autoComplete="off" />
            <button type="submit" className="btn-primary meeting-lookup-button" disabled={checking}><Search size={16} /> {checking ? 'Checking…' : 'Check status'}</button>
          </div>
        </form>
        {lookupError && <p className="meeting-lookup-error" role="alert">{lookupError}</p>}
        {lookupMeeting && (
          <div className="meeting-status-result" aria-live="polite">
            <div className="meeting-status-result-top">
              <div><span className="meeting-result-label">Tracking code</span><strong>{lookupMeeting.trackingId}</strong></div>
              <span className={`meeting-status-pill status-${lookupMeeting.status.toLowerCase()}`}>{lookupMeeting.status}</span>
            </div>
            <div className="meeting-status-details">
              <div><span>Meeting type</span><strong>{lookupMeeting.meetingType}</strong></div>
              <div><span>Preferred date</span><strong>{formatDate(lookupMeeting.date)}</strong></div>
              <div><span>Preferred time</span><strong>{lookupMeeting.time}</strong></div>
              <div><span>Last updated</span><strong>{formatUpdated(lookupMeeting.updatedAt)}</strong></div>
            </div>
            <div className="meeting-status-foot"><span>Status refreshes automatically while this result is open.</span><button type="button" onClick={() => lookupMeetingStatus(lookupMeeting.trackingId)} disabled={checking}><RefreshCw size={14} /> Refresh status</button></div>
          </div>
        )}
      </section>
    </div>
  );
}
