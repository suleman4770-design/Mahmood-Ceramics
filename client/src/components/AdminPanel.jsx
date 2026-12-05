import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import AdminLayout from './admin/AdminLayout.jsx';
import AdminLoginPage from './admin/AdminLoginPage.jsx';
import AdminOverviewPage from '../pages/admin/AdminOverviewPage.jsx';
import AdminProductsPage from '../pages/admin/AdminProductsPage.jsx';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage.jsx';
import AdminMeetingsPage from '../pages/admin/AdminMeetingsPage.jsx';
import Toast from './Toast.jsx';

const blankProduct = { name: '', category: 'Cups', dimensions: '', material: '', description: '', image: '', images: [], tag: '', model: '' };
const blankSettings = { brandName: '', logoUrl: '', whatsappNumber: '', announcementText: '', heroTitle: '', heroDescription: '', storyTitle: '', storyText: '', contactEmail: '', seoTitle: '', seoDescription: '', heroSlides: [] };

export default function AdminPanel({ onExit, onProductsChange, onSettingsChange }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [token, setToken] = useState(() => sessionStorage.getItem('forma_admin_token') || '');
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankProduct);
  const [cropFile, setCropFile] = useState(null);
  const [cropPreview, setCropPreview] = useState('');
  const [notice, setNotice] = useState('');
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(false);
  const [settings, setSettings] = useState(blankSettings);

  function notify(type, title, message = '') {
    setToast({ type, title, message });
    if (message || title) setNotice(message || title);
  }

  async function api(path, options = {}) {
    const headers = { ...(options.headers || {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) };
    const response = await fetch(path, { cache: 'no-store', ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  async function load() {
    try {
      const [productsData, settingsData] = await Promise.all([api('/api/products'), api('/api/admin/settings')]);
      const nextProducts = Array.isArray(productsData.products) ? productsData.products : [];
      const nextSettings = settingsData.settings || settingsData;
      setProducts(nextProducts);
      setSettings(current => ({ ...current, ...nextSettings }));
      onProductsChange?.(nextProducts);
      onSettingsChange?.(nextSettings);
      setNotice('Your latest storefront data is in sync.');
    } catch (error) {
      setNotice(error.message);
      if (/admin session|session has expired|sign in again|session is invalid/i.test(error.message)) {
        sessionStorage.removeItem('forma_admin_token');
        sessionStorage.removeItem('forma_admin_token_expiry');
        setToken('');
      }
    }
  }

  useEffect(() => { if (token) load(); }, [token]);

  useEffect(() => {
    if (location.pathname === '/admin/products' && new URLSearchParams(location.search).get('new') === '1') {
      setEditing('new');
      setForm(blankProduct);
      setCropFile(null);
      setCropPreview('');
    }
  }, [location.pathname, location.search]);

  async function login(event) {
    event.preventDefault();
    setBusy(true);
    setNotice('');
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Login failed');
      sessionStorage.setItem('forma_admin_token', data.token);
      sessionStorage.setItem('forma_admin_token_expiry', String(Date.now() + (Number(data.expiresIn) || 28800) * 1000));
      setToken(data.token);
      setPassword('');
      notify('success', 'Signed in', 'Loading your studio data.');
    } catch (error) {
      notify('error', 'Sign in failed', error.message);
    } finally {
      setBusy(false);
    }
  }

  function startNew() {
    setEditing('new'); setForm(blankProduct); setCropFile(null); setCropPreview(''); setNotice(''); navigate('/admin/products');
  }
  function startEdit(product) {
    setEditing(product.id); setForm({ ...blankProduct, ...product, images: Array.isArray(product.images) ? product.images : [] }); setCropFile(null); setCropPreview(''); setNotice(''); navigate('/admin/products');
  }
  function cancelEdit() { setEditing(null); setCropFile(null); setCropPreview(''); }

  async function saveProduct(event) {
    event.preventDefault();
    setBusy(true); setNotice('');
    try {
      let image = form.image;
      if (cropFile) {
        const body = new FormData(); body.append('image', cropFile);
        const upload = await api('/api/admin/upload', { method: 'POST', body });
        image = upload.url;
      }
      const payload = {
        name: form.name.trim(), category: form.category, dimensions: form.dimensions.trim(),
        material: form.material.trim(), description: form.description.trim(), image,
        tag: (form.tag || '').trim(), model: (form.model || '').trim(),
        images: Array.isArray(form.images) ? form.images : []
      };
      if (!payload.name || !payload.image || !payload.dimensions) throw new Error('Product name, image and dimensions are required.');
      const isNew = editing === 'new';
      const data = await api(isNew ? '/api/admin/products' : `/api/admin/products/${editing}`, {
        method: isNew ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      const nextProducts = Array.isArray(data.products) ? data.products : [];
      setProducts(nextProducts); onProductsChange?.(nextProducts); cancelEdit();
      notify('success', 'Product saved', 'The public collection has been updated.');
    } catch (error) { notify('error', 'Could not save product', error.message); }
    finally { setBusy(false); }
  }

  async function removeProduct(id) {
    if (!window.confirm('Remove this piece from the public collection?')) return;
    setBusy(true); setNotice('');
    try {
      const data = await api(`/api/admin/products/${id}`, { method: 'DELETE' });
      const nextProducts = Array.isArray(data.products) ? data.products : [];
      setProducts(nextProducts); onProductsChange?.(nextProducts);
      if (editing === id) cancelEdit();
      notify('success', 'Product removed', 'The piece was removed from the collection.');
    } catch (error) { notify('error', 'Could not remove product', error.message); }
    finally { setBusy(false); }
  }

  async function uploadImageFile(file) {
    const body = new FormData();
    body.append('image', file);
    const upload = await api('/api/admin/upload', { method: 'POST', body });
    return upload.url;
  }

  async function uploadModelFile(file) {
    const body = new FormData();
    body.append('model', file);
    const upload = await api('/api/admin/upload-model', { method: 'POST', body });
    return upload.url;
  }

  async function uploadLogo(file) {
    if (!file) return;
    setBusy(true); setNotice('');
    try {
      const url = await uploadImageFile(file);
      setSettings(current => ({ ...current, logoUrl: url }));
      notify('success', 'Logo uploaded', 'Click Save & publish changes to update the live site.');
    } catch (error) {
      notify('error', 'Logo upload failed', error.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveSettings(event) {
    event.preventDefault(); setBusy(true); setNotice('');
    try {
      const data = await api('/api/admin/settings', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings)
      });
      const savedSettings = data.settings || settings;
      setSettings(current => ({ ...current, ...savedSettings })); onSettingsChange?.(savedSettings);
      if (savedSettings.seoTitle) document.title = savedSettings.seoTitle;
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription && savedSettings.seoDescription) metaDescription.setAttribute('content', savedSettings.seoDescription);
      notify('success', 'Settings published', 'Website settings saved and published to the storefront.');
    } catch (error) { notify('error', 'Could not save settings', error.message); }
    finally { setBusy(false); }
  }

  async function logout() {
    try { await api('/api/admin/logout', { method: 'POST' }); } catch { /* Clear local access even if the API is offline. */ }
    sessionStorage.removeItem('forma_admin_token');
    sessionStorage.removeItem('forma_admin_token_expiry');
    setToken(''); setProducts([]); onExit?.();
  }

  if (!token) return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <AdminLoginPage password={password} setPassword={setPassword} notice={notice} busy={busy} onSubmit={login} onNotify={notify} />
    </>
  );

  const route = location.pathname.replace(/\/+$/, '') || '/admin';
  if (!['/admin', '/admin/products', '/admin/settings', '/admin/meetings'].includes(route)) return <Navigate to="/admin" replace/>;

  let page;
  if (route === '/admin/meetings') {
    page = <AdminMeetingsPage token={token}/>;
  } else if (route === '/admin/products') {
    page = <AdminProductsPage products={products} editing={editing} form={form} setForm={setForm} cropPreview={cropPreview} setCropFile={setCropFile} setCropPreview={setCropPreview} busy={busy} onStartNew={startNew} onStartEdit={startEdit} onCancel={cancelEdit} onSave={saveProduct} onDelete={removeProduct} onUploadModel={uploadModelFile} onUploadImage={uploadImageFile} onNotify={notify}/>;
  } else if (route === '/admin/settings') {
    page = <AdminSettingsPage settings={settings} setSettings={setSettings} busy={busy} onSave={saveSettings} onUploadLogo={uploadLogo} onUploadImage={uploadImageFile} onUploadModel={uploadModelFile} onNotify={notify}/>;
  } else {
    page = <AdminOverviewPage products={products} settings={settings} onRefresh={load}/>;
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <AdminLayout onLogout={logout} notice={notice} onRefresh={load} brandName={settings.brandName} logoUrl={settings.logoUrl}>{page}</AdminLayout>
    </>
  );
}
