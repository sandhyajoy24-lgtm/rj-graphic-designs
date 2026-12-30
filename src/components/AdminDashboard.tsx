import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Check,
  Download,
  ExternalLink,
  Home,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  Mail,
  Menu,
  Palette,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Settings2,
  Tag,
  Trash2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import { STUDIO_IMAGE_LIBRARY, THEME_PRESETS } from '../defaultContent';
import {
  compressImageFile,
  createId,
  exportSiteDataJson,
  formatPinHash,
  getInstagramUrl,
  getMailtoUrl,
  getWhatsAppUrl,
  importSiteDataJson,
} from '../store';
import type {
  InquiryStatus,
  ProjectItem,
  ProjectVisualKind,
  ServiceItem,
  SiteData,
} from '../types';
import { ProjectVisual } from './ProjectVisual';
import { BrandLogo, InstagramIcon, WhatsAppIcon } from './SocialIcons';

type AdminTab =
  | 'overview'
  | 'content'
  | 'portfolio'
  | 'services'
  | 'pricing'
  | 'contact'
  | 'theme'
  | 'inquiries'
  | 'backup';

interface AdminDashboardProps {
  data: SiteData;
  onUpdateData: (updater: (prev: SiteData) => SiteData) => void;
  onResetDefaults: () => void;
  onExitAdmin: () => void;
  storageNotice: string;
}

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'content', label: 'Site & Hero', icon: Settings2 },
  { id: 'portfolio', label: 'Portfolio', icon: ImageIcon },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'pricing', label: 'Pricing', icon: Tag },
  { id: 'contact', label: 'Contact & Social', icon: Phone },
  { id: 'theme', label: 'Theme & Layout', icon: Palette },
  { id: 'inquiries', label: 'Inquiries', icon: Inbox },
  { id: 'backup', label: 'Backup & Access', icon: Lock },
];

export function AdminDashboard({
  data,
  onUpdateData,
  onResetDefaults,
  onExitAdmin,
  storageNotice,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryStatus>('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [pinMessage, setPinMessage] = useState('');

  const importInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((current) => (current === msg ? '' : current));
    }, 2800);
  };

  const unreadInquiries = data.inquiries.filter((i) => i.status === 'new').length;

  const handlePinUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (formatPinHash(pinEntry) === data.adminPinHash) {
      setUnlocked(true);
      setPinError('');
      setPinEntry('');
    } else {
      setPinError('Incorrect PIN. Please try again.');
    }
  };

  const handleUploadImage = async (
    file: File | undefined,
    onSuccess: (dataUrl: string) => void
  ) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1100, 0.78);
      onSuccess(compressed);
      showToast('Image uploaded and saved.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Image upload failed.');
    }
  };

  const handleImportBackup = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await importSiteDataJson(file);
      onUpdateData(() => imported);
      showToast('Backup restored successfully.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not import backup.');
    }
    e.target.value = '';
  };

  const handleAddProject = () => {
    const newProj: ProjectItem = {
      id: createId('proj'),
      title: 'New Portfolio Project',
      category: data.services[0]?.title || 'Logo Designs',
      client: 'Client Name',
      year: String(new Date().getFullYear()),
      summary: 'Describe the brief, design choices, and final outcome for this client.',
      deliverables: 'Final Files · Social Formats · Print Ready',
      imageUrl: STUDIO_IMAGE_LIBRARY[0].url,
      visualKind: 'image',
      featured: false,
    };
    onUpdateData((prev) => ({
      ...prev,
      projects: [newProj, ...prev.projects],
    }));
    setEditingProjectId(newProj.id);
    showToast('New project added. Edit details below.');
  };

  const moveProject = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= data.projects.length) return;
    onUpdateData((prev) => {
      const next = [...prev.projects];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, projects: next };
    });
  };

  const handleAddService = () => {
    const newSrv: ServiceItem = {
      id: createId('srv'),
      title: 'New Creative Skill',
      shortTag: 'Custom Service',
      description: 'Explain what clients receive and how this helps their brand grow.',
      startingPrice: 'Custom Quote',
      turnaround: '2–4 Days',
      highlights: ['Custom Concepts', 'Fast Revisions', 'Final Delivery'],
    };
    onUpdateData((prev) => ({
      ...prev,
      services: [...prev.services, newSrv],
    }));
    setEditingServiceId(newSrv.id);
    showToast('New service added.');
  };

  const handleSetPin = (e: FormEvent) => {
    e.preventDefault();
    setPinMessage('');
    if (newPin.trim().length < 4) {
      setPinMessage('Please choose a PIN of at least 4 characters.');
      return;
    }
    if (newPin !== confirmNewPin) {
      setPinMessage('PIN entries do not match.');
      return;
    }
    onUpdateData((prev) => ({ ...prev, adminPinHash: formatPinHash(newPin) }));
    setNewPin('');
    setConfirmNewPin('');
    setPinMessage('Local Admin PIN enabled.');
    showToast('Admin PIN updated.');
  };

  const handleRemovePin = () => {
    onUpdateData((prev) => ({ ...prev, adminPinHash: '' }));
    setPinMessage('Admin PIN removed. Dashboard opens directly.');
    showToast('Admin PIN removed.');
  };

  // Private Owner Gate — prevents visitors from viewing editing controls
  if (!unlocked) {
    const hasPin = Boolean(data.adminPinHash);
    const handleFirstTimeSetup = (e: FormEvent) => {
      e.preventDefault();
      setPinError('');
      if (newPin.trim().length < 4) {
        setPinError('Please choose a PIN of at least 4 characters.');
        return;
      }
      if (newPin !== confirmNewPin) {
        setPinError('PIN entries do not match.');
        return;
      }
      onUpdateData((prev) => ({ ...prev, adminPinHash: formatPinHash(newPin) }));
      setNewPin('');
      setConfirmNewPin('');
      setUnlocked(true);
      showToast('Owner PIN set and dashboard unlocked.');
    };

    return (
      <div
        className="min-h-screen flex items-center justify-center p-5"
        style={{ backgroundColor: 'var(--rj-deep)' }}
      >
        <div className="w-full max-w-sm rounded-2xl bg-white p-7 sm:p-8 border border-[var(--rj-border)] shadow-2xl">
          <div className="flex items-center gap-3">
            <BrandLogo src={data.logoUrl} alt={data.brandName} className="w-11 h-11" />
            <div>
              <h1 className="font-display text-xl font-semibold text-[var(--rj-ink)]">
                {hasPin ? 'Owner Sign In' : 'Set Owner PIN'}
              </h1>
              <p className="text-xs text-[var(--rj-ink-muted)]">{data.brandName}</p>
            </div>
          </div>

          <p className="mt-4 text-xs text-[var(--rj-ink-muted)] leading-relaxed">
            {hasPin
              ? 'Private area for uploading new projects and updating pricing.'
              : 'Create your private PIN to lock the editing dashboard from visitors on this device.'}
          </p>

          {hasPin ? (
            <form onSubmit={handlePinUnlock} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-pin-unlock"
                  className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5"
                >
                  Enter Owner PIN
                </label>
                <input
                  id="admin-pin-unlock"
                  type="password"
                  value={pinEntry}
                  onChange={(e) => setPinEntry(e.target.value)}
                  placeholder="Enter your PIN"
                  autoFocus
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] text-[var(--rj-ink)] focus:border-[var(--rj-pink)] focus:outline-none"
                />
              </div>

              {pinError && (
                <p role="alert" className="text-xs font-medium text-[var(--rj-pink)]">
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 text-sm font-medium text-white rounded-md"
                style={{ backgroundColor: 'var(--rj-pink)' }}
              >
                Unlock Studio Admin
              </button>
            </form>
          ) : (
            <form onSubmit={handleFirstTimeSetup} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="owner-pin-new"
                  className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5"
                >
                  Create PIN (min 4 characters)
                </label>
                <input
                  id="owner-pin-new"
                  type="password"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  placeholder="Choose a private PIN"
                  autoFocus
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] text-[var(--rj-ink)] focus:border-[var(--rj-pink)] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="owner-pin-confirm"
                  className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5"
                >
                  Confirm PIN
                </label>
                <input
                  id="owner-pin-confirm"
                  type="password"
                  value={confirmNewPin}
                  onChange={(e) => setConfirmNewPin(e.target.value)}
                  placeholder="Re-enter your PIN"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] text-[var(--rj-ink)] focus:border-[var(--rj-pink)] focus:outline-none"
                />
              </div>

              {pinError && (
                <p role="alert" className="text-xs font-medium text-[var(--rj-pink)]">
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 text-sm font-medium text-white rounded-md"
                style={{ backgroundColor: 'var(--rj-pink)' }}
              >
                Save PIN & Open Admin
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-5 w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[var(--rj-ink-muted)] hover:text-[var(--rj-ink)]"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    );
  }

  const editingProject = data.projects.find((p) => p.id === editingProjectId) || null;
  const editingService = data.services.find((s) => s.id === editingServiceId) || null;

  const filteredInquiries = data.inquiries.filter((inq) =>
    inquiryFilter === 'all' ? true : inq.status === inquiryFilter
  );

  return (
    <div className="min-h-screen flex bg-[#faf6f7] text-[var(--rj-ink)]">
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex w-64 shrink-0 flex-col justify-between text-white sticky top-0 h-screen"
        style={{ backgroundColor: 'var(--rj-deep)' }}
      >
        <div className="p-5 overflow-y-auto">
          <div className="flex items-center gap-3 pb-5 border-b border-white/15">
            <BrandLogo
              src={data.logoUrl}
              alt={data.brandName}
              className="w-10 h-10"
              frameClassName="bg-white border border-[#d4af63]/50 rounded-xl p-0.5"
            />
            <div className="min-w-0">
              <p className="font-display text-base font-semibold truncate">{data.brandName}</p>
              <p className="text-[11px] text-[#e0c7d1] truncate">Admin Studio Panel</p>
            </div>
          </div>

          <nav aria-label="Admin navigation" className="mt-5 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? 'text-white'
                      : 'text-[#e3cfd6] hover:bg-white/10 hover:text-white'
                  }`}
                  style={active ? { backgroundColor: 'var(--rj-pink)' } : undefined}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'inquiries' && unreadInquiries > 0 && (
                    <span className="text-xs font-semibold tabular-nums text-[#f6dc9c]">
                      {unreadInquiries}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-white/15 space-y-2">
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-md border border-[#d4af63]/50 text-[#f5e1b2] hover:bg-white/10 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Live Site</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="w-64 h-full flex flex-col justify-between text-white p-5 overflow-y-auto"
            style={{ backgroundColor: 'var(--rj-deep)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/15">
                <span className="font-display text-lg font-semibold">Admin Menu</span>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close admin menu"
                  className="p-1.5 text-white/80 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-md text-sm font-medium ${
                        active ? 'text-white' : 'text-[#e3cfd6] hover:bg-white/10'
                      }`}
                      style={active ? { backgroundColor: 'var(--rj-pink)' } : undefined}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'inquiries' && unreadInquiries > 0 && (
                        <span className="text-xs font-semibold tabular-nums text-[#f6dc9c]">
                          {unreadInquiries}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-md border border-[#d4af63]/50 text-[#f5e1b2]"
            >
              <ExternalLink className="w-4 h-4" />
              <span>View Live Site</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Editor Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Admin Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[var(--rj-border)] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-md border border-[var(--rj-border)] text-[var(--rj-ink)]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[var(--rj-ink)] truncate">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'Dashboard'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-[var(--rj-ink-muted)] mr-1">
              <Save className="w-3.5 h-3.5 text-[var(--rj-gold)]" />
              <span>Auto-saved</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setUnlocked(false);
                onExitAdmin();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border border-[var(--rj-border)] text-[var(--rj-ink)] hover:border-[var(--rj-gold)] whitespace-nowrap shrink-0"
            >
              <Lock className="w-3.5 h-3.5 text-[var(--rj-gold)]" />
              <span>Lock & Home</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-white rounded-md whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--rj-pink)' }}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
          </div>
        </header>

        <div className="p-5 sm:p-8 max-w-[1100px] w-full mx-auto space-y-6">
          {(storageNotice || toast) && (
            <div
              role="status"
              className="rounded-md border border-[var(--rj-gold)]/40 bg-[#fbf5e8] px-4 py-2.5 text-sm text-[var(--rj-ink)] flex items-center justify-between gap-3"
            >
              <span className="inline-flex items-center gap-2">
                <Check className="w-4 h-4 text-[var(--rj-gold)] shrink-0" />
                <span>{storageNotice || toast}</span>
              </span>
              {toast && (
                <button
                  type="button"
                  onClick={() => setToast('')}
                  aria-label="Dismiss notification"
                  className="text-[var(--rj-ink-muted)] hover:text-[var(--rj-ink)]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold" style={{ color: 'var(--rj-gold)' }}>
                    Welcome back, {data.contact.ownerName}
                  </p>
                  <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[var(--rj-ink)]">
                    Manage {data.brandName} like your own studio site.
                  </h2>
                  <p className="mt-2 text-sm text-[var(--rj-ink-muted)] max-w-xl">
                    Every edit updates your public portfolio immediately and saves inside this
                    browser. Use Backup & Access to export a JSON backup anytime.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('portfolio');
                      handleAddProject();
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white rounded-md"
                    style={{ backgroundColor: 'var(--rj-pink)' }}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Upload Project</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('pricing')}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] hover:border-[var(--rj-gold)]"
                  >
                    <Tag className="w-4 h-4 text-[var(--rj-gold)]" />
                    <span>Edit Pricing</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: 'Portfolio Projects', value: data.projects.length, tab: 'portfolio' as AdminTab },
                  { label: 'Active Skills', value: data.services.length, tab: 'services' as AdminTab },
                  { label: 'New Inquiries', value: unreadInquiries, tab: 'inquiries' as AdminTab },
                ].map((card) => (
                  <button
                    key={card.label}
                    type="button"
                    onClick={() => setActiveTab(card.tab)}
                    className="text-left rounded-2xl border border-[var(--rj-border)] bg-white p-5 hover:border-[var(--rj-gold)] transition-colors"
                  >
                    <p
                      className="font-display text-3xl font-semibold tabular-nums"
                      style={{ color: 'var(--rj-pink)' }}
                    >
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-[var(--rj-ink-muted)]">
                      {card.label}
                    </p>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 space-y-4">
                  <h3 className="font-display text-xl font-semibold text-[var(--rj-ink)]">
                    Quick Edit Shortcuts
                  </h3>
                  <div className="divide-y divide-[var(--rj-border)] text-sm">
                    {[
                      { label: 'Edit Hero Headline & Studio Image', tab: 'content' as AdminTab },
                      { label: 'Add or Reorder Portfolio Projects', tab: 'portfolio' as AdminTab },
                      { label: 'Update Your 6 Core Skills & Turnaround', tab: 'services' as AdminTab },
                      { label: 'Edit Phone, WhatsApp, Email & Instagram', tab: 'contact' as AdminTab },
                      { label: 'Switch Pink & Gold Color Theme', tab: 'theme' as AdminTab },
                    ].map((link) => (
                      <button
                        key={link.label}
                        type="button"
                        onClick={() => setActiveTab(link.tab)}
                        className="w-full py-3 flex items-center justify-between text-left hover:text-[var(--rj-pink)] transition-colors"
                      >
                        <span>{link.label}</span>
                        <span className="text-[var(--rj-gold)]">Edit →</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 space-y-4">
                  <h3 className="font-display text-xl font-semibold text-[var(--rj-ink)]">
                    Active Contact Links
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[var(--rj-ink-muted)]">
                        <WhatsAppIcon className="w-4 h-4 text-[#1f8a4c]" />
                        WhatsApp
                      </span>
                      <a
                        href={getWhatsAppUrl(data.contact.whatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[var(--rj-ink)] hover:text-[var(--rj-pink)] tabular-nums"
                      >
                        +91 {data.contact.whatsapp}
                      </a>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[var(--rj-ink-muted)]">
                        <InstagramIcon className="w-4 h-4 text-[var(--rj-pink)]" />
                        Instagram
                      </span>
                      <a
                        href={getInstagramUrl(data.contact.instagramHandle)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[var(--rj-ink)] hover:text-[var(--rj-pink)]"
                      >
                        @{data.contact.instagramHandle.replace(/^@/, '')}
                      </a>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-[var(--rj-ink-muted)]">
                        <Mail className="w-4 h-4 text-[var(--rj-gold)]" />
                        Email
                      </span>
                      <a
                        href={getMailtoUrl(data.contact.email)}
                        className="font-medium text-[var(--rj-ink)] hover:text-[var(--rj-pink)] truncate"
                      >
                        {data.contact.email}
                      </a>
                    </div>
                  </div>
                  <p className="pt-3 border-t border-[var(--rj-border)] text-xs text-[var(--rj-ink-muted)]">
                    Last updated: {new Date(data.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SITE & HERO CONTENT TAB */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[var(--rj-ink)]">
                  Brand & Hero Section
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Studio / Brand Name"
                    value={data.brandName}
                    onChange={(v) => onUpdateData((p) => ({ ...p, brandName: v }))}
                  />
                  <Field
                    label="Short Tagline"
                    value={data.tagline}
                    onChange={(v) => onUpdateData((p) => ({ ...p, tagline: v }))}
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <BrandLogo src={data.logoUrl} alt={data.brandName} className="w-14 h-14" />
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[var(--rj-ink)]">Website Logo</p>
                    <label className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] hover:border-[var(--rj-gold)] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Replace Logo</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) =>
                          handleUploadImage(e.target.files?.[0], (url) =>
                            onUpdateData((p) => ({ ...p, logoUrl: url }))
                          )
                        }
                      />
                    </label>
                  </div>
                </div>

                <Field
                  label="Hero Kicker Line"
                  value={data.hero.kicker}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, hero: { ...p.hero, kicker: v } }))
                  }
                />

                <Field
                  label="Hero Main Headline"
                  value={data.hero.headline}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, hero: { ...p.hero, headline: v } }))
                  }
                />

                <TextAreaField
                  label="Hero Description"
                  value={data.hero.subheadline}
                  rows={3}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, hero: { ...p.hero, subheadline: v } }))
                  }
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Primary Button Text"
                    value={data.hero.primaryCta}
                    onChange={(v) =>
                      onUpdateData((p) => ({ ...p, hero: { ...p.hero, primaryCta: v } }))
                    }
                  />
                  <Field
                    label="Secondary Button Text"
                    value={data.hero.secondaryCta}
                    onChange={(v) =>
                      onUpdateData((p) => ({ ...p, hero: { ...p.hero, secondaryCta: v } }))
                    }
                  />
                </div>

                <div className="pt-4 border-t border-[var(--rj-border)] space-y-3">
                  <label className="block text-xs font-semibold text-[var(--rj-ink)]">
                    Hero Showcase Image
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] hover:border-[var(--rj-gold)] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) =>
                          handleUploadImage(e.target.files?.[0], (url) =>
                            onUpdateData((p) => ({ ...p, hero: { ...p.hero, imageUrl: url } }))
                          )
                        }
                      />
                    </label>
                    <select
                      value=""
                      onChange={(e) => {
                        if (!e.target.value) return;
                        onUpdateData((p) => ({
                          ...p,
                          hero: { ...p.hero, imageUrl: e.target.value },
                        }));
                      }}
                      className="px-3 py-2 text-xs rounded-md border border-[var(--rj-border)] bg-white"
                    >
                      <option value="">Choose from Studio Gallery...</option>
                      {STUDIO_IMAGE_LIBRARY.map((img) => (
                        <option key={img.url} value={img.url}>
                          {img.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Field
                    label="Or paste Image URL"
                    value={data.hero.imageUrl}
                    onChange={(v) =>
                      onUpdateData((p) => ({ ...p, hero: { ...p.hero, imageUrl: v } }))
                    }
                  />
                  <Field
                    label="Hero Image Caption"
                    value={data.hero.caption}
                    onChange={(v) =>
                      onUpdateData((p) => ({ ...p, hero: { ...p.hero, caption: v } }))
                    }
                  />
                </div>
              </div>

              {/* Stats Editor */}
              <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[var(--rj-ink)]">
                  Studio Highlights Strip
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {data.stats.map((st, idx) => (
                    <div
                      key={st.id}
                      className="p-4 rounded-xl border border-[var(--rj-border)] bg-[var(--rj-canvas)] grid grid-cols-5 gap-3"
                    >
                      <div className="col-span-2">
                        <Field
                          label={`Number ${idx + 1}`}
                          value={st.value}
                          onChange={(v) =>
                            onUpdateData((p) => ({
                              ...p,
                              stats: p.stats.map((item) =>
                                item.id === st.id ? { ...item, value: v } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <div className="col-span-3">
                        <Field
                          label="Label"
                          value={st.label}
                          onChange={(v) =>
                            onUpdateData((p) => ({
                              ...p,
                              stats: p.stats.map((item) =>
                                item.id === st.id ? { ...item, label: v } : item
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* About Founder Editor */}
              <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[var(--rj-ink)]">
                  About Founder & Footer
                </h2>
                <Field
                  label="About Heading"
                  value={data.about.heading}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, about: { ...p.about, heading: v } }))
                  }
                />
                <Field
                  label="Founder Introduction Line"
                  value={data.about.lead}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, about: { ...p.about, lead: v } }))
                  }
                />
                <TextAreaField
                  label="Founder Story"
                  value={data.about.story}
                  rows={4}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, about: { ...p.about, story: v } }))
                  }
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label="Signature Role"
                    value={data.about.signatureRole}
                    onChange={(v) =>
                      onUpdateData((p) => ({
                        ...p,
                        about: { ...p.about, signatureRole: v },
                      }))
                    }
                  />
                  <div>
                    <label className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5">
                      Optional Founder Photo
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] hover:border-[var(--rj-gold)] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Portrait</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) =>
                            handleUploadImage(e.target.files?.[0], (url) =>
                              onUpdateData((p) => ({
                                ...p,
                                about: { ...p.about, portraitUrl: url },
                              }))
                            )
                          }
                        />
                      </label>
                      {data.about.portraitUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateData((p) => ({
                              ...p,
                              about: { ...p.about, portraitUrl: '' },
                            }))
                          }
                          className="text-xs text-[var(--rj-pink)] hover:underline"
                        >
                          Use Monogram Card
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <Field
                  label="Footer Note"
                  value={data.footerNote}
                  onChange={(v) => onUpdateData((p) => ({ ...p, footerNote: v }))}
                />
              </div>
            </div>
          )}

          {/* PORTFOLIO MANAGER TAB */}
          {activeTab === 'portfolio' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-[var(--rj-ink-muted)]">
                  Add, edit, feature, or reorder the work shown in your public portfolio gallery.
                </p>
                <button
                  type="button"
                  onClick={handleAddProject}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white rounded-md"
                  style={{ backgroundColor: 'var(--rj-pink)' }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Project</span>
                </button>
              </div>

              {editingProject && (
                <div className="rounded-2xl border-2 border-[var(--rj-gold)]/60 bg-white p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold text-[var(--rj-ink)]">
                      Editing Project: {editingProject.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingProjectId(null)}
                      className="text-xs font-semibold text-[var(--rj-pink)] hover:underline"
                    >
                      Done Editing
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-4">
                      <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[var(--rj-border)]">
                        <ProjectVisual
                          project={editingProject}
                          instagramHandle={data.contact.instagramHandle}
                        />
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] hover:border-[var(--rj-gold)] cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) =>
                              handleUploadImage(e.target.files?.[0], (url) =>
                                onUpdateData((p) => ({
                                  ...p,
                                  projects: p.projects.map((item) =>
                                    item.id === editingProject.id
                                      ? {
                                          ...item,
                                          imageUrl: url,
                                          visualKind:
                                            item.visualKind === 'video' ? 'video' : 'image',
                                        }
                                      : item
                                  ),
                                }))
                              )
                            }
                          />
                        </label>
                        <select
                          value=""
                          onChange={(e) => {
                            if (!e.target.value) return;
                            onUpdateData((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === editingProject.id
                                  ? {
                                      ...item,
                                      imageUrl: e.target.value,
                                      visualKind:
                                        item.visualKind === 'video' ? 'video' : 'image',
                                    }
                                  : item
                              ),
                            }));
                          }}
                          className="px-2.5 py-1.5 text-xs rounded-md border border-[var(--rj-border)] bg-white"
                        >
                          <option value="">Studio library...</option>
                          {STUDIO_IMAGE_LIBRARY.map((img) => (
                            <option key={img.url} value={img.url}>
                              {img.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="lg:col-span-8 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field
                          label="Project Title"
                          value={editingProject.title}
                          onChange={(v) =>
                            onUpdateData((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === editingProject.id ? { ...item, title: v } : item
                              ),
                            }))
                          }
                        />
                        <div>
                          <label className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5">
                            Skill / Category
                          </label>
                          <select
                            value={editingProject.category}
                            onChange={(e) =>
                              onUpdateData((p) => ({
                                ...p,
                                projects: p.projects.map((item) =>
                                  item.id === editingProject.id
                                    ? { ...item, category: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className="w-full px-3 py-2 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)]"
                          >
                            {data.services.map((s) => (
                              <option key={s.id} value={s.title}>
                                {s.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Field
                          label="Client Name"
                          value={editingProject.client}
                          onChange={(v) =>
                            onUpdateData((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === editingProject.id ? { ...item, client: v } : item
                              ),
                            }))
                          }
                        />
                        <Field
                          label="Year"
                          value={editingProject.year}
                          onChange={(v) =>
                            onUpdateData((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === editingProject.id ? { ...item, year: v } : item
                              ),
                            }))
                          }
                        />
                        <div>
                          <label className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5">
                            Card Visual Style
                          </label>
                          <select
                            value={editingProject.visualKind}
                            onChange={(e) =>
                              onUpdateData((p) => ({
                                ...p,
                                projects: p.projects.map((item) =>
                                  item.id === editingProject.id
                                    ? {
                                        ...item,
                                        visualKind: e.target.value as ProjectVisualKind,
                                        imageUrl:
                                          e.target.value === 'image' || e.target.value === 'video'
                                            ? item.imageUrl
                                            : '',
                                        videoUrl:
                                          e.target.value === 'video' ? item.videoUrl || '' : '',
                                      }
                                    : item
                                ),
                              }))
                            }
                            className="w-full px-3 py-2 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)]"
                          >
                            <option value="image">Photo / Mockup Image</option>
                            <option value="video">Video Reel (MP4)</option>
                            <option value="social-grid">Instagram Grid Card</option>
                            <option value="editorial-card">Plum & Gold Title Card</option>
                          </select>
                        </div>
                      </div>

                      <TextAreaField
                        label="Project Summary"
                        rows={2}
                        value={editingProject.summary}
                        onChange={(v) =>
                          onUpdateData((p) => ({
                            ...p,
                            projects: p.projects.map((item) =>
                              item.id === editingProject.id ? { ...item, summary: v } : item
                            ),
                          }))
                        }
                      />

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field
                          label="Deliverables (use · between items)"
                          value={editingProject.deliverables}
                          onChange={(v) =>
                            onUpdateData((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === editingProject.id
                                  ? { ...item, deliverables: v }
                                  : item
                              ),
                            }))
                          }
                        />
                        <Field
                          label="Optional Video / Live Link URL"
                          value={editingProject.externalUrl || ''}
                          onChange={(v) =>
                            onUpdateData((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === editingProject.id
                                  ? { ...item, externalUrl: v }
                                  : item
                              ),
                            }))
                          }
                        />
                      </div>

                      {(editingProject.visualKind === 'video' || Boolean(editingProject.videoUrl)) && (
                        <Field
                          label="Video URL (MP4)"
                          value={editingProject.videoUrl || ''}
                          onChange={(v) =>
                            onUpdateData((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === editingProject.id
                                  ? { ...item, videoUrl: v }
                                  : item
                              ),
                            }))
                          }
                        />
                      )}

                      {(editingProject.visualKind === 'image' ||
                        editingProject.visualKind === 'video') && (
                        <Field
                          label={
                            editingProject.visualKind === 'video'
                              ? 'Optional Poster / Thumbnail Image URL'
                              : 'Image URL'
                          }
                          value={editingProject.imageUrl}
                          onChange={(v) =>
                            onUpdateData((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === editingProject.id
                                  ? { ...item, imageUrl: v }
                                  : item
                              ),
                            }))
                          }
                        />
                      )}

                      <label className="inline-flex items-center gap-2 text-sm text-[var(--rj-ink)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingProject.featured)}
                          onChange={(e) =>
                            onUpdateData((p) => ({
                              ...p,
                              projects: p.projects.map((item) =>
                                item.id === editingProject.id
                                  ? { ...item, featured: e.target.checked }
                                  : item
                              ),
                            }))
                          }
                        />
                        <span>Feature this project prominently on the homepage</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-[var(--rj-border)] bg-white divide-y divide-[var(--rj-border)] overflow-hidden">
                {data.projects.map((project, idx) => (
                  <div
                    key={project.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-20 h-14 rounded-lg overflow-hidden border border-[var(--rj-border)] shrink-0">
                        <ProjectVisual
                          project={project}
                          instagramHandle={data.contact.instagramHandle}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--rj-ink)] truncate">
                          {project.title}
                        </p>
                        <p className="text-xs text-[var(--rj-ink-muted)] truncate">
                          {project.category} · {project.year} · {project.client}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveProject(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move project up"
                        className="p-2 rounded-md border border-[var(--rj-border)] text-[var(--rj-ink-muted)] hover:text-[var(--rj-ink)] disabled:opacity-35"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveProject(idx, 1)}
                        disabled={idx === data.projects.length - 1}
                        aria-label="Move project down"
                        className="p-2 rounded-md border border-[var(--rj-border)] text-[var(--rj-ink-muted)] hover:text-[var(--rj-ink)] disabled:opacity-35"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingProjectId(project.id)}
                        className="px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--rj-border)] hover:border-[var(--rj-gold)]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateData((p) => ({
                            ...p,
                            projects: p.projects.filter((item) => item.id !== project.id),
                          }));
                          if (editingProjectId === project.id) setEditingProjectId(null);
                          showToast('Project removed.');
                        }}
                        aria-label="Delete project"
                        className="p-2 rounded-md border border-[var(--rj-border)] text-[var(--rj-pink)] hover:bg-[var(--rj-pink-soft)]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SERVICES & SKILLS TAB */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-[var(--rj-ink-muted)]">
                  Manage your skills, pricing notes, turnaround times, and deliverables.
                </p>
                <button
                  type="button"
                  onClick={handleAddService}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white rounded-md"
                  style={{ backgroundColor: 'var(--rj-pink)' }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Skill / Service</span>
                </button>
              </div>

              {editingService && (
                <div className="rounded-2xl border-2 border-[var(--rj-gold)]/60 bg-white p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-semibold text-[var(--rj-ink)]">
                      Editing Service: {editingService.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingServiceId(null)}
                      className="text-xs font-semibold text-[var(--rj-pink)] hover:underline"
                    >
                      Done Editing
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Skill / Service Title"
                      value={editingService.title}
                      onChange={(v) =>
                        onUpdateData((p) => ({
                          ...p,
                          services: p.services.map((s) =>
                            s.id === editingService.id ? { ...s, title: v } : s
                          ),
                        }))
                      }
                    />
                    <Field
                      label="Short Subtitle"
                      value={editingService.shortTag}
                      onChange={(v) =>
                        onUpdateData((p) => ({
                          ...p,
                          services: p.services.map((s) =>
                            s.id === editingService.id ? { ...s, shortTag: v } : s
                          ),
                        }))
                      }
                    />
                    <Field
                      label="Starting Price / Label"
                      value={editingService.startingPrice}
                      onChange={(v) =>
                        onUpdateData((p) => ({
                          ...p,
                          services: p.services.map((s) =>
                            s.id === editingService.id ? { ...s, startingPrice: v } : s
                          ),
                        }))
                      }
                    />
                    <Field
                      label="Turnaround Time"
                      value={editingService.turnaround}
                      onChange={(v) =>
                        onUpdateData((p) => ({
                          ...p,
                          services: p.services.map((s) =>
                            s.id === editingService.id ? { ...s, turnaround: v } : s
                          ),
                        }))
                      }
                    />
                  </div>
                  <TextAreaField
                    label="Service Description"
                    rows={3}
                    value={editingService.description}
                    onChange={(v) =>
                      onUpdateData((p) => ({
                        ...p,
                        services: p.services.map((s) =>
                          s.id === editingService.id ? { ...s, description: v } : s
                        ),
                      }))
                    }
                  />
                  <TextAreaField
                    label="Key Highlights (one item per line)"
                    rows={3}
                    value={editingService.highlights.join('\n')}
                    onChange={(v) =>
                      onUpdateData((p) => ({
                        ...p,
                        services: p.services.map((s) =>
                          s.id === editingService.id
                            ? {
                                ...s,
                                highlights: v
                                  .split('\n')
                                  .map((line) => line.trim())
                                  .filter(Boolean),
                              }
                            : s
                        ),
                      }))
                    }
                  />
                </div>
              )}

              <div className="rounded-2xl border border-[var(--rj-border)] bg-white divide-y divide-[var(--rj-border)]">
                {data.services.map((srv, idx) => (
                  <div
                    key={srv.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--rj-ink)]">
                        {String(idx + 1).padStart(2, '0')}. {srv.title}
                      </p>
                      <p className="text-xs text-[var(--rj-ink-muted)] mt-0.5">
                        {srv.shortTag} · {srv.startingPrice} · {srv.turnaround}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingServiceId(srv.id)}
                        className="px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--rj-border)] hover:border-[var(--rj-gold)]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateData((p) => ({
                            ...p,
                            services: p.services.filter((s) => s.id !== srv.id),
                          }));
                          if (editingServiceId === srv.id) setEditingServiceId(null);
                          showToast('Service deleted.');
                        }}
                        aria-label="Delete service"
                        className="p-2 rounded-md border border-[var(--rj-border)] text-[var(--rj-pink)] hover:bg-[var(--rj-pink-soft)]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PRICING EDITOR TAB */}
          {activeTab === 'pricing' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-[var(--rj-ink-muted)]">
                  Edit starting rates, units, turnaround times, and plan descriptions shown on your
                  live website.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateData((p) => ({
                      ...p,
                      pricingPlans: [
                        ...p.pricingPlans,
                        {
                          id: createId('price'),
                          service: 'New Package',
                          price: '₹999',
                          unit: 'starting price',
                          turnaround: '2–3 Days',
                          summary: 'Short one-line description of what is included.',
                          featured: false,
                        },
                      ],
                    }));
                    showToast('New pricing card added.');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white rounded-md"
                  style={{ backgroundColor: 'var(--rj-pink)' }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Price Card</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {data.pricingPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="rounded-2xl border border-[var(--rj-border)] bg-white p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--rj-ink-muted)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(plan.featured)}
                          onChange={(e) =>
                            onUpdateData((p) => ({
                              ...p,
                              pricingPlans: p.pricingPlans.map((item) =>
                                item.id === plan.id
                                  ? { ...item, featured: e.target.checked }
                                  : item
                              ),
                            }))
                          }
                        />
                        <span>Highlight as Popular</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateData((p) => ({
                            ...p,
                            pricingPlans: p.pricingPlans.filter((item) => item.id !== plan.id),
                          }));
                          showToast('Pricing card deleted.');
                        }}
                        aria-label="Delete pricing card"
                        className="p-1.5 rounded-md border border-[var(--rj-border)] text-[var(--rj-pink)] hover:bg-[var(--rj-pink-soft)]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field
                        label="Service Name"
                        value={plan.service}
                        onChange={(v) =>
                          onUpdateData((p) => ({
                            ...p,
                            pricingPlans: p.pricingPlans.map((item) =>
                              item.id === plan.id ? { ...item, service: v } : item
                            ),
                          }))
                        }
                      />
                      <Field
                        label="Price (e.g. ₹1,499)"
                        value={plan.price}
                        onChange={(v) =>
                          onUpdateData((p) => ({
                            ...p,
                            pricingPlans: p.pricingPlans.map((item) =>
                              item.id === plan.id ? { ...item, price: v } : item
                            ),
                          }))
                        }
                      />
                      <Field
                        label="Unit (e.g. per edit)"
                        value={plan.unit}
                        onChange={(v) =>
                          onUpdateData((p) => ({
                            ...p,
                            pricingPlans: p.pricingPlans.map((item) =>
                              item.id === plan.id ? { ...item, unit: v } : item
                            ),
                          }))
                        }
                      />
                      <Field
                        label="Turnaround"
                        value={plan.turnaround}
                        onChange={(v) =>
                          onUpdateData((p) => ({
                            ...p,
                            pricingPlans: p.pricingPlans.map((item) =>
                              item.id === plan.id ? { ...item, turnaround: v } : item
                            ),
                          }))
                        }
                      />
                    </div>

                    <TextAreaField
                      label="Short Summary (1 line)"
                      rows={2}
                      value={plan.summary}
                      onChange={(v) =>
                        onUpdateData((p) => ({
                          ...p,
                          pricingPlans: p.pricingPlans.map((item) =>
                            item.id === plan.id ? { ...item, summary: v } : item
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONTACT & SOCIAL TAB */}
          {activeTab === 'contact' && (
            <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[var(--rj-ink)]">
                Contact Details & Social Icons
              </h2>
              <p className="text-sm text-[var(--rj-ink-muted)]">
                Updating these fields automatically updates every WhatsApp, Instagram, Email, and
                Mobile link across the entire website.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Owner Full Name"
                  value={data.contact.ownerName}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, contact: { ...p.contact, ownerName: v } }))
                  }
                />
                <Field
                  label="Website Domain Label"
                  value={data.contact.domainDisplay}
                  onChange={(v) =>
                    onUpdateData((p) => ({
                      ...p,
                      contact: { ...p.contact, domainDisplay: v },
                    }))
                  }
                />
                <Field
                  label="Mobile Number"
                  value={data.contact.phone}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, contact: { ...p.contact, phone: v } }))
                  }
                />
                <Field
                  label="WhatsApp Number"
                  value={data.contact.whatsapp}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, contact: { ...p.contact, whatsapp: v } }))
                  }
                />
                <Field
                  label="Email Address"
                  value={data.contact.email}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, contact: { ...p.contact, email: v } }))
                  }
                />
                <Field
                  label="Instagram ID (without @)"
                  value={data.contact.instagramHandle}
                  onChange={(v) =>
                    onUpdateData((p) => ({
                      ...p,
                      contact: { ...p.contact, instagramHandle: v },
                    }))
                  }
                />
                <Field
                  label="Location / Availability"
                  value={data.contact.location}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, contact: { ...p.contact, location: v } }))
                  }
                />
                <Field
                  label="Working Hours"
                  value={data.contact.hours}
                  onChange={(v) =>
                    onUpdateData((p) => ({ ...p, contact: { ...p.contact, hours: v } }))
                  }
                />
              </div>
            </div>
          )}

          {/* THEME & LAYOUT TAB */}
          {activeTab === 'theme' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[var(--rj-ink)]">
                  Pink & Gold Theme Presets
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {THEME_PRESETS.map((preset) => {
                    const selected = data.theme.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          onUpdateData((p) => ({
                            ...p,
                            theme: { ...p.theme, ...preset.config },
                          }));
                          showToast(`Applied ${preset.name} theme.`);
                        }}
                        className={`text-left p-4 rounded-xl border transition-colors ${
                          selected
                            ? 'border-[var(--rj-pink)] bg-[var(--rj-canvas)]'
                            : 'border-[var(--rj-border)] bg-white hover:border-[var(--rj-gold)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-semibold text-[var(--rj-ink)]">
                            {preset.name}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span
                              className="w-5 h-5 rounded-full border border-black/10"
                              style={{ backgroundColor: preset.config.pinkHex }}
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-black/10"
                              style={{ backgroundColor: preset.config.goldHex }}
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-black/10"
                              style={{ backgroundColor: preset.config.deepHex }}
                            />
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-[var(--rj-ink-muted)]">
                          {preset.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-[var(--rj-border)] grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <ColorField
                    label="Primary Pink"
                    value={data.theme.pinkHex}
                    onChange={(v) =>
                      onUpdateData((p) => ({
                        ...p,
                        theme: { ...p.theme, presetId: 'custom', pinkHex: v, pinkHoverHex: v },
                      }))
                    }
                  />
                  <ColorField
                    label="Gold Accent"
                    value={data.theme.goldHex}
                    onChange={(v) =>
                      onUpdateData((p) => ({
                        ...p,
                        theme: { ...p.theme, presetId: 'custom', goldHex: v },
                      }))
                    }
                  />
                  <ColorField
                    label="Page Canvas"
                    value={data.theme.canvasHex}
                    onChange={(v) =>
                      onUpdateData((p) => ({
                        ...p,
                        theme: { ...p.theme, presetId: 'custom', canvasHex: v },
                      }))
                    }
                  />
                  <ColorField
                    label="Footer Deep Plum"
                    value={data.theme.deepHex}
                    onChange={(v) =>
                      onUpdateData((p) => ({
                        ...p,
                        theme: { ...p.theme, presetId: 'custom', deepHex: v },
                      }))
                    }
                  />
                </div>

                <div className="pt-4 border-t border-[var(--rj-border)]">
                  <p className="text-xs font-semibold text-[var(--rj-ink)] mb-2">
                    Heading Typography Style
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateData((p) => ({
                          ...p,
                          theme: { ...p.theme, fontMode: 'serif-editorial' },
                        }))
                      }
                      className={`px-4 py-2 text-sm rounded-md border ${
                        data.theme.fontMode === 'serif-editorial'
                          ? 'text-white border-transparent'
                          : 'bg-white border-[var(--rj-border)] text-[var(--rj-ink)]'
                      }`}
                      style={
                        data.theme.fontMode === 'serif-editorial'
                          ? { backgroundColor: 'var(--rj-pink)' }
                          : undefined
                      }
                    >
                      Luxury Editorial Serif
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateData((p) => ({
                          ...p,
                          theme: { ...p.theme, fontMode: 'clean-modern' },
                        }))
                      }
                      className={`px-4 py-2 text-sm rounded-md border ${
                        data.theme.fontMode === 'clean-modern'
                          ? 'text-white border-transparent'
                          : 'bg-white border-[var(--rj-border)] text-[var(--rj-ink)]'
                      }`}
                      style={
                        data.theme.fontMode === 'clean-modern'
                          ? { backgroundColor: 'var(--rj-pink)' }
                          : undefined
                      }
                    >
                      Clean Modern Sans
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[var(--rj-ink)]">
                  Section Visibility
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      ['showStats', 'Studio Stats Strip'],
                      ['showMarquee', 'Skills Marquee Divider'],
                      ['showWork', 'Portfolio Work Gallery'],
                      ['showServices', 'Services Overview Section'],
                      ['showPricing', 'Pricing Section'],
                      ['showAbout', 'About the Founder Section'],
                      ['showContact', 'Contact & Booking Form'],
                      ['showFloatingWhatsApp', 'Floating WhatsApp Icon'],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[var(--rj-border)] bg-[var(--rj-canvas)] cursor-pointer text-sm"
                    >
                      <span>{label}</span>
                      <input
                        type="checkbox"
                        checked={data.visibility[key]}
                        onChange={(e) =>
                          onUpdateData((p) => ({
                            ...p,
                            visibility: { ...p.visibility, [key]: e.target.checked },
                          }))
                        }
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* INQUIRIES INBOX TAB */}
          {activeTab === 'inquiries' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {(['all', 'new', 'replied', 'archived'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setInquiryFilter(st)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded-md border capitalize ${
                        inquiryFilter === st
                          ? 'text-white border-transparent'
                          : 'bg-white border-[var(--rj-border)] text-[var(--rj-ink-muted)]'
                      }`}
                      style={
                        inquiryFilter === st
                          ? { backgroundColor: 'var(--rj-pink)' }
                          : undefined
                      }
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <span className="text-xs text-[var(--rj-ink-muted)] tabular-nums">
                  {filteredInquiries.length} inquiries shown
                </span>
              </div>

              {filteredInquiries.length === 0 ? (
                <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-12 text-center">
                  <Inbox className="w-8 h-8 mx-auto text-[var(--rj-gold)]" />
                  <p className="mt-3 font-display text-xl text-[var(--rj-ink)]">
                    No inquiries here yet.
                  </p>
                  <p className="mt-1 text-sm text-[var(--rj-ink-muted)]">
                    Messages submitted from the “Book a Project” form on your website appear here
                    automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredInquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-2xl border border-[var(--rj-border)] bg-white p-5 sm:p-6 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-base font-semibold text-[var(--rj-ink)]">
                            {inq.name}
                          </p>
                          <p className="text-xs text-[var(--rj-ink-muted)] mt-0.5">
                            {inq.service} · {inq.budget} ·{' '}
                            {new Date(inq.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <select
                          value={inq.status}
                          onChange={(e) =>
                            onUpdateData((p) => ({
                              ...p,
                              inquiries: p.inquiries.map((item) =>
                                item.id === inq.id
                                  ? { ...item, status: e.target.value as InquiryStatus }
                                  : item
                              ),
                            }))
                          }
                          className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)]"
                        >
                          <option value="new">New</option>
                          <option value="replied">Replied</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>

                      <p className="text-sm text-[var(--rj-ink)] leading-relaxed">
                        {inq.message}
                      </p>

                      <div className="pt-3 border-t border-[var(--rj-border)] flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-medium text-[var(--rj-ink-muted)]">
                          Contact: {inq.contact}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={getWhatsAppUrl(
                              inq.contact.includes('@') ? data.contact.whatsapp : inq.contact,
                              `Hi ${inq.name}, thank you for contacting ${data.brandName} regarding ${inq.service}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white rounded-md"
                            style={{ backgroundColor: '#1f8a4c' }}
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                          {inq.contact.includes('@') && (
                            <a
                              href={getMailtoUrl(
                                inq.contact,
                                `Re: ${inq.service} — ${data.brandName}`
                              )}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--rj-border)] hover:border-[var(--rj-gold)]"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>Email</span>
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateData((p) => ({
                                ...p,
                                inquiries: p.inquiries.filter((item) => item.id !== inq.id),
                              }));
                              showToast('Inquiry deleted.');
                            }}
                            aria-label="Delete inquiry"
                            className="p-1.5 rounded-md border border-[var(--rj-border)] text-[var(--rj-pink)] hover:bg-[var(--rj-pink-soft)]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BACKUP & ACCESS TAB */}
          {activeTab === 'backup' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[var(--rj-ink)]">
                  Backup & Restore Website Content
                </h2>
                <p className="text-sm text-[var(--rj-ink-muted)]">
                  Since edits are stored locally in your browser, export a JSON backup file
                  whenever you make major updates so you can restore or transfer your portfolio
                  anytime.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      exportSiteDataJson(data);
                      showToast('Backup JSON downloaded.');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white rounded-md"
                    style={{ backgroundColor: 'var(--rj-pink)' }}
                  >
                    <Download className="w-4 h-4" />
                    <span>Export Backup JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-md border border-[var(--rj-border)] bg-white hover:border-[var(--rj-gold)]"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Import Backup JSON</span>
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    onChange={handleImportBackup}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-semibold text-[var(--rj-ink)]">
                    Local Admin PIN Lock
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--rj-gold)]">
                    {data.adminPinHash ? (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Enabled</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5" />
                        <span>Off</span>
                      </>
                    )}
                  </span>
                </div>
                <p className="text-sm text-[var(--rj-ink-muted)]">
                  Optional convenience PIN stored in this browser to keep visitors from
                  accidentally opening the editor screen.
                </p>

                <form onSubmit={handleSetPin} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <Field
                    label="New PIN (min 4 chars)"
                    value={newPin}
                    type="password"
                    onChange={setNewPin}
                  />
                  <Field
                    label="Confirm PIN"
                    value={confirmNewPin}
                    type="password"
                    onChange={setConfirmNewPin}
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2.5 text-sm font-medium text-white rounded-md"
                      style={{ backgroundColor: 'var(--rj-gold)' }}
                    >
                      Save PIN
                    </button>
                    {data.adminPinHash && (
                      <button
                        type="button"
                        onClick={handleRemovePin}
                        className="px-3 py-2.5 text-xs font-medium rounded-md border border-[var(--rj-border)] text-[var(--rj-pink)]"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </form>
                {pinMessage && (
                  <p className="text-xs font-medium text-[var(--rj-pink)]">{pinMessage}</p>
                )}
              </div>

              <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 space-y-4">
                <h2 className="font-display text-2xl font-semibold text-[var(--rj-ink)]">
                  Reset Website to Defaults
                </h2>
                <p className="text-sm text-[var(--rj-ink-muted)]">
                  Restore the original RJ Graphic Designs template, pink-and-gold theme, and
                  starter portfolio items. Export a backup first if you want to keep your edits.
                </p>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md border border-[var(--rj-pink)]/50 text-[var(--rj-pink)] hover:bg-[var(--rj-pink-soft)]"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset to Default Template</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onResetDefaults();
                        setConfirmReset(false);
                        setUnlocked(true);
                        showToast('Website reset to default studio content.');
                      }}
                      className="px-4 py-2.5 text-sm font-medium text-white rounded-md"
                      style={{ backgroundColor: 'var(--rj-pink)' }}
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-4 py-2.5 text-sm font-medium rounded-md border border-[var(--rj-border)]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'password';
}

function Field({ label, value, onChange, type = 'text' }: FieldProps) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] text-[var(--rj-ink)] focus:border-[var(--rj-pink)] focus:outline-none"
      />
    </div>
  );
}

interface TextAreaFieldProps {
  label: string;
  value: string;
  rows: number;
  onChange: (value: string) => void;
}

function TextAreaField({ label, value, rows, onChange }: TextAreaFieldProps) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] text-[var(--rj-ink)] focus:border-[var(--rj-pink)] focus:outline-none resize-y"
      />
    </div>
  );
}

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorField({ label, value, onChange }: ColorFieldProps) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-9 h-9 rounded border border-[var(--rj-border)] bg-white cursor-pointer shrink-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 px-2.5 py-2 text-xs font-mono rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)]"
        />
      </div>
    </div>
  );
}
