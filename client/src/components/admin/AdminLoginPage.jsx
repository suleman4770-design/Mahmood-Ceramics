import React, { useState } from 'react';
import { ArrowUpRight, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AdminLoginPage({ password, setPassword, notice, busy, onSubmit, onNotify }) {
  const [missingPassword, setMissingPassword] = useState(false);

  function handleSubmit(event) {
    if (!password.trim()) {
      event.preventDefault();
      setMissingPassword(true);
      onNotify?.('error', 'Missing password', 'Please enter your admin password.');
      event.currentTarget.querySelector('input[type="password"]')?.focus();
      return;
    }
    setMissingPassword(false);
    onSubmit(event);
  }

  const invalid = missingPassword || Boolean(notice);

  return (
    <main className="admin-login-page">
      <form onSubmit={handleSubmit} className="admin-login-card" noValidate>
        <div className="admin-login-head">
          <span className="admin-brand-mark">M</span>
          <span className="admin-login-label">
            <ShieldCheck size={16} strokeWidth={1.5} /> Private area
          </span>
        </div>
        <p className="section-kicker">Store management</p>
        <h1>Studio<br /><em>sign in</em></h1>
        <p className="admin-login-description">
          Sign in to manage the product catalogue, studio details, and storefront settings.
        </p>
        <label className="field-label">
          Admin password *
          <span className="admin-password-input">
            <LockKeyhole size={16} strokeWidth={1.5} />
            <input
              type="password"
              required
              autoComplete="current-password"
              className={`field ${invalid ? 'field-invalid' : ''}`}
              value={password}
              onChange={event => {
                setPassword(event.target.value);
                if (missingPassword) setMissingPassword(false);
              }}
              placeholder="Enter your password"
              aria-invalid={invalid}
            />
          </span>
          {missingPassword && <span className="field-error-text">Please enter your admin password.</span>}
        </label>
        {notice && !missingPassword && <p className="form-error" role="alert">{notice}</p>}
        <button className="btn-primary admin-login-submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Enter the studio'} <ArrowUpRight size={16} strokeWidth={1.5} />
        </button>
        <Link to="/" className="admin-login-back">Back to the storefront</Link>
      </form>
    </main>
  );
}
