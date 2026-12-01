'use client';

import React, { useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import {
  Share2,
  Save,
  Check,
  Loader2,
  ExternalLink,
  Layers,
  BarChart3,
  User,
  Palette,
  Link as LinkIcon,
  ShoppingBag,
  HelpCircle,
  Target,
  Video,
} from 'lucide-react';
import { BioPageData } from './types';
import ProfileSettingsCard from './ProfileSettingsCard';
import SocialButtonsSection from './SocialButtonsSection';
import CustomLinksManager from './CustomLinksManager';
import ThemeSelector from './ThemeSelector';
import LivePhonePreview from './LivePhonePreview';
import BioAnalyticsView from './BioAnalyticsView';
import ShareModal from './ShareModal';
import LeadCaptureCardEditor from './LeadCaptureCardEditor';
import ContactCardEditor from './ContactCardEditor';
import ProductsManager from './ProductsManager';
import SectionLayoutManager from './SectionLayoutManager';
import FaqManager from './FaqManager';
import PixelSettingsCard from './PixelSettingsCard';
import MediaEmbedManager from './MediaEmbedManager';
import { CategoryTabsManager } from './CategoryTabsManager';
import { toast } from '@/lib/toast';

interface BioLinkStudioProps {
  company: any;
  initialBioPage: any;
}

export default function BioLinkStudio({ company, initialBioPage }: BioLinkStudioProps) {
  const params = useParams();
  const locale = (params?.locale as string) || 'en';
  const [data, setData] = useState<BioPageData>(() => {
    return (
      initialBioPage || {
        id: '',
        companyId: company.id,
        slug: company.companyId || 'brand',
        displayName: company.name || 'My Brand',
        bio: company.companyDescription || '',
        avatarUrl: company.companyImage || null,
        coverType: 'mesh',
        coverColor: '#2f5c50',
        coverImage: null,
        themePreset: 'instance-mesh',
        themeConfig: { buttonRadius: 'rounded-2xl' },
        contactCardConfig: null,
        isPublished: true,
        socialButtons: [],
        links: [],
      }
    );
  });

  const [activeTab, setActiveTab] = useState<'editor' | 'analytics'>('editor');
  const [editorSection, setEditorSection] = useState<'links' | 'products' | 'media' | 'faqs' | 'pixels' | 'profile' | 'theme'>('links');
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(true);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [isSlugValid, setIsSlugValid] = useState(true);

  // Mark changes
  const updateData = useCallback((patch: Partial<BioPageData>) => {
    setData((prev) => ({ ...prev, ...patch }));
    setIsSaved(false);
    setHasUnsavedChanges(true);
  }, []);

  // Upload handler delegating to API
  const handleUploadImage = async (file: File): Promise<string | null> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/bio-links/upload', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Upload failed');
      const json = await res.json();
      return json.url;
    } catch (err) {
      console.error('Image upload error:', err);
      return null;
    }
  };

  // Save changes to backend
  const handleSave = async () => {
    if (isSaving) return;
    if (!isSlugValid) {
      toast.error('Invalid or reserved handle', 'Please choose an available username before saving.');
      return;
    }
    setIsSaving(true);
    try {
      // 1. Save settings
      const settingsRes = await fetch('/api/bio-links/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: data.slug,
          displayName: data.displayName,
          location: data.location,
          bio: data.bio,
          avatarUrl: data.avatarUrl,
          coverType: data.coverType,
          coverColor: data.coverColor,
          coverImage: data.coverImage,
          themePreset: data.themePreset,
          themeConfig: data.themeConfig,
          leadCaptureConfig: data.leadCaptureConfig,
          contactCardConfig: data.contactCardConfig,
          sectionOrder: data.sectionOrder,
          pixelConfig: data.pixelConfig,
          mediaConfig: data.mediaConfig,
          categoryTabs: data.categoryTabs,
          faqTitle: data.faqTitle,
          faqSubtitle: data.faqSubtitle,
          isPublished: data.isPublished,
          seoTitle: data.seoTitle,
          seoDescription: data.seoDescription,
        }),
      });

      if (!settingsRes.ok) {
        const errJson = (await settingsRes.json().catch(() => ({}))) as { message?: string };
        throw new Error(errJson.message || 'Failed to save settings');
      }

      // 2. Save buttons
      await fetch('/api/bio-links/buttons', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buttons: data.socialButtons }),
      });

      // 3. Save links
      await fetch('/api/bio-links/links', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ links: data.links }),
      });

      // 4. Save products
      if (data.products) {
        await fetch('/api/bio-links/products', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ products: data.products }),
        });
      }

      // 5. Save FAQs
      if (data.faqs) {
        await fetch('/api/bio-links/faqs', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: data.faqTitle,
            subtitle: data.faqSubtitle,
            faqs: data.faqs,
          }),
        });
      }

      setIsSaved(true);
      setHasUnsavedChanges(false);
      toast.success('Bio link updated', 'All changes published successfully');
    } catch (err) {
      console.error('Failed to save bio-links page:', err);
      const msg = err instanceof Error ? err.message : 'Failed to save bio link';
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Studio Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white/80 backdrop-blur-md border border-white/80 shadow-xs">
        {/* Left: Section Navigator */}
        <div className="flex items-center gap-2">
          <div className="seg-track">
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-all ${activeTab === 'editor'
                ? 'seg-pill-active'
                : 'text-zinc-600 hover:text-zinc-900'
                }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Studio & Customizer</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-all ${activeTab === 'analytics'
                ? 'seg-pill-active'
                : 'text-zinc-600 hover:text-zinc-900'
                }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Analytics & Metrics</span>
            </button>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5">
          {/* Public Link Pill */}
          <a
            href={`/l/${data.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-mono text-slate-700 flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            title="Open live bio page"
          >
            <span>/l/{data.slug}</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>

          {/* Share Button */}
          <button
            type="button"
            onClick={() => setShareModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-slate-500" />
            <span>Share</span>
          </button>

          {/* Save Button */}
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSave}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer ${hasUnsavedChanges
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-sm shadow-blue-500/20'
              : isSaved
                ? 'bg-emerald-50 hover:bg-emerald-100/70 text-emerald-700 border border-emerald-200/80'
                : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
              }`}
          >
            {isSaving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                <span className="text-blue-700">Saving...</span>
              </>
            ) : isSaved ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {activeTab !== 'analytics' && (
        <div>
          {/* Editor Sub-Tab Navigation */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-50/90 border border-slate-200/80 overflow-x-auto max-w-[90%] mx-auto justify-center">
            <button
              type="button"
              onClick={() => setEditorSection('profile')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${editorSection === 'profile'
                ? 'bg-white text-blue-700 font-bold shadow-2xs border border-blue-100/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <User className={`w-4 h-4 ${editorSection === 'profile' ? 'text-blue-600' : 'text-slate-400'}`} />
              <span>Profile & Header</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorSection('links')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${editorSection === 'links'
                ? 'bg-white text-blue-700 font-bold shadow-2xs border border-blue-100/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <LinkIcon className={`w-4 h-4 ${editorSection === 'links' ? 'text-blue-600' : 'text-slate-400'}`} />
              <span>Links & Socials</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorSection('products')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${editorSection === 'products'
                ? 'bg-white text-blue-700 font-bold shadow-2xs border border-blue-100/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <ShoppingBag className={`w-4 h-4 ${editorSection === 'products' ? 'text-blue-600' : 'text-slate-400'}`} />
              <span>Products & Offers</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorSection('media')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${editorSection === 'media'
                ? 'bg-white text-blue-700 font-bold shadow-2xs border border-blue-100/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <Video className={`w-4 h-4 ${editorSection === 'media' ? 'text-blue-600' : 'text-slate-400'}`} />
              <span>Media Embeds</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorSection('faqs')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${editorSection === 'faqs'
                ? 'bg-white text-blue-700 font-bold shadow-2xs border border-blue-100/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <HelpCircle className={`w-4 h-4 ${editorSection === 'faqs' ? 'text-blue-600' : 'text-slate-400'}`} />
              <span>FAQ Accordion</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorSection('pixels')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${editorSection === 'pixels'
                ? 'bg-white text-blue-700 font-bold shadow-2xs border border-blue-100/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <Target className={`w-4 h-4 ${editorSection === 'pixels' ? 'text-blue-600' : 'text-slate-400'}`} />
              <span>Tracking & Pixels</span>
            </button>

            <button
              type="button"
              onClick={() => setEditorSection('theme')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${editorSection === 'theme'
                ? 'bg-white text-blue-700 font-bold shadow-2xs border border-blue-100/80'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
            >
              <Palette className={`w-4 h-4 ${editorSection === 'theme' ? 'text-blue-600' : 'text-slate-400'}`} />
              <span>Themes & Styling</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Studio Viewport */}
      {activeTab === 'analytics' ? (
        <BioAnalyticsView />
      ) : (
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start ml-5">
            {/* Left Column: Form Editor (7 cols) */}
            <div className="lg:col-span-7 space-y-6">


              {/* Sub-Section 1: Links & Socials */}
              {editorSection === 'links' && (
                <div className="space-y-6">
                  <SectionLayoutManager
                    order={data.sectionOrder}
                    onChange={(sectionOrder) => updateData({ sectionOrder })}
                  />
                  <CategoryTabsManager
                    config={data.categoryTabs}
                    onChange={(categoryTabs) => updateData({ categoryTabs })}
                  />
                    <SocialButtonsSection
                      buttons={data.socialButtons}
                      onChange={(socialButtons) => updateData({ socialButtons })}
                    />
                    <CustomLinksManager
                      links={data.links}
                      onChange={(links) => updateData({ links })}
                      onUploadImage={handleUploadImage}
                      categoryTabs={data.categoryTabs?.enabled ? data.categoryTabs.tabs : []}
                    />
                  <LeadCaptureCardEditor
                    config={data.leadCaptureConfig}
                    onChange={(leadCaptureConfig) => updateData({ leadCaptureConfig })}
                  />
                  <ContactCardEditor
                    config={data.contactCardConfig}
                    onChange={(contactCardConfig) => updateData({ contactCardConfig })}
                    profile={{
                      displayName: data.displayName,
                      bio: data.bio,
                      avatarUrl: data.avatarUrl,
                      slug: data.slug,
                    }}
                  />
                </div>
              )}

              {/* Sub-Section 2: Products & Offers */}
              {editorSection === 'products' && (
                <ProductsManager
                  products={data.products || []}
                  onChange={(products) => updateData({ products })}
                  onUploadImage={handleUploadImage}
                  categoryTabs={data.categoryTabs?.enabled ? data.categoryTabs.tabs : []}
                />
              )}

              {/* Sub-Section: Media Embeds */}
              {editorSection === 'media' && (
                <MediaEmbedManager
                  media={data.mediaConfig || []}
                  onChange={(mediaConfig) => updateData({ mediaConfig })}
                />
              )}

              {/* Sub-Section 3: FAQ Accordion */}
              {editorSection === 'faqs' && (
                <FaqManager
                  faqTitle={data.faqTitle}
                  faqSubtitle={data.faqSubtitle}
                  faqs={data.faqs || []}
                  onTitleChange={(faqTitle) => updateData({ faqTitle })}
                  onSubtitleChange={(faqSubtitle) => updateData({ faqSubtitle })}
                  onChange={(faqs) => updateData({ faqs })}
                />
              )}

              {/* Sub-Section 4: Tracking & Pixels */}
              {editorSection === 'pixels' && (
                <PixelSettingsCard
                  config={data.pixelConfig}
                  onChange={(pixelConfig) => updateData({ pixelConfig })}
                />
              )}

              {/* Sub-Section 2: Profile & Header */}
              {editorSection === 'profile' && (
                <ProfileSettingsCard
                  data={data}
                  onChange={updateData}
                  onUploadImage={handleUploadImage}
                />
              )}

              {/* Sub-Section 3: Themes & Styling */}
              {editorSection === 'theme' && (
                <ThemeSelector data={data} onChange={updateData} />
              )}
            </div>

            {/* Right Column: Sticky Live Phone Canvas (5 cols) */}
            <div className="lg:col-span-5 sticky top-20 flex justify-center">
              <LivePhonePreview data={data} />
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      <ShareModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        slug={data.slug}
        locale={locale}
      />
    </div>
  );
}
