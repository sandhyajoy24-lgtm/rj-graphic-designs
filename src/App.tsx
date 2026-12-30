import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { PublicPortfolio } from './components/PublicPortfolio';
import {
  applyThemeCssVars,
  loadSiteData,
  resetSiteData,
  saveSiteData,
} from './store';
import type { InquiryItem, SiteData } from './types';

function readRouteFromHash(): 'public' | 'admin' {
  return window.location.hash === '#admin' ? 'admin' : 'public';
}

export default function App() {
  const [siteData, setSiteData] = useState<SiteData>(() => loadSiteData());
  const [mode, setMode] = useState<'public' | 'admin'>(() => readRouteFromHash());
  const [storageNotice, setStorageNotice] = useState('');

  useEffect(() => {
    applyThemeCssVars(siteData.theme);
    document.title = `${siteData.brandName} — ${siteData.contact.ownerName}`;
  }, [siteData.theme, siteData.brandName, siteData.contact.ownerName]);

  useEffect(() => {
    const onHashChange = () => setMode(readRouteFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const updateSiteData = useCallback((updater: (prev: SiteData) => SiteData) => {
    setSiteData((prev) => {
      const next = { ...updater(prev), updatedAt: new Date().toISOString() };
      const result = saveSiteData(next);
      setStorageNotice(result.ok ? '' : result.error || 'Could not save changes.');
      return next;
    });
  }, []);

  const handleAddInquiry = useCallback(
    (inquiry: InquiryItem) => {
      updateSiteData((prev) => ({
        ...prev,
        inquiries: [inquiry, ...prev.inquiries],
      }));
    },
    [updateSiteData]
  );

  const handleResetDefaults = useCallback(() => {
    const fresh = resetSiteData();
    setSiteData(fresh);
    setStorageNotice('');
  }, []);

  const openAdmin = useCallback(() => {
    window.location.hash = 'admin';
    setMode('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const exitAdmin = useCallback(() => {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    setMode('public');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (mode === 'admin') {
    return (
      <AdminDashboard
        data={siteData}
        onUpdateData={updateSiteData}
        onResetDefaults={handleResetDefaults}
        onExitAdmin={exitAdmin}
        storageNotice={storageNotice}
      />
    );
  }

  return (
    <PublicPortfolio
      data={siteData}
      onOpenAdmin={openAdmin}
      onAddInquiry={handleAddInquiry}
    />
  );
}
