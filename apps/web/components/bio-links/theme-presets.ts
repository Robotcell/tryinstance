export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  bgClass: string;
  cardClass: string;
  socialBadgeClass: string;
  accentBadgeClass: string;
  previewBg: string;
  previewCard: string;
  hasMesh: boolean;
}

export const THEME_PRESETS: Record<string, ThemePreset> = {
  'instance-mesh': {
    id: 'instance-mesh',
    name: 'Instance Mesh',
    description: 'Cream canvas with atmospheric sage and peach mesh accents',
    bgClass: 'bg-[#f8f7f4] text-[#17191a]',
    cardClass: 'bg-white/85 backdrop-blur-md border border-white/90 text-[#17191a] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all',
    socialBadgeClass: 'bg-white/90 text-[#17191a] border border-black/5 hover:scale-105 transition-transform shadow-xs',
    accentBadgeClass: 'bg-[#2f5c50] text-[#f7ebc8]',
    previewBg: '#f8f7f4',
    previewCard: '#ffffff',
    hasMesh: true,
  },
  'obsidian-glass': {
    id: 'obsidian-glass',
    name: 'Obsidian Glass',
    description: 'Deep tactile dark mode with frosted glass cards',
    bgClass: 'bg-[#0d0f12] text-white',
    cardClass: 'bg-white/[0.08] backdrop-blur-xl border border-white/10 text-white hover:bg-white/[0.14] hover:border-white/25 hover:-translate-y-0.5 transition-all',
    socialBadgeClass: 'bg-white/[0.1] text-white border border-white/10 hover:bg-white/[0.2] hover:scale-105 transition-transform',
    accentBadgeClass: 'bg-blue-600 text-white',
    previewBg: '#0d0f12',
    previewCard: '#1a1f26',
    hasMesh: false,
  },
  'pure-minimal': {
    id: 'pure-minimal',
    name: 'Pure Minimal',
    description: 'Clean stark white with crisp borders and editorial typography',
    bgClass: 'bg-white text-zinc-900',
    cardClass: 'bg-zinc-50 border border-zinc-200 text-zinc-900 hover:border-zinc-400 hover:bg-white hover:-translate-y-0.5 transition-all',
    socialBadgeClass: 'bg-zinc-100 text-zinc-900 border border-zinc-200 hover:bg-zinc-200 hover:scale-105 transition-transform',
    accentBadgeClass: 'bg-zinc-900 text-white',
    previewBg: '#ffffff',
    previewCard: '#f4f4f5',
    hasMesh: false,
  },
  'forest-pine': {
    id: 'forest-pine',
    name: 'Forest Luxury',
    description: 'Deep emerald pine tone with warm butter accents',
    bgClass: 'bg-[#182d27] text-[#f7ebc8]',
    cardClass: 'bg-[#24433a]/80 backdrop-blur-md border border-[#3b6659]/50 text-[#f7ebc8] hover:bg-[#24433a] hover:-translate-y-0.5 transition-all',
    socialBadgeClass: 'bg-[#24433a] text-[#f7ebc8] border border-[#3b6659] hover:bg-[#2f5c50] hover:scale-105 transition-transform',
    accentBadgeClass: 'bg-[#f2c94c] text-[#182d27]',
    previewBg: '#182d27',
    previewCard: '#24433a',
    hasMesh: false,
  },
  'sunset-mesh': {
    id: 'sunset-mesh',
    name: 'Sunset Rose',
    description: 'Soft pastel gradient with warm terracotta highlights',
    bgClass: 'bg-gradient-to-b from-[#fdf2f4] via-[#fbf3eb] to-[#f4ebe1] text-[#4a1525]',
    cardClass: 'bg-white/80 backdrop-blur-md border border-white/80 text-[#4a1525] shadow-xs hover:shadow-sm hover:-translate-y-0.5 transition-all',
    socialBadgeClass: 'bg-white/90 text-[#4a1525] border border-rose-100 hover:scale-105 transition-transform shadow-xs',
    accentBadgeClass: 'bg-[#c8431f] text-white',
    previewBg: '#fdf2f4',
    previewCard: '#ffffff',
    hasMesh: false,
  },
};

export function resolveCardStyle(baseCardClass: string, buttonStyle?: string): string {
  switch (buttonStyle) {
    case 'outline':
      return 'bg-transparent border-2 border-current shadow-none hover:bg-black/5 transition-all';
    case 'pop-3d':
      return 'bg-white border-2 border-black text-zinc-950 shadow-[4px_4px_0px_#000000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_#000000] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all';
    case 'glass':
      return 'bg-white/20 backdrop-blur-xl border border-white/30 text-inherit shadow-md hover:bg-white/30 transition-all';
    case 'solid':
    default:
      return baseCardClass;
  }
}
