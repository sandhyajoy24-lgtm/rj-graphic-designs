import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  Lock,
  Mail,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import type { InquiryItem, ProjectItem, SiteData } from '../types';
import {
  createId,
  getInstagramUrl,
  getMailtoUrl,
  getTelUrl,
  getWhatsAppUrl,
} from '../store';
import { ProjectVisual } from './ProjectVisual';
import { BrandLogo, GoldFlourish, InstagramIcon, WhatsAppIcon } from './SocialIcons';

interface PublicPortfolioProps {
  data: SiteData;
  onOpenAdmin: () => void;
  onAddInquiry: (inquiry: InquiryItem) => void;
}

export function PublicPortfolio({
  data,
  onOpenAdmin,
  onAddInquiry,
}: PublicPortfolioProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [portraitImgFailed, setPortraitImgFailed] = useState(false);

  // Inquiry form state
  const [name, setName] = useState('');
  const [contactValue, setContactValue] = useState('');
  const [service, setService] = useState(data.services[0]?.title || 'AI Videos');
  const [budget, setBudget] = useState('Flexible');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedInquiry, setSubmittedInquiry] = useState<InquiryItem | null>(null);

  useEffect(() => {
    setHeroImgFailed(false);
  }, [data.hero.imageUrl]);

  useEffect(() => {
    setPortraitImgFailed(false);
  }, [data.about.portraitUrl]);

  // Group projects clearly under each service
  const serviceSections = useMemo(() => {
    const knownTitles = new Set(data.services.map((s) => s.title));
    const grouped = data.services.map((srv) => ({
      id: srv.id,
      title: srv.title,
      shortTag: srv.shortTag,
      description: srv.description,
      turnaround: srv.turnaround,
      projects: data.projects.filter((p) => p.category === srv.title),
    }));

    // Catch any custom project categories not matching a service title
    const extras = new Map<string, ProjectItem[]>();
    data.projects.forEach((p) => {
      if (!knownTitles.has(p.category)) {
        const list = extras.get(p.category) || [];
        list.push(p);
        extras.set(p.category, list);
      }
    });
    extras.forEach((projects, catTitle) => {
      grouped.push({
        id: `extra-${catTitle}`,
        title: catTitle,
        shortTag: 'Selected Work',
        description: '',
        turnaround: '',
        projects,
      });
    });

    if (activeCategory === 'All') return grouped;
    return grouped.filter((sec) => sec.title === activeCategory);
  }, [data.services, data.projects, activeCategory]);

  const flatVisibleProjects = useMemo(
    () => serviceSections.flatMap((sec) => sec.projects),
    [serviceSections]
  );

  const selectedIndex = useMemo(
    () => flatVisibleProjects.findIndex((p) => p.id === selectedProjectId),
    [flatVisibleProjects, selectedProjectId]
  );

  const selectedProject: ProjectItem | null =
    selectedIndex >= 0 ? flatVisibleProjects[selectedIndex] : null;

  useEffect(() => {
    if (!selectedProject) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProjectId(null);
      } else if (e.key === 'ArrowRight' && flatVisibleProjects.length > 1) {
        setSelectedProjectId(
          flatVisibleProjects[(selectedIndex + 1) % flatVisibleProjects.length].id
        );
      } else if (e.key === 'ArrowLeft' && flatVisibleProjects.length > 1) {
        setSelectedProjectId(
          flatVisibleProjects[
            (selectedIndex - 1 + flatVisibleProjects.length) % flatVisibleProjects.length
          ].id
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedProject, selectedIndex, flatVisibleProjects]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookService = (serviceTitle: string) => {
    setService(serviceTitle);
    setSubmittedInquiry(null);
    setSelectedProjectId(null);
    scrollToSection('contact');
  };

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim() || !contactValue.trim() || !message.trim()) {
      setFormError('Please enter your name, phone or email, and a brief note.');
      return;
    }
    const inquiry: InquiryItem = {
      id: createId('inq'),
      name: name.trim(),
      contact: contactValue.trim(),
      service: service.trim() || 'General Inquiry',
      budget,
      message: message.trim(),
      createdAt: new Date().toISOString(),
      status: 'new',
    };
    onAddInquiry(inquiry);
    setSubmittedInquiry(inquiry);
    setName('');
    setContactValue('');
    setMessage('');
  };

  const whatsAppGreeting = `Hi ${data.contact.ownerName}, I visited ${data.brandName} and would like to start a project.`;
  const marqueeLabels =
    data.services.length > 0
      ? data.services.map((s) => s.title)
      : ['AI Videos', 'Video Editing', 'Menu Cards', 'Logo Designs', 'Website Designing'];

  return (
    <div className="min-h-screen bg-[var(--rj-canvas)] text-[var(--rj-ink)]">
      {/* Top Bar (Strict 3-Zone Contract — Clean Agency Site, No Admin, No Reviews) */}
      <header className="sticky top-0 z-40 bg-[var(--rj-canvas)]/95 backdrop-blur-md border-b border-[var(--rj-border)]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 font-display text-lg sm:text-[22px] font-semibold tracking-tight text-[var(--rj-ink)] whitespace-nowrap shrink-0"
          >
            <BrandLogo
              src={data.logoUrl}
              alt={`${data.brandName} logo`}
              className="w-9 h-9 sm:w-10 sm:h-10"
            />
            <span>{data.brandName}</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--rj-ink-muted)]"
          >
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[var(--rj-pink)] transition-colors whitespace-nowrap shrink-0 py-1"
            >
              Home
            </button>
            {data.visibility.showWork && (
              <button
                type="button"
                onClick={() => scrollToSection('showcase')}
                className="hover:text-[var(--rj-pink)] transition-colors whitespace-nowrap shrink-0 py-1"
              >
                Showcase
              </button>
            )}
            {data.visibility.showServices && (
              <button
                type="button"
                onClick={() => scrollToSection('services')}
                className="hover:text-[var(--rj-pink)] transition-colors whitespace-nowrap shrink-0 py-1"
              >
                Services
              </button>
            )}
            {data.visibility.showPricing && (
              <button
                type="button"
                onClick={() => scrollToSection('pricing')}
                className="hover:text-[var(--rj-pink)] transition-colors whitespace-nowrap shrink-0 py-1"
              >
                Pricing
              </button>
            )}
            {data.visibility.showContact && (
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="hover:text-[var(--rj-pink)] transition-colors whitespace-nowrap shrink-0 py-1"
              >
                Contact
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white rounded-md transition-colors whitespace-nowrap shrink-0"
              style={{ backgroundColor: 'var(--rj-pink)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--rj-pink-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--rj-pink)';
              }}
            >
              Book a Project
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-[var(--rj-border)] bg-white text-[var(--rj-ink)]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--rj-border)] bg-white px-5 py-4 space-y-1">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full text-left px-3 py-3 text-sm font-medium text-[var(--rj-ink)] rounded-md hover:bg-[var(--rj-surface-soft)]"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('showcase')}
              className="w-full text-left px-3 py-3 text-sm font-medium text-[var(--rj-ink)] rounded-md hover:bg-[var(--rj-surface-soft)]"
            >
              Showcase
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="w-full text-left px-3 py-3 text-sm font-medium text-[var(--rj-ink)] rounded-md hover:bg-[var(--rj-surface-soft)]"
            >
              Services
            </button>
            {data.visibility.showPricing && (
              <button
                type="button"
                onClick={() => scrollToSection('pricing')}
                className="w-full text-left px-3 py-3 text-sm font-medium text-[var(--rj-ink)] rounded-md hover:bg-[var(--rj-surface-soft)]"
              >
                Pricing
              </button>
            )}
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="w-full text-left px-3 py-3 text-sm font-medium text-[var(--rj-ink)] rounded-md hover:bg-[var(--rj-surface-soft)]"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="w-full text-left px-3 py-3 text-sm font-medium text-[var(--rj-ink)] rounded-md hover:bg-[var(--rj-surface-soft)]"
            >
              Contact
            </button>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('contact')}
                className="w-full py-3 text-sm font-medium text-white rounded-md"
                style={{ backgroundColor: 'var(--rj-pink)' }}
              >
                Book a Project
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* Luxury Split-Screen Hero (Pink · Sapphire Blue · Champagne Gold) */}
        <section
          className="relative overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse 66% 62% at 88% 16%, rgba(30,79,138,0.18) 0%, transparent 62%), radial-gradient(ellipse 62% 60% at 8% 82%, rgba(190,52,106,0.20) 0%, transparent 62%), radial-gradient(ellipse 52% 48% at 52% 4%, rgba(212,175,99,0.24) 0%, transparent 60%), linear-gradient(155deg, #fff5f9 0%, #f5eaf4 48%, #eaf2fc 100%)',
          }}
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 pb-14 sm:pt-16 sm:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p
                  className="text-xs sm:text-sm font-semibold tracking-[0.08em]"
                  style={{ color: 'var(--rj-gold)' }}
                >
                  {data.hero.kicker}
                </p>

                <h1
                  className="mt-4 font-display font-semibold tracking-tight text-[var(--rj-ink)] leading-[1.08] text-balance"
                  style={{ fontSize: 'clamp(2.5rem, 4.6vw, 3.85rem)' }}
                >
                  {data.hero.headline}
                </h1>

                <p className="mt-5 text-[15px] sm:text-base leading-[1.65] text-[var(--rj-ink-muted)] max-w-[46ch]">
                  {data.hero.subheadline}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToSection('contact')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white rounded-md shadow-md transition-transform hover:scale-[1.02] whitespace-nowrap shrink-0"
                    style={{
                      background:
                        'linear-gradient(135deg, #be346a 0%, #8c3576 52%, #1e4f8a 100%)',
                    }}
                  >
                    <span>{data.hero.primaryCta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('showcase')}
                    className="inline-flex items-center gap-1.5 px-5 py-3 text-sm font-semibold border rounded-md bg-white/90 hover:bg-white transition-colors whitespace-nowrap shrink-0"
                    style={{
                      borderColor: 'rgba(30,79,138,0.35)',
                      color: 'var(--rj-blue)',
                    }}
                  >
                    <span>{data.hero.secondaryCta}</span>
                  </button>
                </div>

                {/* Direct Social Icon Row */}
                <div className="mt-9 pt-6 border-t border-[var(--rj-border)] flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                  <a
                    href={getWhatsAppUrl(data.contact.whatsapp, whatsAppGreeting)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[var(--rj-ink)] hover:text-[var(--rj-pink)] transition-colors whitespace-nowrap"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-[#1f8a4c]" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={getInstagramUrl(data.contact.instagramHandle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[var(--rj-ink)] hover:text-[var(--rj-pink)] transition-colors whitespace-nowrap"
                  >
                    <InstagramIcon className="w-4 h-4 text-[var(--rj-pink)]" />
                    <span>@{data.contact.instagramHandle.replace(/^@/, '')}</span>
                  </a>
                  <a
                    href={getMailtoUrl(data.contact.email, `Project Inquiry — ${data.brandName}`)}
                    className="inline-flex items-center gap-2 text-[var(--rj-ink)] hover:text-[var(--rj-pink)] transition-colors whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4 text-[var(--rj-gold)]" />
                    <span>Email</span>
                  </a>
                </div>
              </div>

              {/* Pink · Blue · Gold Gradient Framed Hero Studio Artwork */}
              <div className="lg:col-span-6 flex flex-col">
                <div
                  className="flex-1 p-[3px] rounded-[24px] shadow-xl"
                  style={{
                    background:
                      'linear-gradient(135deg, #be346a 0%, #d4af63 50%, #1e4f8a 100%)',
                  }}
                >
                  <div className="h-full p-2 rounded-[21px] bg-white/95">
                    <div className="relative h-full min-h-[290px] sm:min-h-[400px] rounded-[14px] overflow-hidden bg-[var(--rj-surface-soft)]">
                    {data.hero.imageUrl && !heroImgFailed ? (
                      <img
                        src={data.hero.imageUrl}
                        alt={`${data.brandName} pink and gold design studio`}
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center p-10 text-center"
                        style={{
                          background:
                            'linear-gradient(145deg, var(--rj-surface-soft) 0%, var(--rj-gold-soft) 100%)',
                        }}
                      >
                        <BrandLogo
                          src={data.logoUrl}
                          alt={`${data.brandName} logo`}
                          className="w-24 h-24"
                          frameClassName="bg-white border border-[var(--rj-border)] rounded-2xl p-1"
                        />
                        <p className="mt-4 font-display text-2xl text-[var(--rj-ink)]">
                          {data.brandName}
                        </p>
                      </div>
                    )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean Studio Strip Below Hero */}
            {data.visibility.showStats && data.stats.length > 0 && (
              <div className="mt-12 rounded-2xl border border-[#1e4f8a]/20 bg-white/85 backdrop-blur-sm px-6 py-6 sm:px-8 sm:py-7 grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center sm:text-left shadow-sm">
                {data.stats.map((stat, idx) => {
                  const colors = ['#be346a', '#1e4f8a', '#b0822d', '#1e4f8a'];
                  return (
                    <div key={stat.id}>
                      <p
                        className="font-display text-3xl sm:text-4xl font-semibold tabular-nums"
                        style={{ color: colors[idx % colors.length] }}
                      >
                        {stat.value}
                      </p>
                      <p className="mt-1 text-xs sm:text-sm font-medium text-[var(--rj-ink-muted)]">
                        {stat.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Quiet Editorial Marquee */}
        {data.visibility.showMarquee && (
          <div
            aria-hidden="true"
            className="overflow-hidden py-3.5 border-y border-[#d4af63]/45"
            style={{
              background:
                'linear-gradient(90deg, #142c4d 0%, #1e4f8a 26%, #7d2552 52%, #be346a 76%, #142c4d 100%)',
              color: '#fff8fa',
            }}
          >
            <div className="rj-marquee-track flex items-center gap-8 text-xs sm:text-sm font-medium tracking-[0.06em]">
              {[...marqueeLabels, ...marqueeLabels, ...marqueeLabels, ...marqueeLabels].map(
                (label, idx) => (
                  <span key={`${label}-${idx}`} className="inline-flex items-center gap-8 whitespace-nowrap">
                    <span>{label}</span>
                    <span style={{ color: 'var(--rj-gold-bright)' }}>◆</span>
                  </span>
                )
              )}
            </div>
          </div>
        )}

        {/* Categorized Portfolio Showcase — Each Service Has Its Own Dedicated Section */}
        {data.visibility.showWork && (
          <section id="showcase" className="scroll-mt-16">
            {/* Showcase Intro + Category Filter Bar */}
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-16 sm:pt-20 pb-10 text-center">
              <p
                className="text-xs sm:text-sm font-semibold tracking-[0.08em]"
                style={{ color: 'var(--rj-blue)' }}
              >
                Portfolio Showcase
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--rj-ink)] text-balance">
                Every service, curated clearly.
              </h2>
              <p className="mt-3 font-display italic text-base sm:text-lg text-[var(--rj-ink-muted)] max-w-xl mx-auto">
                “Design is the silent ambassador of your brand.”
              </p>
              <div className="mt-4 flex justify-center">
                <GoldFlourish className="w-40 h-5 text-[var(--rj-gold)]" />
              </div>

              {/* Clean Category Switcher */}
              <div
                role="tablist"
                aria-label="Filter by service category"
                className="mt-8 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeCategory === 'All'}
                  onClick={() => setActiveCategory('All')}
                  className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                    activeCategory === 'All'
                      ? 'text-white border-transparent'
                      : 'bg-white text-[var(--rj-ink-muted)] border-[var(--rj-border)] hover:text-[var(--rj-blue)] hover:border-[var(--rj-blue)]/50'
                  }`}
                  style={
                    activeCategory === 'All'
                      ? {
                          background:
                            'linear-gradient(135deg, #be346a 0%, #1e4f8a 100%)',
                        }
                      : undefined
                  }
                >
                  All Services
                </button>
                {data.services.map((srv) => {
                  const isActive = activeCategory === srv.title;
                  return (
                    <button
                      key={srv.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(srv.title)}
                      className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'text-white border-transparent'
                          : 'bg-white text-[var(--rj-ink-muted)] border-[var(--rj-border)] hover:text-[var(--rj-blue)] hover:border-[var(--rj-blue)]/50'
                      }`}
                      style={
                        isActive
                          ? {
                              background:
                                'linear-gradient(135deg, #be346a 0%, #1e4f8a 100%)',
                            }
                          : undefined
                      }
                    >
                      {srv.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Creative Asymmetric Lookbook Band Per Service Category */}
            {serviceSections.map((sec, idx) => {
              const themes = [
                {
                  bg: 'linear-gradient(150deg, #fff3f8 0%, #fce3ee 100%)',
                  accent: '#be346a',
                  frame: 'linear-gradient(135deg, #be346a 0%, #d4af63 100%)',
                  quote: 'Imagination rendered into motion that stops the scroll.',
                },
                {
                  bg: 'linear-gradient(150deg, #eef4fc 0%, #dde9fa 100%)',
                  accent: '#1e4f8a',
                  frame: 'linear-gradient(135deg, #1e4f8a 0%, #d4af63 100%)',
                  quote: 'Rhythm, color, and storytelling in every cut.',
                },
                {
                  bg: 'linear-gradient(150deg, #fdf6e9 0%, #f6e7c9 100%)',
                  accent: '#9c701f',
                  frame: 'linear-gradient(135deg, #d4af63 0%, #be346a 100%)',
                  quote: 'First impressions at the table begin before the first bite.',
                },
                {
                  bg: 'linear-gradient(150deg, #fceef5 0%, #e9eefb 100%)',
                  accent: '#1e4f8a',
                  frame: 'linear-gradient(135deg, #be346a 0%, #1e4f8a 100%)',
                  quote: 'A signature mark built to stay in memory.',
                },
                {
                  bg: 'linear-gradient(150deg, #edf4fc 0%, #f7eef3 100%)',
                  accent: '#be346a',
                  frame: 'linear-gradient(135deg, #1e4f8a 0%, #be346a 100%)',
                  quote: 'Your digital storefront, open with effortless poise.',
                },
                {
                  bg: 'linear-gradient(150deg, #fdf5e7 0%, #fae6f0 100%)',
                  accent: '#9c701f',
                  frame: 'linear-gradient(135deg, #d4af63 0%, #1e4f8a 100%)',
                  quote: 'Consistency turns quiet pages into living brands.',
                },
              ];
              const theme = themes[idx % themes.length];
              const serviceQuoteMap: Record<string, string> = {
                'AI Videos': 'Imagination rendered into motion that stops the scroll.',
                'Video Editing': 'Rhythm, color, and storytelling in every cut.',
                'Menu Cards': 'First impressions at the table begin before the first bite.',
                'Logo Designs': 'A signature mark built to stay in memory.',
                'Website Designing': 'Your digital storefront, open with effortless poise.',
                'Social Media Page Managements':
                  'Consistency turns quiet pages into living brands.',
              };
              const bandQuote = serviceQuoteMap[sec.title] || theme.quote;
              const reverseSpotlight = idx % 2 === 1;

              return (
                <div key={sec.id}>
                  <div
                    className="border-t border-[var(--rj-border)]"
                    style={{ background: theme.bg }}
                  >
                    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-18">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-black/10">
                        <div>
                          <p
                            className="text-xs font-semibold tracking-[0.08em]"
                            style={{ color: theme.accent }}
                          >
                            {String(idx + 1).padStart(2, '0')} · {sec.shortTag}
                          </p>
                          <h3 className="mt-1.5 font-display text-2xl sm:text-4xl font-semibold text-[var(--rj-ink)]">
                            {sec.title}
                          </h3>
                          <p className="mt-2 font-display italic text-sm sm:text-base text-[var(--rj-ink-muted)] max-w-[52ch]">
                            “{bandQuote}”
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleBookService(sec.title)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-md bg-white/90 border border-black/10 hover:bg-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-end"
                          style={{ color: theme.accent }}
                        >
                          <span>Book {sec.title.split(' ')[0]}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>

                      {sec.projects.length === 0 ? (
                        <p className="pt-8 text-sm text-[var(--rj-ink-muted)]">
                          Portfolio samples coming soon.
                        </p>
                      ) : (
                        <div className="mt-9 grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
                          {sec.projects.map((project, pIdx) => {
                            const isPair = sec.projects.length === 2;
                            const spanClass = isPair
                              ? reverseSpotlight
                                ? pIdx === 0
                                  ? 'lg:col-span-5'
                                  : 'lg:col-span-7'
                                : pIdx === 0
                                  ? 'lg:col-span-7'
                                  : 'lg:col-span-5'
                              : 'lg:col-span-6';
                            return (
                              <article
                                key={project.id}
                                className={`group flex flex-col ${spanClass}`}
                              >
                                <button
                                  type="button"
                                  onClick={() => setSelectedProjectId(project.id)}
                                  className="w-full h-full text-left flex flex-col p-[2px] rounded-[20px] shadow-sm hover:shadow-lg transition-shadow"
                                  style={{ background: theme.frame }}
                                >
                                  <div className="flex flex-col flex-1 rounded-[18px] overflow-hidden bg-white">
                                    <div className="relative w-full aspect-[4/3] lg:flex-1 lg:min-h-[290px] overflow-hidden bg-[var(--rj-surface-soft)]">
                                      <div className="w-full h-full transition-transform duration-500 group-hover:scale-[1.04]">
                                        <ProjectVisual
                                          project={project}
                                          instagramHandle={data.contact.instagramHandle}
                                        />
                                      </div>
                                      <div className="absolute inset-0 bg-gradient-to-t from-[#142c4d]/75 via-[#142c4d]/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-white">
                                          <span>
                                            {project.videoUrl ? 'Watch Video' : 'View Showcase'}
                                          </span>
                                          <ArrowUpRight className="w-4 h-4 text-[#f0cf80]" />
                                        </span>
                                      </div>
                                    </div>

                                    <div className="px-5 py-4 sm:px-6 sm:py-5 flex items-start justify-between gap-4">
                                      <div className="min-w-0">
                                        <h4 className="font-display text-lg sm:text-xl font-semibold text-[var(--rj-ink)] truncate">
                                          {project.title}
                                        </h4>
                                        <p className="mt-1 text-xs text-[var(--rj-ink-muted)] truncate">
                                          {project.client} · {project.year}
                                        </p>
                                      </div>
                                      <span
                                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-[var(--rj-canvas)] border border-[var(--rj-border)]"
                                        style={{ color: theme.accent }}
                                      >
                                        <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                      </span>
                                    </div>
                                  </div>
                                </button>
                              </article>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Mid-Showcase Creative Quote Interlude */}
                  {activeCategory === 'All' && idx === 2 && (
                    <div
                      className="border-t border-[#d4af63]/35 text-center px-5 py-12 sm:py-14"
                      style={{
                        background:
                          'linear-gradient(120deg, #142c4d 0%, #1e4f8a 45%, #7c2453 100%)',
                        color: '#ffffff',
                      }}
                    >
                      <div className="max-w-2xl mx-auto">
                        <GoldFlourish className="w-36 h-4 mx-auto text-[#e4c273]" />
                        <p className="mt-4 font-display italic text-2xl sm:text-3xl leading-snug text-balance">
                          “Every color tells a story, every frame holds a feeling.”
                        </p>
                        <p className="mt-3 text-xs tracking-[0.08em] text-[#f0d8a3]">
                          RJ Graphic Designs · Creative Studio
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* Concise Services Index Band */}
        {data.visibility.showServices && (
          <section
            id="services"
            className="text-white scroll-mt-16"
            style={{
              background:
                'linear-gradient(145deg, #142c4d 0%, #1d3c68 48%, #4d1d3d 100%)',
            }}
          >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-white/15">
                <div>
                  <p
                    className="text-xs sm:text-sm font-semibold tracking-[0.08em]"
                    style={{ color: 'var(--rj-gold-bright)' }}
                  >
                    Services Overview
                  </p>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-white">
                    Six signature studio offerings.
                  </h2>
                </div>
                <p className="text-sm text-[#e2c8d3] max-w-xs">
                  Clear pricing, prompt revisions, and direct support.
                </p>
              </div>

              <div className="divide-y divide-white/12">
                {data.services.map((srv, index) => (
                  <div
                    key={srv.id}
                    className="py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span
                        className="text-xs font-semibold tabular-nums shrink-0"
                        style={{ color: 'var(--rj-gold-bright)' }}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-xl sm:text-2xl font-medium text-white">
                          {srv.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#d9bec8] mt-0.5">
                          {srv.shortTag} · {srv.turnaround}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBookService(srv.title)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#f4dfb0] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
                    >
                      <span>Inquire</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Transparent Editable Pricing Section */}
        {data.visibility.showPricing && data.pricingPlans.length > 0 && (
          <section
            id="pricing"
            className="border-b border-[var(--rj-border)] scroll-mt-16"
            style={{
              background:
                'radial-gradient(ellipse 65% 55% at 12% 18%, rgba(190,52,106,0.14) 0%, transparent 64%), radial-gradient(ellipse 65% 55% at 88% 20%, rgba(30,79,138,0.14) 0%, transparent 64%), radial-gradient(ellipse 55% 48% at 50% 95%, rgba(212,175,99,0.22) 0%, transparent 65%), linear-gradient(180deg, #fdf1f6 0%, #edf3fc 52%, #fbf3e6 100%)',
            }}
          >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-22">
              <div className="text-center max-w-xl mx-auto">
                <p
                  className="text-xs sm:text-sm font-semibold tracking-[0.08em]"
                  style={{ color: 'var(--rj-gold)' }}
                >
                  Transparent Pricing
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--rj-ink)] text-balance">
                  Starting rates for every service.
                </h2>
                <div className="mt-4 flex justify-center">
                  <GoldFlourish className="w-40 h-5 text-[var(--rj-gold)]" />
                </div>
              </div>

              <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.pricingPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className={`rounded-2xl bg-white p-6 sm:p-7 flex flex-col justify-between transition-colors ${
                      plan.featured
                        ? 'border-2 border-[var(--rj-gold)]/70'
                        : 'border border-[var(--rj-border)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--rj-ink-muted)]">
                        <span className="font-medium" style={{ color: 'var(--rj-gold)' }}>
                          {plan.turnaround}
                        </span>
                        {plan.featured && (
                          <span
                            className="font-semibold"
                            style={{ color: 'var(--rj-pink)' }}
                          >
                            Popular
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 font-display text-xl sm:text-2xl font-semibold text-[var(--rj-ink)] leading-snug">
                        {plan.service}
                      </h3>

                      <div className="mt-4 flex items-baseline gap-2">
                        <span
                          className="font-display text-3xl sm:text-4xl font-semibold tabular-nums"
                          style={{ color: 'var(--rj-pink)' }}
                        >
                          {plan.price}
                        </span>
                        <span className="text-xs text-[var(--rj-ink-muted)]">
                          {plan.unit}
                        </span>
                      </div>

                      <p className="mt-3 text-sm text-[var(--rj-ink-muted)] leading-relaxed">
                        {plan.summary}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleBookService(plan.service)}
                      className="mt-6 w-full py-2.5 text-sm font-medium rounded-md border transition-colors"
                      style={
                        plan.featured
                          ? {
                              backgroundColor: 'var(--rj-pink)',
                              borderColor: 'var(--rj-pink)',
                              color: '#ffffff',
                            }
                          : {
                              borderColor: 'var(--rj-border)',
                              color: 'var(--rj-ink)',
                              backgroundColor: 'var(--rj-canvas)',
                            }
                      }
                    >
                      Book Now
                    </button>
                  </div>
                ))}
              </div>

              <p className="mt-8 text-center text-xs text-[var(--rj-ink-muted)]">
                Final quotes depend on project scope. Message on WhatsApp for custom bundle rates.
              </p>
            </div>
          </section>
        )}

        {/* Concise Founder / About Section */}
        {data.visibility.showAbout && (
          <section
            id="about"
            className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24 scroll-mt-16"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
              <div className="lg:col-span-5">
                <div className="h-full p-2.5 rounded-[22px] border border-[var(--rj-gold)]/45 bg-white">
                  <div className="h-full min-h-[290px] rounded-[14px] overflow-hidden">
                    {data.about.portraitUrl && !portraitImgFailed ? (
                      <img
                        src={data.about.portraitUrl}
                        alt={data.contact.ownerName}
                        referrerPolicy="no-referrer"
                        onError={() => setPortraitImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-full h-full p-8 sm:p-10 flex flex-col justify-between text-white"
                        style={{
                          background:
                            'linear-gradient(150deg, #142c4d 0%, #1e4f8a 42%, #852856 100%)',
                        }}
                      >
                        <BrandLogo
                          src={data.logoUrl}
                          alt={`${data.brandName} logo`}
                          className="w-20 h-20"
                          frameClassName="bg-white border border-[#d4af63]/60 rounded-2xl p-1 shadow-sm"
                        />
                        <div className="pt-10">
                          <p className="font-display text-3xl font-semibold leading-tight">
                            {data.contact.ownerName}
                          </p>
                          <p
                            className="mt-1.5 text-sm"
                            style={{ color: 'var(--rj-gold-bright)' }}
                          >
                            {data.about.signatureRole}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-center">
                <p
                  className="text-xs sm:text-sm font-semibold tracking-[0.08em]"
                  style={{ color: 'var(--rj-gold)' }}
                >
                  About the Studio
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--rj-ink)] text-balance">
                  {data.about.heading}
                </h2>
                <p className="mt-4 text-[15px] sm:text-base text-[var(--rj-ink-muted)] leading-[1.7] max-w-[54ch]">
                  {data.about.story}
                </p>

                {data.about.processSteps.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-[var(--rj-border)] grid grid-cols-1 sm:grid-cols-3 gap-5">
                    {data.about.processSteps.map((step) => (
                      <div key={step.id}>
                        <p className="font-display text-lg font-semibold text-[var(--rj-ink)]">
                          {step.title}
                        </p>
                        <p className="mt-1 text-xs sm:text-sm text-[var(--rj-ink-muted)]">
                          {step.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Contact & Project Booking */}
        {data.visibility.showContact && (
          <section
            id="contact"
            className="border-t border-[var(--rj-border)] scroll-mt-16"
            style={{
              background:
                'linear-gradient(145deg, #fcebf2 0%, #ebf2fc 55%, #fbf3e5 100%)',
            }}
          >
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-22">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                <div className="lg:col-span-5 space-y-6">
                  <div>
                    <p
                      className="text-xs sm:text-sm font-semibold tracking-[0.08em]"
                      style={{ color: 'var(--rj-gold)' }}
                    >
                      Get in Touch
                    </p>
                    <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--rj-ink)] text-balance">
                      Start your next design project.
                    </h2>
                    <p className="mt-3 text-sm sm:text-[15px] text-[var(--rj-ink-muted)]">
                      Message directly on WhatsApp, Instagram, Email, or Phone.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[var(--rj-border)] bg-white divide-y divide-[var(--rj-border)]">
                    <a
                      href={getWhatsAppUrl(data.contact.whatsapp, whatsAppGreeting)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-4 p-4 sm:p-5 hover:bg-[var(--rj-canvas)] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className="w-10 h-10 rounded-md flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: '#1f8a4c' }}
                        >
                          <WhatsAppIcon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-[var(--rj-ink-muted)]">WhatsApp</p>
                          <p className="text-sm font-semibold text-[var(--rj-ink)] tabular-nums truncate">
                            +91 {data.contact.whatsapp}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[var(--rj-gold)] shrink-0" />
                    </a>

                    <a
                      href={getInstagramUrl(data.contact.instagramHandle)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-4 p-4 sm:p-5 hover:bg-[var(--rj-canvas)] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className="w-10 h-10 rounded-md flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: 'var(--rj-pink)' }}
                        >
                          <InstagramIcon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-[var(--rj-ink-muted)]">Instagram</p>
                          <p className="text-sm font-semibold text-[var(--rj-ink)] truncate">
                            @{data.contact.instagramHandle.replace(/^@/, '')}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[var(--rj-gold)] shrink-0" />
                    </a>

                    <a
                      href={getMailtoUrl(
                        data.contact.email,
                        `Project Inquiry — ${data.brandName}`
                      )}
                      className="flex items-center justify-between gap-4 p-4 sm:p-5 hover:bg-[var(--rj-canvas)] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className="w-10 h-10 rounded-md flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: 'var(--rj-gold)' }}
                        >
                          <Mail className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-[var(--rj-ink-muted)]">Email</p>
                          <p className="text-sm font-semibold text-[var(--rj-ink)] truncate">
                            {data.contact.email}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[var(--rj-gold)] shrink-0" />
                    </a>

                    <a
                      href={getTelUrl(data.contact.phone)}
                      className="flex items-center justify-between gap-4 p-4 sm:p-5 hover:bg-[var(--rj-canvas)] transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-md flex items-center justify-center border border-[var(--rj-border)] bg-[var(--rj-surface-soft)] shrink-0">
                          <Phone className="w-4 h-4 text-[var(--rj-ink)]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-[var(--rj-ink-muted)]">Mobile</p>
                          <p className="text-sm font-semibold text-[var(--rj-ink)] tabular-nums truncate">
                            +91 {data.contact.phone}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[var(--rj-gold)] shrink-0" />
                    </a>
                  </div>
                </div>

                {/* Clean Inquiry Form */}
                <div className="lg:col-span-7">
                  <div className="rounded-2xl border border-[var(--rj-border)] bg-white p-6 sm:p-8">
                    {submittedInquiry ? (
                      <div className="py-8 text-center">
                        <div
                          className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
                          style={{
                            backgroundColor: 'var(--rj-pink-soft)',
                            color: 'var(--rj-pink)',
                          }}
                        >
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <h3 className="mt-4 font-display text-2xl font-semibold text-[var(--rj-ink)]">
                          Request received.
                        </h3>
                        <p className="mt-2 text-sm text-[var(--rj-ink-muted)] max-w-sm mx-auto">
                          Send this brief on WhatsApp too for the quickest reply.
                        </p>
                        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                          <a
                            href={getWhatsAppUrl(
                              data.contact.whatsapp,
                              `Hi ${data.contact.ownerName}, I am ${submittedInquiry.name}. I need ${submittedInquiry.service}.\nContact: ${submittedInquiry.contact}\nDetails: ${submittedInquiry.message}`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white rounded-md"
                            style={{ backgroundColor: '#1f8a4c' }}
                          >
                            <WhatsAppIcon className="w-4 h-4" />
                            <span>Send on WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => setSubmittedInquiry(null)}
                            className="px-5 py-2.5 text-sm font-medium text-[var(--rj-ink)] border border-[var(--rj-border)] rounded-md hover:border-[var(--rj-gold)]"
                          >
                            New Message
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleInquirySubmit} className="space-y-4">
                        <h3 className="font-display text-2xl font-semibold text-[var(--rj-ink)]">
                          Book a Project
                        </h3>

                        {formError && (
                          <p
                            role="alert"
                            className="rounded-md bg-[var(--rj-pink-soft)] px-4 py-2.5 text-sm text-[var(--rj-ink)]"
                          >
                            {formError}
                          </p>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="inq-name"
                              className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5"
                            >
                              Name
                            </label>
                            <input
                              id="inq-name"
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Your name"
                              className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] focus:border-[var(--rj-pink)] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="inq-contact"
                              className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5"
                            >
                              Phone or Email
                            </label>
                            <input
                              id="inq-contact"
                              type="text"
                              value={contactValue}
                              onChange={(e) => setContactValue(e.target.value)}
                              placeholder="WhatsApp number or email"
                              className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] focus:border-[var(--rj-pink)] focus:outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="inq-service"
                              className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5"
                            >
                              Service
                            </label>
                            <select
                              id="inq-service"
                              value={service}
                              onChange={(e) => setService(e.target.value)}
                              className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] focus:border-[var(--rj-pink)] focus:outline-none"
                            >
                              {data.services.map((s) => (
                                <option key={s.id} value={s.title}>
                                  {s.title}
                                </option>
                              ))}
                              <option value="Complete Brand Package">Complete Brand Package</option>
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor="inq-budget"
                              className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5"
                            >
                              Timeline
                            </label>
                            <select
                              id="inq-budget"
                              value={budget}
                              onChange={(e) => setBudget(e.target.value)}
                              className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] focus:border-[var(--rj-pink)] focus:outline-none"
                            >
                              <option value="Flexible">Flexible</option>
                              <option value="Urgent (24–48 hrs)">Urgent (24–48 hrs)</option>
                              <option value="Monthly Plan">Monthly Plan</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="inq-message"
                            className="block text-xs font-semibold text-[var(--rj-ink)] mb-1.5"
                          >
                            Brief
                          </label>
                          <textarea
                            id="inq-message"
                            rows={3}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Share a quick idea about your project..."
                            className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[var(--rj-border)] bg-[var(--rj-canvas)] focus:border-[var(--rj-pink)] focus:outline-none resize-y"
                          />
                        </div>

                        <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                          <button
                            type="submit"
                            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white rounded-md transition-colors"
                            style={{ backgroundColor: 'var(--rj-pink)' }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--rj-pink-hover)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'var(--rj-pink)';
                            }}
                          >
                            <span>Send Request</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>

                          <a
                            href={getWhatsAppUrl(data.contact.whatsapp, whatsAppGreeting)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--rj-ink)] hover:text-[var(--rj-pink)] transition-colors"
                          >
                            <WhatsAppIcon className="w-4 h-4 text-[#1f8a4c]" />
                            <span>Chat on WhatsApp</span>
                          </a>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Clean Agency Footer (No Admin Button Shown to Visitors) */}
      <footer
        className="text-white"
        style={{
          background:
            'linear-gradient(135deg, #122642 0%, #1d3962 52%, #3a192e 100%)',
        }}
      >
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-white/15">
            <div className="flex items-center gap-3.5">
              <BrandLogo
                src={data.logoUrl}
                alt={`${data.brandName} logo`}
                className="w-11 h-11"
                frameClassName="bg-white border border-[#d4af63]/50 rounded-xl p-0.5"
              />
              <div>
                <p className="font-display text-xl font-semibold text-white">
                  {data.brandName}
                </p>
                <p className="text-xs text-[#e3c8d2]">{data.contact.domainDisplay}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <a
                href={getWhatsAppUrl(data.contact.whatsapp, whatsAppGreeting)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center text-white hover:border-[#d4af63] hover:text-[#d4af63] transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
              </a>
              <a
                href={getInstagramUrl(data.contact.instagramHandle)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center text-white hover:border-[#d4af63] hover:text-[#d4af63] transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={getMailtoUrl(data.contact.email)}
                aria-label="Email"
                className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center text-white hover:border-[#d4af63] hover:text-[#d4af63] transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#ccb2bc]">
            <p>
              © {new Date().getFullYear()} {data.brandName}. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <p className="tabular-nums">
                +91 {data.contact.phone} · {data.contact.email}
              </p>
              <button
                type="button"
                onClick={onOpenAdmin}
                aria-label="Owner access"
                title="Owner access"
                className="p-1.5 rounded text-[#9d808c] hover:text-[#d4af63] transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Compact Floating WhatsApp Button */}
      {data.visibility.showFloatingWhatsApp && (
        <a
          href={getWhatsAppUrl(data.contact.whatsapp, whatsAppGreeting)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg transition-transform hover:scale-105"
          style={{ backgroundColor: '#1f8a4c' }}
        >
          <WhatsAppIcon className="w-6 h-6" />
        </a>
      )}

      {/* Portfolio Lightbox Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedProjectId(null)}
        >
          <div
            className={`w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[var(--rj-border)] shadow-2xl ${
              selectedProject.category === 'Website Designing' &&
              selectedProject.imageUrl.startsWith('/assets/aistudio/')
                ? 'max-w-5xl'
                : selectedProject.category === 'Menu Cards' &&
                    selectedProject.imageUrl.startsWith('/assets/aistudio/')
                  ? 'max-w-3xl'
                  : 'max-w-4xl'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`relative overflow-hidden ${
                selectedProject.imageUrl.includes('web_1_')
                  ? 'aspect-[1096/519] bg-[#22101a]'
                  : selectedProject.imageUrl.includes('web2_')
                    ? 'min-h-[260px] sm:min-h-[320px] flex items-center justify-center'
                    : selectedProject.category === 'Menu Cards' &&
                        selectedProject.imageUrl.startsWith('/assets/aistudio/')
                      ? 'bg-[#350b18] flex items-center justify-center p-2 sm:p-4'
                      : 'aspect-[16/10] bg-[var(--rj-surface-soft)]'
              }`}
              style={
                selectedProject.imageUrl.includes('web2_')
                  ? {
                      background:
                        'linear-gradient(90deg, #1d0b15 0%, #2f0f21 40%, #4a1434 74%, #591a3d 100%)',
                    }
                  : undefined
              }
            >
              {selectedProject.externalUrl && !selectedProject.videoUrl ? (
                <a
                  href={selectedProject.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${selectedProject.title} website`}
                  className="group/lightbox flex items-center justify-center self-stretch w-full relative"
                >
                  <ProjectVisual
                    project={selectedProject}
                    instagramHandle={data.contact.instagramHandle}
                    inLightbox
                  />
                  <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white/95 text-[var(--rj-ink)] text-xs font-semibold shadow-md border border-[var(--rj-border)] transition-transform group-hover/lightbox:scale-[1.03]">
                    <span>Visit Website</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--rj-pink)]" />
                  </span>
                </a>
              ) : (
                <ProjectVisual
                  project={selectedProject}
                  instagramHandle={data.contact.instagramHandle}
                  inLightbox
                />
              )}
              <button
                type="button"
                onClick={() => setSelectedProjectId(null)}
                aria-label="Close project preview"
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 text-[var(--rj-ink)] border border-[var(--rj-border)] flex items-center justify-center hover:bg-white shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>

              {flatVisibleProjects.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous project"
                    onClick={() => {
                      setSelectedProjectId(
                        flatVisibleProjects[
                          (selectedIndex - 1 + flatVisibleProjects.length) %
                            flatVisibleProjects.length
                        ].id
                      );
                    }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[var(--rj-ink)] border border-[var(--rj-border)] flex items-center justify-center hover:bg-white shadow-sm"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next project"
                    onClick={() => {
                      setSelectedProjectId(
                        flatVisibleProjects[(selectedIndex + 1) % flatVisibleProjects.length].id
                      );
                    }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[var(--rj-ink)] border border-[var(--rj-border)] flex items-center justify-center hover:bg-white shadow-sm"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--rj-ink-muted)]">
                <span className="font-semibold" style={{ color: 'var(--rj-pink)' }}>
                  {selectedProject.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{selectedProject.year}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProject.client}</span>
              </div>

              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[var(--rj-ink)]">
                {selectedProject.title}
              </h3>

              <p className="mt-2.5 text-sm sm:text-[15px] text-[var(--rj-ink-muted)] leading-relaxed">
                {selectedProject.summary}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleBookService(selectedProject.category)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white rounded-md"
                  style={{ backgroundColor: 'var(--rj-pink)' }}
                >
                  <span>Book Similar Design</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {selectedProject.externalUrl && (
                  <a
                    href={selectedProject.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[var(--rj-ink)] border border-[var(--rj-border)] rounded-md hover:border-[var(--rj-gold)]"
                  >
                    <span>Visit Website</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
