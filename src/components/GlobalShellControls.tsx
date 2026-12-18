import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import Fuse from 'fuse.js';
import { Search, ShieldCheck, ShieldAlert, Lock, X } from 'lucide-react';
import type { SearchDocument } from '../lib/contentLoader';
import {
  getStoredSpoilerLimit,
  setStoredSpoilerLimit,
  isSpoilerLocked,
  type SpoilerFilterLevel,
} from '../lib/spoilerGuard';
import { sanitizeSearchQuery, SECURITY_POSTURE_ITEMS } from '../lib/security';
import { trackActivity } from '../lib/activityTracker';

interface Props {
  searchDocs: SearchDocument[];
  activePath: string;
}

const ARC_LINKS = [
  { id: 'home', href: '/', roman: 'I', label: 'Kịch Bản 1.0', sub: 'BURNED TO CINDERS' },
  { id: 'characters', href: '/characters', roman: 'II', label: 'Nhân Vật', sub: 'REPERTOIRE' },
  { id: 'analysis', href: '/analysis', roman: 'III', label: 'Phân Tích & Giả Thuyết', sub: 'MA TRẬN 1.0 → 2.0' },
  { id: 'codex', href: '/codex', roman: 'IV', label: 'Bách Khoa 1.0', sub: 'CODEX & REFERENCE' },
  { id: 'board', href: '/board/1.0-stolen-silver', roman: 'V', label: 'Sơ Đồ Chỉ Đỏ', sub: 'EVIDENCE BOARD' },
  { id: 'chronicle', href: '/chronicle', roman: 'VI', label: 'Biên Niên Sử', sub: 'SILVERNIA CHRONICLE' },
];

export function GlobalNavigationAndSearch({ searchDocs, activePath }: Props) {
  const [spoilerLimit, setSpoilerLimit] = useState<SpoilerFilterLevel>('1.0');
  const [searchOpen, setSearchOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrollPct, setScrollPct] = useState(0);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setSpoilerLimit(getStoredSpoilerLimit());
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setSecurityOpen(false);
      }
    };
    const onOpenSecurity = () => setSecurityOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('sp:open-security-modal', onOpenSecurity);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('sp:open-security-modal', onOpenSecurity);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [searchOpen]);

  const fuse = useMemo(
    () =>
      new Fuse(searchDocs, {
        keys: [
          { name: 'title', weight: 0.45 },
          { name: 'keywords', weight: 0.35 },
          { name: 'subtitle', weight: 0.15 },
          { name: 'code', weight: 0.05 },
        ],
        threshold: 0.34,
        ignoreLocation: true,
        minMatchCharLength: 2,
      }),
    [searchDocs]
  );

  const groupedResults = useMemo(() => {
    const q = query.trim();
    const rawItems = q
      ? fuse.search(q, { limit: 24 }).map((r) => r.item)
      : searchDocs.filter((d) => d.group === 'story' || d.group === 'clue').slice(0, 12);

    const groups = new Map<string, SearchDocument[]>();
    for (const item of rawItems) {
      const list = groups.get(item.groupLabel) || [];
      list.push(item);
      groups.set(item.groupLabel, list);
    }
    return Array.from(groups.entries());
  }, [query, fuse, searchDocs]);

  const handleSpoilerChange = (next: SpoilerFilterLevel) => {
    setSpoilerLimit(next);
    setStoredSpoilerLimit(next);
    trackActivity('spoiler_toggle', next);
  };

  const isActive = (id: string) => {
    if (id === 'home') return activePath === '/' || activePath.startsWith('/story');
    if (id === 'characters') return activePath.startsWith('/characters');
    if (id === 'codex') return activePath.startsWith('/codex');
    if (id === 'board') return activePath.startsWith('/board');
    if (id === 'analysis') return activePath.startsWith('/analysis');
    if (id === 'chronicle') return activePath.startsWith('/chronicle');
    return false;
  };

  return (
    <>
      <div className="reading-hairline" aria-hidden="true">
        <div className="reading-hairline-fill" style={{ width: `${scrollPct}%` }} />
      </div>

      <div className="nocturne-top-ledger">
        <a href="/" className="nocturne-ledger-brand" style={{ textDecoration: 'none', color: 'inherit' }}>
          <span className="nocturne-secession-mark">SILVER PALACE</span>
          <span>·</span>
          <span>NOCTURNE ARCHIVE // 3 MORGUE STREET</span>
        </a>

        <div className="ledger-right-tools">
          {/* Global Version & Spoiler Guard Filter */}
          <div className="spoiler-guard-control" role="group" aria-label="Bộ lọc chống spoil theo phiên bản">
            <ShieldAlert size={12} className="spoiler-ctrl-icon" />
            <span className="spoiler-ctrl-label">BẢN ĐANG XEM:</span>
            {(['1.0', 'all'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`spoiler-ver-btn ${spoilerLimit === lvl ? 'active' : ''}`}
                onClick={() => handleSpoilerChange(lvl)}
                title={
                  lvl === '1.0'
                    ? 'Che mờ tự động toàn bộ nội dung spoil của bản 2.0 trở lên'
                    : 'Hiển thị toàn bộ nội dung kể cả Teaser 2.0'
                }
              >
                {lvl === '1.0' ? '1.0 (Chống Spoil)' : 'Mới nhất (2.0)'}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="nocturne-search-btn"
            onClick={() => {
              setSearchOpen(true);
              trackActivity('search_use');
            }}
            title="Tìm kiếm toàn văn (Ctrl + K)"
          >
            <Search size={12} />
            <span>TRA CỨU [CTRL+K]</span>
          </button>
        </div>
      </div>

      {/* Symmetrical 5-Node Curved Astrolabe Arc Navigation with REAL Deep-Link URLs */}
      <nav className="arc-nav-stage" aria-label="Điều hướng cung tròn thiên văn">
        <svg
          className="arc-nav-svg"
          viewBox="0 0 1240 112"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="luminousArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2447B3" stopOpacity="0" />
              <stop offset="18%" stopColor="#C9A86A" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#F0DC9B" stopOpacity="0.92" />
              <stop offset="82%" stopColor="#C9A86A" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#2447B3" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M28 74 Q620 -16 1212 74" stroke="url(#luminousArcGrad)" strokeWidth="1" />
          <path
            d="M84 82 Q620 -2 1156 82"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="0.6"
            strokeDasharray="3 7"
          />
        </svg>

        <div className="arc-nodes-track">
          {ARC_LINKS.map((item, idx) => {
            const active = isActive(item.id);
            return (
              <a
                key={item.id}
                href={item.href}
                data-pos={idx}
                className={`arc-node-btn ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
                style={{ textDecoration: 'none' }}
              >
                <span className="arc-orbital-jewel" aria-hidden="true" />
                <span className="arc-node-roman">{item.roman}</span>
                <span className="arc-node-label">{item.label}</span>
                <span className="arc-node-sub">{item.sub}</span>
              </a>
            );
          })}
        </div>
      </nav>

      {/* Unified Fuse.js Ctrl+K Search Modal — portaled to body */}
      {mounted && searchOpen && createPortal(
        <div className="search-scrim" onClick={() => setSearchOpen(false)}>
          <div
            className="search-box"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Tìm kiếm toàn văn Nocturne Archive"
          >
            <div className="search-bar">
              <Search size={16} style={{ color: 'var(--vermilion)' }} />
              <input
                ref={inputRef}
                type="search"
                maxLength={80}
                autoComplete="off"
                spellCheck={false}
                className="search-input"
                placeholder="Tìm Kịch bản, Bách khoa, Nhân vật, Sơ đồ (vd: Paraffin, Yeats, Gravelkin, 8345)..."
                value={query}
                onChange={(e) => setQuery(sanitizeSearchQuery(e.target.value, 80))}
              />
              <button
                type="button"
                className="sec-btn-ghost"
                style={{ padding: '4px 7px' }}
                onClick={() => setSearchOpen(false)}
                aria-label="Đóng tìm kiếm"
              >
                <X size={14} />
              </button>
            </div>

            <div className="search-list">
              {groupedResults.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                  Không tìm thấy hồ sơ khớp với “{query}”.
                </div>
              ) : (
                groupedResults.map(([groupLabel, items]) => (
                  <div key={groupLabel} className="search-group-block">
                    <div className="search-group-header">{groupLabel}</div>
                    {items.map((item) => {
                      const locked = isSpoilerLocked(item.releaseVersion, spoilerLimit);
                      return (
                        <a
                          key={item.id}
                          href={item.href}
                          className="search-row"
                          style={{ textDecoration: 'none' }}
                          onClick={() => setSearchOpen(false)}
                        >
                          <div>
                            <div
                              style={{
                                fontFamily: 'var(--font-display)',
                                fontSize: '1.12rem',
                                fontWeight: 700,
                                color: 'var(--ink-black)',
                              }}
                            >
                              {locked ? `[SPOILER v${item.releaseVersion}] ${item.title}` : item.title}
                            </div>
                            <div style={{ fontSize: '0.82rem', color: 'var(--ink-slate)' }}>
                              {locked
                                ? 'Nội dung thuộc bản cập nhật cao hơn bộ lọc chống spoil hiện tại.'
                                : item.subtitle}
                            </div>
                          </div>
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.66rem',
                              color: locked ? 'var(--vermilion)' : 'var(--cobalt-electric)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            [{item.code}]
                          </span>
                        </a>
                      );
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Zero-Tracking & Local-Only Privacy Manifesto Modal — portaled to body */}
      {mounted && securityOpen && createPortal(
        <div className="search-scrim" onClick={() => setSecurityOpen(false)}>
          <div
            className="security-modal-box"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Thông báo Bảo mật và Quyền riêng tư"
          >
            <div className="security-modal-head">
              <div>
                <div className="security-modal-kicker">
                  <ShieldCheck size={14} />
                  <span>SECURITY &amp; PRIVACY MANIFESTO // ZERO-TRACKING</span>
                </div>
                <h2 className="security-modal-title">
                  Cam Kết Miễn Phí &amp; Bảo Mật Trình Duyệt
                </h2>
              </div>
              <button
                type="button"
                className="security-close-btn"
                onClick={() => setSecurityOpen(false)}
                aria-label="Đóng"
              >
                <X size={15} />
              </button>
            </div>
            <div className="security-modal-body">
              <p className="security-lead">
                <strong>Silver Palace — Nocturne Archive</strong> là thư viện đọc lore cộng đồng
                miễn phí 100%, vận hành tĩnh (Zero-Downtime SSG). Trang web không dùng cookie,
                không thu thập dữ liệu cá nhân và chỉ lưu tùy chọn đọc (tiến độ, cỡ chữ, mức chống spoil)
                cục bộ ngay trên trình duyệt của bạn.
              </p>
              <div className="security-grid">
                {SECURITY_POSTURE_ITEMS.map((item) => (
                  <div className="security-item-card" key={item.code}>
                    <div className="security-item-code">
                      <Lock size={11} />
                      <span>{item.code}</span>
                    </div>
                    <h3 className="security-item-title">{item.title}</h3>
                    <p className="security-item-detail">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
