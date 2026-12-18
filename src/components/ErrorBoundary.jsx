import React from 'react';
import { ShieldAlert, RotateCcw } from 'lucide-react';

/**
 * Production-safe React ErrorBoundary:
 * Prevents blank white-screen crashes and avoids leaking internal stack traces
 * or local source paths to end users.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Intentionally silent in production to avoid leaking internal paths or sending telemetry.
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-shell" role="alert">
          <div className="error-boundary-card">
            <div className="error-boundary-kicker">
              <ShieldAlert size={15} />
              <span>ARCHIVE PROTECTION // FAIL-SAFE</span>
            </div>
            <h1 className="error-boundary-title">
              Hồ sơ tạm thời bị gián đoạn hiển thị
            </h1>
            <p className="error-boundary-desc">
              Hệ thống bảo vệ giao diện đã ngăn lỗi bất ngờ để giữ an toàn cho phiên
              đọc của bạn. Không có dữ liệu cá nhân nào bị thu thập hay lưu lại.
            </p>
            <button
              type="button"
              className="sec-btn-primary"
              onClick={this.handleReload}
            >
              <RotateCcw size={14} />
              <span>Tải lại hồ sơ Silver Palace</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
