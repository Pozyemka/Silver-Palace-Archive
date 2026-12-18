import React, { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';

export function WaxSealSpoiler({ label, warning, content }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`wax-disclosure ${open ? 'open' : ''}`}>
      <button
        type="button"
        className="wax-disclosure-btn"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <div className="wax-disclosure-left">
          <span className="wax-stamp-circle" aria-hidden="true">
            {open ? <Unlock size={15} /> : <Lock size={15} />}
          </span>
          <div>
            <div className="wax-disclosure-label">{label}</div>
            {warning && <div className="wax-disclosure-sub">{warning}</div>}
          </div>
        </div>
        <span className="wax-disclosure-action">
          {open ? 'ĐÓNG NIÊM PHONG' : 'PHÁ NIÊM PHONG'}
        </span>
      </button>

      {open && (
        <div className="wax-disclosure-body">
          <p>{content}</p>
        </div>
      )}
    </div>
  );
}
