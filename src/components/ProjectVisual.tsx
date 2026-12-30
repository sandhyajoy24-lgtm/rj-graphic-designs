import { useState } from 'react';
import { Palette, Play } from 'lucide-react';
import type { ProjectItem } from '../types';
import { InstagramIcon } from './SocialIcons';

interface ProjectVisualProps {
  project: ProjectItem;
  instagramHandle: string;
  className?: string;
  inLightbox?: boolean;
}

export function ProjectVisual({
  project,
  instagramHandle,
  className = 'w-full h-full',
  inLightbox = false,
}: ProjectVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (project.videoUrl) {
    if (inLightbox) {
      return (
        <div className={`${className} bg-black flex items-center justify-center`}>
          <video
            src={project.videoUrl}
            poster={project.imageUrl || undefined}
            controls
            autoPlay
            playsInline
            preload="metadata"
            className="w-full h-full object-contain"
          >
            Your browser does not support video playback.
          </video>
        </div>
      );
    }

    return (
      <div className={`${className} relative bg-[#140d12] overflow-hidden`}>
        <video
          src={project.videoUrl}
          poster={project.imageUrl || undefined}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="w-full h-full object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 text-[var(--rj-pink)] flex items-center justify-center shadow-md"
        >
          <Play className="w-4 h-4 fill-current ml-0.5" />
        </span>
      </div>
    );
  }

  if (project.visualKind === 'social-grid' && !project.imageUrl) {
    return (
      <div
        className={`${className} relative flex items-center justify-center p-6 sm:p-8 overflow-hidden`}
        style={{
          background:
            'linear-gradient(145deg, var(--rj-surface-soft) 0%, #f5dde6 52%, var(--rj-gold-soft) 100%)',
        }}
      >
        <div className="w-full max-w-[300px] bg-white rounded-2xl border border-[var(--rj-border)] shadow-sm p-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--rj-border)]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
                style={{ backgroundColor: 'var(--rj-pink)' }}
              >
                RJ
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--rj-ink)] truncate">
                  @{instagramHandle.replace(/^@/, '')}
                </p>
                <p className="text-[11px] text-[var(--rj-ink-muted)] truncate">
                  Monthly Content Grid
                </p>
              </div>
            </div>
            <InstagramIcon className="w-4 h-4 text-[var(--rj-pink)] shrink-0" />
          </div>

          <div className="grid grid-cols-3 gap-1.5 py-3">
            {[
              { label: 'New Drop', bg: '#f7dde6', color: '#8f244e' },
              { label: 'Reel', bg: '#2a151e', color: '#e6c67b' },
              { label: 'Tips', bg: '#f4e8d0', color: '#6b4d16' },
              { label: 'Quote', bg: '#be346a', color: '#ffffff' },
              { label: 'Offer', bg: '#faedf2', color: '#2b1a22' },
              { label: 'Before', bg: '#e9d2aa', color: '#2a151e' },
            ].map((tile) => (
              <div
                key={tile.label}
                className="aspect-square rounded-md flex items-center justify-center text-[11px] font-medium px-1 text-center"
                style={{ backgroundColor: tile.bg, color: tile.color }}
              >
                {tile.label}
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[var(--rj-border)] text-[11px] text-[var(--rj-ink-muted)] tabular-nums">
            <span>30 posts / month</span>
            <span style={{ color: 'var(--rj-gold)' }} className="font-semibold">
              Brand Calendar
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (project.visualKind === 'editorial-card' && !project.imageUrl) {
    return (
      <div
        className={`${className} flex flex-col justify-between p-8`}
        style={{
          background:
            'linear-gradient(160deg, var(--rj-deep) 0%, #442230 100%)',
          color: '#fdf6f8',
        }}
      >
        <div className="flex items-center justify-between text-xs tracking-wide" style={{ color: 'var(--rj-gold-bright)' }}>
          <span>{project.category}</span>
          <span className="tabular-nums">{project.year}</span>
        </div>
        <div>
          <p className="font-display text-2xl sm:text-3xl leading-tight text-balance">
            {project.title}
          </p>
          <p className="mt-2 text-sm text-[#e8cfd9]">{project.client}</p>
        </div>
      </div>
    );
  }

  if (!project.imageUrl || imgFailed) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center gap-3 p-6 text-center`}
        style={{
          background:
            'linear-gradient(135deg, var(--rj-surface-soft) 0%, var(--rj-gold-soft) 100%)',
        }}
      >
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center bg-white border border-[var(--rj-border)]"
          style={{ color: 'var(--rj-pink)' }}
        >
          <Palette className="w-5 h-5" />
        </div>
        <div>
          <p className="font-display text-lg text-[var(--rj-ink)]">{project.title}</p>
          <p className="text-xs text-[var(--rj-ink-muted)] mt-0.5">{project.category}</p>
        </div>
      </div>
    );
  }

  const isUploadedLogo =
    project.category === 'Logo Designs' &&
    project.imageUrl.startsWith('/assets/aistudio/');

  if (isUploadedLogo) {
    return (
      <div className={`${className} bg-[#fafafa] flex items-center justify-center overflow-hidden p-3`}>
        <img
          src={project.imageUrl}
          alt={project.title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  const isUploadedMenuCard =
    project.category === 'Menu Cards' &&
    project.imageUrl.startsWith('/assets/aistudio/');

  if (isUploadedMenuCard) {
    return (
      <div className={`${className} bg-[#350b18] flex items-center justify-center overflow-hidden`}>
        <img
          src={project.imageUrl}
          alt={project.title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={
            inLightbox
              ? 'max-h-[72vh] w-auto max-w-full object-contain'
              : 'w-full h-full object-contain'
          }
        />
      </div>
    );
  }

  const isUploadedWebsiteScreenshot =
    project.category === 'Website Designing' &&
    project.imageUrl.startsWith('/assets/aistudio/');

  if (isUploadedWebsiteScreenshot) {
    const isMenuBanner = project.imageUrl.includes('web2_');
    const bgStyle = isMenuBanner
      ? {
          background:
            'linear-gradient(90deg, #1d0b15 0%, #2f0f21 40%, #4a1434 74%, #591a3d 100%)',
        }
      : { backgroundColor: '#22101a' };

    return (
      <div
        className={`${className} flex items-center justify-center overflow-hidden`}
        style={bgStyle}
      >
        <img
          src={project.imageUrl}
          alt={project.title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={
            inLightbox && !isMenuBanner
              ? 'w-full h-full object-cover'
              : isMenuBanner
                ? 'w-full h-auto block'
                : 'w-full h-full object-contain'
          }
        />
      </div>
    );
  }

  return (
    <img
      src={project.imageUrl}
      alt={project.title}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${className} object-cover`}
    />
  );
}
