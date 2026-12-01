import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Metadata } from 'next';
import { MapPin, CheckCircle2, Sparkles } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { THEME_PRESETS, resolveCardStyle } from '@/components/bio-links/theme-presets';
import { PublicSocialButton } from '@/components/bio-links/PublicSocialButton';
import { PublicSectionsFeed } from '@/components/bio-links/PublicSectionsFeed';
import { PixelScripts } from '@/components/bio-links/PixelScripts';
import { BioPageData, DEFAULT_SECTION_ORDER } from '@/components/bio-links/types';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = await apiClient<BioPageData>(`bio-links/public/${slug}`);
    if (!data) return { title: 'Page Not Found' };

    return {
      title: data.seoTitle || `${data.displayName} | Links`,
      description: data.seoDescription || data.bio || 'Official link list powered by Instance',
      openGraph: {
        title: data.displayName,
        description: data.bio || undefined,
        images: data.avatarUrl ? [{ url: data.avatarUrl }] : undefined,
      },
    };
  } catch {
    return { title: 'Bio Link' };
  }
}

export default async function PublicBioPage({ params }: PageProps) {
  const { slug } = await params;

  let data: BioPageData | null = null;
  try {
    data = await apiClient<BioPageData>(`bio-links/public/${slug}`);
  } catch {
    return notFound();
  }

  if (!data) {
    return notFound();
  }

  // Non-blocking server-side view impression recording
  try {
    apiClient('bio-links/track', {
      method: 'POST',
      body: JSON.stringify({ slug, type: 'view' }),
    }).catch(() => { });
  } catch {
    // Ignore impression logging errors
  }

  const rawTheme = THEME_PRESETS[data.themePreset] || THEME_PRESETS['instance-mesh'];
  const theme = {
    ...rawTheme,
    cardClass: resolveCardStyle(rawTheme.cardClass, data.themeConfig?.buttonStyle),
  };
  const radiusClass = data.themeConfig?.buttonRadius || 'rounded-2xl';

  const activeSocialButtons = (data.socialButtons || [])
    .filter((b) => b.isActive && b.value && b.value.trim().length > 0)
    .sort((a, b) => a.order - b.order);

  const activeLinks = (data.links || [])
    .filter((l) => l.isActive && l.title && l.title.trim().length > 0)
    .sort((a, b) => a.order - b.order);

  const activeProducts = (data.products || [])
    .filter((p) => p.isActive && p.title && p.title.trim().length > 0)
    .sort((a, b) => a.order - b.order);

  const existingOrder = data.sectionOrder || [];
  const existingIds = existingOrder.map((s) => s.id);
  const missing = DEFAULT_SECTION_ORDER.filter((def) => !existingIds.includes(def.id));
  const resolvedSectionOrder = existingOrder.length > 0 ? [...existingOrder, ...missing] : DEFAULT_SECTION_ORDER;

  return (
    <div className={`relative min-h-screen w-full flex flex-col ${theme.bgClass} transition-colors duration-300`}>
      {/* Ad Tracking & Pixel Scripts */}
      <PixelScripts config={data.pixelConfig} />

      {/* Atmospheric Mesh background */}
      {theme.hasMesh && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-70">
          <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-[#f5dfcf] blur-3xl opacity-80" />
          <div className="absolute top-72 -right-20 w-72 h-72 rounded-full bg-[#d7e4d5] blur-3xl opacity-80" />
          <div className="absolute bottom-20 left-10 w-60 h-60 rounded-full bg-[#f7ebc8] blur-3xl opacity-70" />
        </div>
      )}

      {/* Cover Header */}
      <div
        className="relative h-40 sm:h-44 w-full shrink-0 z-10 bg-cover bg-center"
        style={{
          backgroundColor:
            data.coverType === 'color' ? data.coverColor || '#2f5c50' : undefined,
          backgroundImage:
            data.coverType === 'image' && data.coverImage
              ? `url(${data.coverImage})`
              : undefined,
        }}
      >
        {data.coverType === 'mesh' && (
          <div className="w-full h-full bg-gradient-to-tr from-[#2f5c50] via-[#1b3d34] to-[#f2c94c]/30" />
        )}
        <div className="absolute inset-0 bg-black/10" />
      </div>

      {/* Profile Header */}
      <div className="relative px-6 pt-0 pb-4 flex flex-col items-center text-center z-10 -mt-16">
        {/* Avatar */}
        <div className="relative w-28 h-28 rounded-full p-1.5 bg-white shadow-lg backdrop-blur-sm">
          <div className="w-full h-full rounded-full overflow-hidden bg-zinc-200 relative flex items-center justify-center">
            {data.avatarUrl ? (
              <Image
                src={data.avatarUrl}
                alt={data.displayName}
                fill
                priority
                className="object-cover"
                sizes="112px"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-[#2f5c50] to-[#f2c94c] flex items-center justify-center text-white font-bold text-3xl">
                {data.displayName ? data.displayName.slice(0, 1).toUpperCase() : 'I'}
              </div>
            )}
          </div>
        </div>

        {/* Display Name */}
        <div className="mt-3">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
            {data.displayName}
          </h1>
        </div>

        {/* Location Badge */}
        {data.location && (
          <div className="flex items-center gap-1.5 text-xs opacity-75 mt-1 font-medium">
            <MapPin className="w-3.5 h-3.5 text-red-500/80" />
            <span>{data.location}</span>
          </div>
        )}

        {/* Bio */}
        {data.bio && (
          <p className="text-sm max-w-xs mt-2.5 opacity-85 leading-relaxed font-normal">
            {data.bio}
          </p>
        )}

        {/* Social Buttons Row */}
        {activeSocialButtons.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4 max-w-xs">
            {activeSocialButtons.map((btn) => (
              <PublicSocialButton
                key={btn.platform}
                platform={btn.platform}
                value={btn.value}
                slug={slug}
                badgeClass={theme.socialBadgeClass}
              />
            ))}
          </div>
        )}
      </div>

      {/* Links & Sections Feed with Category Tabs Filter */}
      <PublicSectionsFeed
        data={data}
        slug={slug}
        theme={theme}
        radiusClass={radiusClass}
        resolvedSectionOrder={resolvedSectionOrder}
        activeLinks={activeLinks}
        activeProducts={activeProducts}
      />

      {/* Powered by Instance Footer */}
      <div className="pt-2 pb-8 text-center relative z-10">
        <a
          href={process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://tryinstance.vercel.app'}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs opacity-40 hover:opacity-80 transition-opacity"
        >
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span className="font-medium">Powered by Instance</span>
        </a>
      </div>
    </div>
  );
}
