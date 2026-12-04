'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import {
  X,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Download,
  Upload,
  Trash2,
  Palette,
  QrCode,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useBioLinkErrorMessages } from './useBioLinkErrorMessages';
import { toast } from '@/lib/toast';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  slug: string;
  locale?: string;
}

const QR_COLORS = [
  { label: 'Black', value: '#18181b' },
  { label: 'Emerald', value: '#059669' },
  { label: 'Blue', value: '#2563eb' },
  { label: 'Purple', value: '#7c3aed' },
  { label: 'Coral', value: '#ea580c' },
];

export default function ShareModal({ isOpen, onClose, slug, locale: propLocale }: ShareModalProps) {
  const { copyLink, exportSvg } = useBioLinkErrorMessages();
  const [copied, setCopied] = useState(false);
  const [qrColor, setQrColor] = useState('#18181b');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string>('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const params = useParams();
  const locale = propLocale || (params?.locale as string) || 'en';

  const publicUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/l/${slug}`
      : `${(process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://tryinstance.vercel.app').replace(/\/+$/, '')}/l/${slug}`;

  // Render QR Code onto canvas with optional center logo
  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const size = 160;

    QRCode.toCanvas(
      canvas,
      publicUrl,
      {
        width: size,
        margin: 1,
        color: {
          dark: qrColor,
          light: '#ffffff',
        },
        errorCorrectionLevel: 'H',
      },
      (err) => {
        if (err) {
          console.error('Failed to generate QR code:', err);
          return;
        }

        // Keep canvas strictly compact in its container
        canvas.style.width = '136px';
        canvas.style.height = '136px';

        if (logoUrl) {
          const ctx = canvas.getContext('2d');
          if (!ctx) return;

          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            const logoSize = size * 0.26;
            const logoX = (size - logoSize) / 2;
            const logoY = (size - logoSize) / 2;
            const padding = 4;

            // Draw white background shield for logo
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.roundRect(
              logoX - padding,
              logoY - padding,
              logoSize + padding * 2,
              logoSize + padding * 2,
              6
            );
            ctx.fill();

            // Subtle border
            ctx.strokeStyle = '#e4e4e7';
            ctx.lineWidth = 1;
            ctx.stroke();

            // Draw user uploaded logo
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(logoX, logoY, logoSize, logoSize, 5);
            ctx.clip();
            ctx.drawImage(img, logoX, logoY, logoSize, logoSize);
            ctx.restore();
          };
          img.src = logoUrl;
        }
      }
    );
  }, [isOpen, publicUrl, qrColor, logoUrl]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(copyLink);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLogoName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setLogoUrl(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogoUrl(null);
    setLogoName('');
  };

  const handleDownloadPng = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-${slug}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadSvg = async () => {
    try {
      const svgString = await QRCode.toString(publicUrl, {
        type: 'svg',
        color: {
          dark: qrColor,
          light: '#ffffff',
        },
        errorCorrectionLevel: 'H',
        margin: 2,
      });

      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qr-${slug}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export SVG QR code:', err);
      toast.error(exportSvg);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-zinc-100 my-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
            <QrCode className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-zinc-900">Branded QR Studio</h3>
          <p className="text-xs text-zinc-500 mt-1">
            Customize, brand, and download vector QR codes for your bio link
          </p>
        </div>

        {/* URL Box */}
        <div className="flex items-center gap-2 p-2 rounded-2xl border border-zinc-200 bg-zinc-50 mb-5">
          <input
            type="text"
            readOnly
            value={publicUrl}
            className="flex-1 px-3 py-1.5 text-xs font-mono text-zinc-700 bg-transparent outline-none truncate select-all"
          />
          <button
            onClick={handleCopy}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-sm shadow-blue-500/20 transition-all shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* QR Code Canvas Card */}
        <div className="p-4 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 flex flex-col items-center justify-center mb-5">
          <div className="w-40 h-40 bg-white p-2.5 rounded-2xl border border-zinc-200 shadow-2xs flex items-center justify-center">
            <canvas ref={canvasRef} style={{ width: '136px', height: '136px', maxWidth: '100%' }} className="rounded-lg" />
          </div>
          <p className="text-[11px] text-zinc-500 mt-2 font-medium">
            Scan to preview on your smartphone
          </p>
        </div>

        {/* Customization Controls */}
        <div className="space-y-4 mb-5 p-4 rounded-2xl bg-zinc-50/50 border border-zinc-100">
          {/* Color Selector */}
          <div>
            <label className="block text-[11px] font-semibold text-zinc-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-zinc-500" />
              <span>QR Brand Color</span>
            </label>
            <div className="flex items-center gap-2 flex-wrap">
              {QR_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setQrColor(c.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                    qrColor === c.value
                      ? 'border-zinc-900 bg-white text-zinc-900 ring-2 ring-zinc-900/10 shadow-xs'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: c.value }}
                  />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Logo Upload (Strictly Manual Upload per User Specification) */}
          <div className="pt-2 border-t border-zinc-200/60">
            <label className="block text-[11px] font-semibold text-zinc-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-zinc-500" />
              <span>Center Brand Logo (Optional)</span>
            </label>

            {logoUrl ? (
              <div className="flex items-center justify-between p-2.5 rounded-xl border border-zinc-200 bg-white">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={logoUrl}
                    alt="Brand Logo"
                    className="w-7 h-7 rounded-lg object-contain border border-zinc-200 shrink-0 bg-white"
                  />
                  <span className="text-xs text-zinc-700 font-medium truncate">
                    {logoName || 'Uploaded Logo'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Remove logo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-zinc-300 bg-white hover:bg-zinc-50 cursor-pointer transition-colors text-xs font-medium text-zinc-700">
                <Upload className="w-4 h-4 text-zinc-400" />
                <span>Upload Company Logo (PNG, JPG, SVG)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        {/* Export & Actions */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="py-2.5 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download SVG</span>
            </button>
          </div>

          <a
            href={publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-4 text-zinc-500 hover:text-zinc-800 text-xs font-medium rounded-xl flex items-center justify-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Live Bio Page in New Tab</span>
          </a>
        </div>
      </div>
    </div>
  );
}
