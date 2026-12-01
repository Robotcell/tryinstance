import { ContactCardConfig } from './types';

export function generateVCardString(config: ContactCardConfig, profileUrl?: string): string {
  const lines: string[] = [
    'BEGIN:VCARD',
    'VERSION:3.0',
  ];

  const fullName = (config.name || '').trim();
  if (fullName) {
    lines.push(`FN;CHARSET=UTF-8:${fullName}`);
    const parts = fullName.split(' ');
    if (parts.length > 1) {
      const lastName = parts.pop() || '';
      const firstName = parts.join(' ');
      lines.push(`N;CHARSET=UTF-8:${lastName};${firstName};;;`);
    } else {
      lines.push(`N;CHARSET=UTF-8:${fullName};;;;`);
    }
  }

  if (config.company?.trim()) {
    lines.push(`ORG;CHARSET=UTF-8:${config.company.trim()}`);
  }

  if (config.title?.trim()) {
    lines.push(`TITLE;CHARSET=UTF-8:${config.title.trim()}`);
  }

  if (config.phone?.trim()) {
    lines.push(`TEL;TYPE=CELL,VOICE:${config.phone.trim()}`);
  }

  if (config.email?.trim()) {
    lines.push(`EMAIL;TYPE=WORK,INTERNET:${config.email.trim()}`);
  }

  const url = (config.website || profileUrl || '').trim();
  if (url) {
    const formattedUrl = url.startsWith('http') ? url : `https://${url}`;
    lines.push(`URL:${formattedUrl}`);
  }

  if (config.note?.trim()) {
    const cleanNote = config.note.trim().replace(/\r?\n/g, '\\n');
    lines.push(`NOTE;CHARSET=UTF-8:${cleanNote}`);
  }

  lines.push('END:VCARD');
  return lines.join('\r\n');
}

export function downloadVCard(config: ContactCardConfig, profileUrl?: string): void {
  const vcardText = generateVCardString(config, profileUrl);
  const blob = new Blob([vcardText], { type: 'text/vcard;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  const fileName = (config.name || 'contact').trim().replace(/[^a-zA-Z0-9_-]/g, '_') || 'contact';
  link.setAttribute('download', `${fileName}.vcf`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
