import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import { ExternalLink, Mail, Copy, Check, X, QrCode } from 'lucide-react';

export const ANYSTOP_WEBSITE_URL = 'https://anystop-two.vercel.app';
export const ANYSTOP_SUPPORT_EMAIL = 'support.anystop@gmail.com';

const SUPPORT_VCARD_PAYLOAD = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  'FN:AnyStop Support',
  'ORG:AnyStop Punjab Transit',
  `URL:${ANYSTOP_WEBSITE_URL}`,
  `EMAIL;TYPE=INTERNET:${ANYSTOP_SUPPORT_EMAIL}`,
  'END:VCARD',
].join('\n');

// ISO/IEC 15417 Code 128 bar/space module width patterns (indices 0..106)
const CODE128_PATTERNS: readonly string[] = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112',
];

function buildCode128BSvgBars(text: string): { totalModules: number; rects: Array<{ x: number; w: number }> } {
  const values: number[] = [104]; // Start Code B
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const val = code >= 32 && code <= 126 ? code - 32 : 0;
    values.push(val);
  }
  let checksum = values[0];
  for (let i = 1; i < values.length; i++) {
    checksum += i * values[i];
  }
  values.push(checksum % 103);
  values.push(106); // Stop pattern

  const quiet = 6;
  let x = quiet;
  const rects: Array<{ x: number; w: number }> = [];

  for (const v of values) {
    const pat = CODE128_PATTERNS[v];
    for (let j = 0; j < pat.length; j++) {
      const w = Number(pat[j]);
      if (j % 2 === 0) {
        rects.push({ x, w });
      }
      x += w;
    }
  }
  return { totalModules: x + quiet, rects };
}

export const SupportBarcodeStrip: React.FC = () => {
  const [qrSvg, setQrSvg] = useState<string>('');
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [copiedField, setCopiedField] = useState<'url' | 'email' | null>(null);

  const code128 = useMemo(() => buildCode128BSvgBars(ANYSTOP_WEBSITE_URL), []);

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(SUPPORT_VCARD_PAYLOAD, {
      type: 'svg',
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#1F1A3F',
        light: '#FFFFFF',
      },
    })
      .then((svg) => {
        if (!cancelled) setQrSvg(svg);
      })
      .catch(() => {
        // Fallback silently if QR generation unexpectedly fails
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const copyText = (value: string, field: 'url' | 'email') => {
    navigator.clipboard?.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  return (
    <>
      <button
        type="button"
        className="barcode-scan-strip"
        onClick={(e) => {
          e.stopPropagation();
          setModalOpen(true);
        }}
        title="Scan barcode or click to view AnyStop website & support email"
        aria-label="Scan barcode for AnyStop website and support email"
      >
        <svg
          className="barcode-1d-svg"
          viewBox={`0 0 ${code128.totalModules} 24`}
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          <rect width={code128.totalModules} height="24" fill="#FFFFFF" />
          {code128.rects.map((r, idx) => (
            <rect key={idx} x={r.x} y={1} width={r.w} height={22} fill="#1F1A3F" />
          ))}
        </svg>
      </button>

      {modalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="anystop-scan-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="AnyStop Support Scan Pass"
            onClick={() => setModalOpen(false)}
          >
            <div className="anystop-scan-modal" onClick={(e) => e.stopPropagation()}>
              <div className="anystop-scan-head">
                <span className="anystop-scan-kicker">
                  <QrCode size={14} strokeWidth={2.2} />
                  <span>Scan Support Pass</span>
                </span>
                <button
                  type="button"
                  className="anystop-scan-close"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="anystop-scan-sub">
                Scan with your phone camera to open the AnyStop website and contact support email.
              </p>

              <div
                className="anystop-scan-qr-large"
                dangerouslySetInnerHTML={qrSvg ? { __html: qrSvg } : undefined}
              />

              <div className="anystop-scan-links">
                <div className="anystop-scan-row">
                  <a
                    href={ANYSTOP_WEBSITE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="anystop-scan-link"
                  >
                    <ExternalLink size={14} />
                    <span>{ANYSTOP_WEBSITE_URL}</span>
                  </a>
                  <button
                    type="button"
                    className="anystop-scan-copy"
                    onClick={() => copyText(ANYSTOP_WEBSITE_URL, 'url')}
                  >
                    {copiedField === 'url' ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedField === 'url' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="anystop-scan-row">
                  <a href={`mailto:${ANYSTOP_SUPPORT_EMAIL}`} className="anystop-scan-link">
                    <Mail size={14} />
                    <span>{ANYSTOP_SUPPORT_EMAIL}</span>
                  </a>
                  <button
                    type="button"
                    className="anystop-scan-copy"
                    onClick={() => copyText(ANYSTOP_SUPPORT_EMAIL, 'email')}
                  >
                    {copiedField === 'email' ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedField === 'email' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

export default SupportBarcodeStrip;
