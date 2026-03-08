import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Save, ArrowLeft, Settings as SettingsIcon, Globe, Shield, Bell, Database, LogOut, LayoutDashboard, Plus, FileText } from 'lucide-react';

export default function Settings() {
  const [settings, setSettings] = useState<any>({
    site_name: '',
    site_description: '',
  });
  const [adminData, setAdminData] = useState({
    username: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [adminSaving, setAdminSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [adminMessage, setAdminMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    Promise.all([
      fetch('/api/settings').then(res => res.json()),
      fetch('/api/admin/me').then(res => res.json())
    ]).then(([settingsData, adminInfo]) => {
      setSettings(settingsData);
      setAdminData(prev => ({ ...prev, username: adminInfo.username }));
      setLoading(false);
    });
  }, [navigate]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setMessage('Settings updated successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage('Failed to update settings.');
      }
    } catch (err) {
      setMessage('An error occurred.');
    } finally {
      setSaving(false);
    }
  };

  const handleAdminUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adminData.newPassword && adminData.newPassword !== adminData.confirmPassword) {
      setAdminMessage('New passwords do not match');
      return;
    }

    setAdminSaving(true);
    setAdminMessage('');

    try {
      const res = await fetch('/api/admin/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: adminData.username,
          password: adminData.currentPassword,
          newPassword: adminData.newPassword
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setAdminMessage('Credentials updated successfully!');
        setAdminData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
        setTimeout(() => setAdminMessage(''), 3000);
      } else {
        setAdminMessage(data.message || 'Failed to update credentials.');
      }
    } catch (err) {
      setAdminMessage('An error occurred.');
    } finally {
      setAdminSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col">
        <div className="p-6">
          <Link to="/" className="text-2xl font-serif font-bold text-blue-600">G-News</Link>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl font-medium transition-colors">
            <LayoutDashboard size={20} />
            Dashboard
          </Link>
          <Link to="/admin/editor" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl font-medium transition-colors">
            <Plus size={20} />
            New Post
          </Link>
          <div className="pt-4 pb-2 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Content</div>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-xl font-medium transition-colors">
            <FileText size={20} />
            Articles
          </button>
          <Link to="/admin/settings" className="flex items-center gap-3 px-4 py-3 text-blue-600 bg-blue-50 rounded-xl font-medium">
            <SettingsIcon size={20} />
            Settings
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl font-medium transition-colors"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate('/admin/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-full text-gray-500"
              >
                <ArrowLeft size={20} />
              </button>
              <h1 className="text-xl font-bold text-gray-900">General Settings</h1>
            </div>
            <button 
              onClick={handleSave}
              disabled={saving}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100 disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </header>

        <div className="p-8 max-w-4xl mx-auto">
          {message && (
            <div className={`mb-6 p-4 rounded-xl text-sm font-medium ${message.includes('success') ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
              {message}
            </div>
          )}

          <div className="space-y-8">
            {/* Site Identity */}
            <section className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Globe size={20} className="text-blue-500" /> Site Identity
                </h2>
                <p className="text-sm text-gray-500 mt-1">Configure your website's basic information.</p>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Site Name</label>
                  <input 
                    type="text"
                    value={settings.site_name}
                    onChange={(e) => setSettings({...settings, site_name: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    placeholder="e.g. G-News Portal"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Site Description</label>
                  <textarea 
                    rows={3}
                    value={settings.site_description}
                    onChange={(e) => setSettings({...settings, site_description: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none"
                    placeholder="A brief description of your news site..."
                  />
                </div>
              </div>
            </section>

            {/* Content Pages */}
            <section className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <FileText size={20} className="text-blue-500" /> Page Content
                </h2>
                <p className="text-sm text-gray-500 mt-1">Manage the content of your static pages.</p>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">About Us</label>
                  <textarea 
                    rows={4}
                    value={settings.about_content}
                    onChange={(e) => setSettings({...settings, about_content: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Privacy Policy</label>
                  <textarea 
                    rows={4}
                    value={settings.privacy_policy}
                    onChange={(e) => setSettings({...settings, privacy_policy: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Terms of Service</label>
                  <textarea 
                    rows={4}
                    value={settings.terms_of_service}
                    onChange={(e) => setSettings({...settings, terms_of_service: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Help / FAQ</label>
                  <textarea 
                    rows={4}
                    value={settings.help_content}
                    onChange={(e) => setSettings({...settings, help_content: e.target.value})}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all resize-none"
                  />
                </div>
              </div>
            </section>

            {/* Security */}
            <section className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Shield size={20} className="text-blue-500" /> Security & Access
                </h2>
                <p className="text-sm text-gray-500 mt-1">Manage admin accounts and permissions.</p>
              </div>
              <div className="p-6 space-y-6">
                {adminMessage && (
                  <div className={`p-4 rounded-xl text-sm font-medium ${adminMessage.includes('success') ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                    {adminMessage}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Admin Username</label>
                    <input 
                      type="text"
                      value={adminData.username}
                      onChange={(e) => setAdminData({...adminData, username: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Current Password</label>
                    <input 
                      type="password"
                      value={adminData.currentPassword}
                      onChange={(e) => setAdminData({...adminData, currentPassword: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                      placeholder="Required to save changes"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">New Password (Optional)</label>
                    <input 
                      type="password"
                      value={adminData.newPassword}
                      onChange={(e) => setAdminData({...adminData, newPassword: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                      placeholder="Leave blank to keep current"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Confirm New Password</label>
                    <input 
                      type="password"
                      value={adminData.confirmPassword}
                      onChange={(e) => setAdminData({...adminData, confirmPassword: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                      placeholder="Confirm new password"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button 
                    onClick={handleAdminUpdate}
                    disabled={adminSaving || !adminData.currentPassword}
                    className="bg-gray-900 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-black transition-colors disabled:opacity-50"
                  >
                    {adminSaving ? 'Updating...' : 'Update Credentials'}
                  </button>
                </div>
              </div>
            </section>

            {/* Notifications */}
            <section className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden opacity-60">
              <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Bell size={20} className="text-blue-500" /> Notifications
                </h2>
                <p className="text-sm text-gray-500 mt-1">Configure email and push notification settings.</p>
              </div>
              <div className="p-12 text-center">
                <Bell className="mx-auto text-gray-300 mb-4" size={48} />
                <p className="text-gray-400 text-sm">Notification services are currently disabled.</p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

function LockIcon({ className, size }: { className?: string, size?: number }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size || 24} 
      height={size || 24} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
