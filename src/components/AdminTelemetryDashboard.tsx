import React, { useState, useCallback } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  LogOut,
  Lock,
  Trash2,
  ArrowLeft,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { TelemetrySnapshot, RankedItem } from '../lib/telemetryStore';

interface Props {
  initialAuthenticated: boolean;
  authConfigured: boolean;
  initialSnapshot: TelemetrySnapshot | null;
}

const EVENT_LABELS: Record<string, string> = {
  page_view: 'Lượt xem trang (Page Views)',
  character_open: 'Mở hồ sơ nhân vật (Repertoire)',
  glossary_click: 'Bấm tra thuật ngữ nhanh (Glossary)',
  codex_pillar: 'Lật trụ cột Bách Khoa (Grimoire)',
  board_inspect: 'Soi chứng cứ Sơ đồ Chỉ đỏ',
  search_use: 'Mở hộp tìm kiếm Ctrl+K',
  spoiler_toggle: 'Chuyển chế độ Chống Spoil',
};

const CODEX_PILLAR_LABELS: Record<string, string> = {
  glossary: 'Trụ Cột I · Từ Điển & Từ Nguyên',
  references: 'Trụ Cột II · Văn Học, Cổ Tích & Lịch Sử',
  factions: 'Trụ Cột III · Thế Lực & Địa Danh',
  'hidden-lore': 'Trụ Cột IV · Chi Tiết Ẩn & Flavor Text',
};

const DEVICE_LABELS: Record<string, string> = {
  desktop: 'Máy tính (Desktop)',
  mobile: 'Điện thoại (Mobile)',
  tablet: 'Máy tính bảng (Tablet)',
};

function formatNumber(n: number): string {
  return new Intl.NumberFormat('vi-VN').format(n);
}

function formatIsoTime(iso: string | null): string {
  if (!iso) return 'Chưa có dữ liệu';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      dateStyle: 'short',
      timeStyle: 'medium',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function RankedBarList({
  items,
  tone = 'brass',
  formatLabel,
  linkBase,
  emptyText = 'Chưa ghi nhận dữ liệu.',
}: {
  items: RankedItem[];
  tone?: 'brass' | 'crimson' | 'cobalt';
  formatLabel?: (key: string) => string;
  linkBase?: string;
  emptyText?: string;
}) {
  if (!items || items.length === 0) {
    return <div className="adm-empty">{emptyText}</div>;
  }
  const maxVal = Math.max(1, ...items.map((i) => i.count));
  const barClass = tone === 'crimson' ? 'adm-rank-bar crimson' : tone === 'cobalt' ? 'adm-rank-bar cobalt' : 'adm-rank-bar';

  return (
    <div className="adm-rank-list">
      {items.map((item) => {
        const label = formatLabel ? formatLabel(item.key) : item.key;
        const pct = Math.max(4, Math.round((item.count / maxVal) * 100));
        const href =
          linkBase === 'self'
            ? item.key
            : linkBase
            ? `${linkBase}${encodeURIComponent(item.key)}`
            : null;

        return (
          <div className="adm-rank-row" key={item.key}>
            <div className="adm-rank-top">
              <span className="adm-rank-label" title={item.key}>
                {href ? (
                  <a href={href} target="_blank" rel="noreferrer">
                    {label}
                  </a>
                ) : (
                  label
                )}
              </span>
              <span className="adm-rank-count">{formatNumber(item.count)}</span>
            </div>
            <div className="adm-rank-track">
              <div className={barClass} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdminTelemetryDashboard({
  initialAuthenticated,
  authConfigured,
  initialSnapshot,
}: Props) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [snapshot, setSnapshot] = useState<TelemetrySnapshot | null>(initialSnapshot);
  const [passkey, setPasskey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetText, setResetText] = useState('');
  const [resetBusy, setResetBusy] = useState(false);

  const fetchStats = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/admin/stats', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (res.status === 401) {
        setAuthenticated(false);
        setSnapshot(null);
        return;
      }
      const data = await res.json();
      if (data.ok && data.snapshot) {
        setSnapshot(data.snapshot);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passkey.trim()) {
      setAuthError('Vui lòng nhập Mã khóa Archivist.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ passkey: passkey.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setAuthError(data.error || 'Xác thực không thành công.');
        return;
      }
      setPasskey('');
      setAuthenticated(true);
      await fetchStats();
    } catch {
      setAuthError('Không thể kết nối máy chủ xác thực.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
    setAuthenticated(false);
    setSnapshot(null);
    setResetOpen(false);
  };

  const handleReset = async () => {
    if (resetText.trim() !== 'RESET_LEDGER') return;
    setResetBusy(true);
    try {
      const res = await fetch('/api/admin/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ confirm: 'RESET_LEDGER' }),
      });
      if (res.ok) {
        setResetOpen(false);
        setResetText('');
        await fetchStats();
      }
    } finally {
      setResetBusy(false);
    }
  };

  if (!authenticated) {
    return (
      <main className="adm-shell">
        <div className="adm-gate-wrap">
          <section className="adm-gate-card" aria-label="Cổng xác thực Quản trị viên">
            <div className="adm-kicker">
              <Lock size={12} />
              <span>3 MORGUE STREET · RESTRICTED LEDGER</span>
            </div>
            <h1 className="adm-gate-title">Sổ Lưu Lượng Chủ Trang</h1>
            <p className="adm-gate-desc">
              Khu vực theo dõi lưu lượng &amp; hoạt động ẩn danh dành riêng cho quản trị viên
              <strong> Nocturne Archive</strong>. Xác thực diễn ra hoàn toàn phía máy chủ
              (chống dò mật khẩu tối đa 5 lần / 15 phút).
            </p>

            {!authConfigured && (
              <div className="adm-error-box" style={{ marginBottom: 16 }}>
                Chưa tìm thấy biến môi trường <code>ADMIN_PASSKEY_HASH</code> và{' '}
                <code>ADMIN_SESSION_SECRET</code> trên máy chủ.
              </div>
            )}

            <form onSubmit={handleLogin}>
              <label htmlFor="archivist-passkey" className="adm-field-label">
                Mã Khóa Archivist (Owner Passkey)
              </label>
              <div className="adm-input-row">
                <input
                  id="archivist-passkey"
                  type={showKey ? 'text' : 'password'}
                  className="adm-input"
                  value={passkey}
                  onChange={(e) => setPasskey(e.target.value)}
                  placeholder="Nhập mã khóa bí mật..."
                  autoComplete="current-password"
                  autoFocus
                  disabled={loading || !authConfigured}
                />
                <button
                  type="button"
                  className="adm-eye-btn"
                  onClick={() => setShowKey((s) => !s)}
                  aria-label={showKey ? 'Ẩn mã khóa' : 'Hiện mã khóa'}
                >
                  {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              {authError && <div className="adm-error-box">{authError}</div>}

              <button
                type="submit"
                className="adm-primary-btn"
                disabled={loading || !authConfigured}
              >
                {loading ? 'ĐANG XÁC MINH CHỮ KÝ...' : 'MỞ KHÓA SỔ LƯU LƯỢNG'}
              </button>
            </form>

            <div className="adm-gate-foot">
              <span>NOINDEX · HTTPONLY · ZERO-PII</span>
              <a href="/">← Quay lại trang đọc</a>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const data = snapshot;
  const maxDaily = Math.max(1, ...(data?.daily.map((d) => d.count) ?? [0]));
  const maxHourly = Math.max(1, ...(data?.hourly.map((h) => h.count) ?? [0]));

  const deviceItems: RankedItem[] = Object.entries(data?.devices ?? {})
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count);

  const eventItems: RankedItem[] = Object.entries(data?.eventsByType ?? {})
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count);

  const totalDevices = deviceItems.reduce((acc, i) => acc + i.count, 0);
  const mobileCount = (data?.devices?.mobile ?? 0) + (data?.devices?.tablet ?? 0);
  const mobilePct = totalDevices > 0 ? Math.round((mobileCount / totalDevices) * 100) : 0;

  const spoiler10 = data?.spoilerModes?.['1.0'] ?? 0;
  const spoiler20 = data?.spoilerModes?.['2.0'] ?? 0;

  return (
    <main className="adm-shell">
      <header className="adm-header">
        <div>
          <div className="adm-kicker">
            <ShieldCheck size={13} />
            <span>SILVER PALACE · NOCTURNE ARCHIVE // CHIEF ARCHIVIST TELEMETRY</span>
          </div>
          <h1 className="adm-title">Sổ Lưu Lượng &amp; Hoạt Động Ẩn Danh</h1>
          <div className="adm-subtitle">
            <span className={`adm-status-dot ${data?.configured ? '' : 'warn'}`}>
              {data?.configured ? 'Upstash Redis Connected' : 'Chưa gắn Upstash Redis'}
            </span>
            <span>Múi giờ: {data?.timezone ?? 'UTC+7'}</span>
            <span>Bắt đầu ghi: {formatIsoTime(data?.since ?? null)}</span>
            <span>Cập nhật: {formatIsoTime(data?.generatedAt ?? null)}</span>
          </div>
        </div>

        <div className="adm-actions">
          <a href="/" className="adm-btn">
            <ArrowLeft size={13} />
            <span>Trang Chủ</span>
          </a>
          <button
            type="button"
            className="adm-btn"
            onClick={fetchStats}
            disabled={refreshing}
          >
            <RefreshCw size={13} />
            <span>{refreshing ? 'Đang tải...' : 'Làm Mới'}</span>
          </button>
          <button
            type="button"
            className="adm-btn danger"
            onClick={() => setResetOpen((v) => !v)}
          >
            <Trash2 size={13} />
            <span>Đặt Lại</span>
          </button>
          <button type="button" className="adm-btn" onClick={handleLogout}>
            <LogOut size={13} />
            <span>Khóa Phiên</span>
          </button>
        </div>
      </header>

      <div className="adm-privacy-strip">
        <span>
          <strong>CHẾ ĐỘ ZERO-PII ĐANG BẬT:</strong> 0 Cookie theo dõi người đọc · 0 Địa chỉ IP lưu trữ ·
          0 Dấu vân tay thiết bị · 0 Nội dung gõ tìm kiếm cá nhân.
        </span>
        <span>CHỈ LƯU BỘ ĐẾM SỐ NGUYÊN TỔNG HỢP</span>
      </div>

      {!data?.configured && (
        <div className="adm-warn-banner">
          <strong>Kho đếm Upstash Redis chưa được kích hoạt trên Vercel:</strong> Hệ thống theo dõi đã sẵn sàng
          nhưng chưa có biến <code>UPSTASH_REDIS_REST_URL</code> / <code>UPSTASH_REDIS_REST_TOKEN</code>.
          Hãy hoàn tất kích hoạt Upstash gói miễn phí trên Vercel để số liệu bắt đầu lưu trữ vĩnh viễn.
        </div>
      )}

      {resetOpen && (
        <div className="adm-reset-drawer">
          <div>
            <div className="adm-field-label" style={{ color: '#ffb8c0' }}>
              Xác nhận xóa toàn bộ bộ đếm lưu lượng về 0
            </div>
            <div style={{ fontSize: '0.86rem', color: '#f1cfd3' }}>
              Gõ chính xác <code>RESET_LEDGER</code> để xác nhận đặt lại sổ thống kê:
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="text"
              className="adm-input"
              style={{
                border: '1px solid rgba(168, 40, 52, 0.7)',
                background: '#090d16',
                padding: '8px 12px',
                width: 180,
              }}
              value={resetText}
              onChange={(e) => setResetText(e.target.value)}
              placeholder="RESET_LEDGER"
            />
            <button
              type="button"
              className="adm-btn danger"
              disabled={resetBusy || resetText.trim() !== 'RESET_LEDGER'}
              onClick={handleReset}
            >
              {resetBusy ? 'Đang xóa...' : 'Xác Nhận Reset'}
            </button>
            <button type="button" className="adm-btn" onClick={() => setResetOpen(false)}>
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <section className="adm-kpi-grid" aria-label="Tổng quan lưu lượng">
        <div className="adm-kpi-card">
          <div className="adm-kpi-label">Tổng Lượt Xem (All-Time)</div>
          <div className="adm-kpi-value">{formatNumber(data?.totals.pageViews ?? 0)}</div>
          <div className="adm-kpi-sub">Đã lọc bot &amp; crawler tự động</div>
        </div>
        <div className="adm-kpi-card">
          <div className="adm-kpi-label">Lượt Xem Hôm Nay (VN)</div>
          <div className="adm-kpi-value">{formatNumber(data?.totals.todayViews ?? 0)}</div>
          <div className="adm-kpi-sub">Ngày {data?.daily[data.daily.length - 1]?.label ?? '--'}</div>
        </div>
        <div className="adm-kpi-card">
          <div className="adm-kpi-label">7 Ngày Gần Nhất</div>
          <div className="adm-kpi-value">{formatNumber(data?.totals.last7DaysViews ?? 0)}</div>
          <div className="adm-kpi-sub">
            Trung bình {formatNumber(Math.round((data?.totals.last7DaysViews ?? 0) / 7))}/ngày
          </div>
        </div>
        <div className="adm-kpi-card">
          <div className="adm-kpi-label">Tổng Tương Tác Lore</div>
          <div className="adm-kpi-value">{formatNumber(data?.totals.interactions ?? 0)}</div>
          <div className="adm-kpi-sub">
            {totalDevices > 0 ? `${mobilePct}% di động · ${100 - mobilePct}% máy tính` : 'Nhân vật · Thuật ngữ · Sách'}
          </div>
        </div>
      </section>

      {/* 14-day & 24-hour Charts */}
      <section className="adm-grid-2">
        <div className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Lưu Lượng 14 Ngày Gần Nhất</h2>
            <span className="adm-panel-meta">DAILY PAGE VIEWS</span>
          </div>
          <div className="adm-chart-box">
            <div className="adm-bar-chart">
              {(data?.daily ?? []).map((d) => {
                const hPct = d.count > 0 ? Math.max(6, Math.round((d.count / maxDaily) * 100)) : 2;
                return (
                  <div className="adm-bar-col" key={d.date} title={`${d.date}: ${d.count} lượt xem`}>
                    <span className="adm-bar-val">{d.count > 0 ? d.count : ''}</span>
                    <div className="adm-bar-fill" style={{ height: `${hPct}%` }} />
                  </div>
                );
              })}
            </div>
            <div className="adm-bar-labels">
              {(data?.daily ?? []).map((d, idx) => (
                <span className="adm-bar-label" key={d.date}>
                  {idx % 2 === 0 || idx === (data?.daily.length ?? 0) - 1 ? d.label : ''}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Nhịp Truy Cập 24 Giờ Qua</h2>
            <span className="adm-panel-meta">HOURLY PULSE (UTC+7)</span>
          </div>
          <div className="adm-chart-box">
            <div className="adm-bar-chart">
              {(data?.hourly ?? []).map((h) => {
                const hPct = h.count > 0 ? Math.max(6, Math.round((h.count / maxHourly) * 100)) : 2;
                return (
                  <div className="adm-bar-col" key={h.hour} title={`${h.label}: ${h.count} lượt xem`}>
                    <span className="adm-bar-val">{h.count > 0 ? h.count : ''}</span>
                    <div className="adm-bar-fill hourly" style={{ height: `${hPct}%` }} />
                  </div>
                );
              })}
            </div>
            <div className="adm-bar-labels">
              {(data?.hourly ?? []).map((h, idx) => (
                <span className="adm-bar-label" key={h.hour}>
                  {idx % 4 === 0 || idx === (data?.hourly.length ?? 0) - 1 ? h.label.slice(0, 2) + 'h' : ''}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Top Content Leaderboards */}
      <section className="adm-grid-3">
        <div className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Trang &amp; Chương Đọc Nhiều Nhất</h2>
            <span className="adm-panel-meta">TOP ROUTES</span>
          </div>
          <RankedBarList items={data?.topPages ?? []} linkBase="self" />
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Nhân Vật Được Mở Nhiều Nhất</h2>
            <span className="adm-panel-meta">REPERTOIRE</span>
          </div>
          <RankedBarList
            items={data?.topCharacters ?? []}
            tone="crimson"
            linkBase="/characters/"
            emptyText="Chưa có lượt mở hồ sơ nhân vật."
          />
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Thuật Ngữ Được Tra Nhiều Nhất</h2>
            <span className="adm-panel-meta">QUICK GLOSSARY</span>
          </div>
          <RankedBarList
            items={data?.topGlossary ?? []}
            tone="cobalt"
            emptyText="Chưa có lượt bấm tra thuật ngữ."
          />
        </div>
      </section>

      {/* Feature Breakdown + Sources + Devices/Geo */}
      <section className="adm-grid-3">
        <div className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Phân Bổ Hoạt Động</h2>
            <span className="adm-panel-meta">ACTIVITY MIX</span>
          </div>
          <RankedBarList
            items={eventItems}
            formatLabel={(k) => EVENT_LABELS[k] || k}
          />
          <div
            style={{
              marginTop: 18,
              paddingTop: 14,
              borderTop: '1px solid var(--adm-brass-faint)',
              fontFamily: 'var(--adm-font-mono)',
              fontSize: 11,
              color: 'var(--adm-ink-muted)',
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <span>Chống Spoil 1.0: {formatNumber(spoiler10)}</span>
            <span>Mở Bản 2.0: {formatNumber(spoiler20)}</span>
          </div>
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Sách Bách Khoa &amp; Sơ Đồ</h2>
            <span className="adm-panel-meta">CODEX &amp; BOARD</span>
          </div>
          <RankedBarList
            items={data?.topCodex ?? []}
            formatLabel={(k) => CODEX_PILLAR_LABELS[k] || k}
            emptyText="Chưa có lượt lật trụ cột Bách Khoa."
          />
          {(data?.topBoard?.length ?? 0) > 0 && (
            <div style={{ marginTop: 20, paddingTop: 14, borderTop: '1px solid var(--adm-brass-faint)' }}>
              <div className="adm-field-label">Chứng Cứ Sơ Đồ Chỉ Đỏ</div>
              <RankedBarList items={data?.topBoard ?? []} tone="crimson" />
            </div>
          )}
        </div>

        <div className="adm-panel">
          <div className="adm-panel-head">
            <h2 className="adm-panel-title">Nguồn Truy Cập, Thiết Bị &amp; Khu Vực</h2>
            <span className="adm-panel-meta">REFERRER · DEVICE · GEO</span>
          </div>
          <div className="adm-field-label">Domain giới thiệu</div>
          <RankedBarList
            items={data?.referrers ?? []}
            formatLabel={(k) => (k === 'direct' ? 'Truy cập trực tiếp (Direct)' : k)}
          />
          <div className="adm-field-label" style={{ marginTop: 18 }}>
            Nhóm thiết bị (ẩn danh)
          </div>
          <RankedBarList
            items={deviceItems}
            tone="cobalt"
            formatLabel={(k) => DEVICE_LABELS[k] || k}
          />
          <div className="adm-field-label" style={{ marginTop: 18 }}>
            Quốc gia (Mã ISO)
          </div>
          <RankedBarList
            items={data?.countries ?? []}
            emptyText="Chỉ ghi nhận mã quốc gia khi chạy trên Vercel Edge."
          />
        </div>
      </section>
    </main>
  );
}
