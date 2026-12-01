'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  ShoppingBag,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  MousePointerClick,
  Tag,
  ExternalLink,
} from 'lucide-react';
import { ProductCardData } from './types';
import { SchedulingEditor } from './SchedulingEditor';
import { UtmBuilderModal } from './UtmBuilderModal';

function isAmazonUrl(url: string): boolean {
  if (!url) return false;
  return /^(https?:\/\/)?([a-zA-Z0-9-]+\.)*(amazon\.[a-z\.]+|amzn\.to)/i.test(url.trim());
}

function extractAmazonAffiliateTag(rawUrl: string): string | null {
  if (!rawUrl) return null;
  try {
    let urlToParse = rawUrl.trim();
    if (!/^https?:\/\//i.test(urlToParse)) urlToParse = `https://${urlToParse}`;
    const parsed = new URL(urlToParse);
    return parsed.searchParams.get('tag');
  } catch {
    const match = rawUrl.match(/[?&]tag=([^&]+)/i);
    return match ? decodeURIComponent(match[1]) : null;
  }
}

function appendAmazonAffiliateTag(rawUrl: string, tag: string): string {
  if (!rawUrl || !tag) return rawUrl;
  const cleanTag = tag.trim().replace(/^tag=/, '');
  if (!cleanTag) return rawUrl;

  try {
    let urlToParse = rawUrl.trim();
    if (!/^https?:\/\//i.test(urlToParse)) {
      urlToParse = `https://${urlToParse}`;
    }
    const parsed = new URL(urlToParse);
    parsed.searchParams.set('tag', cleanTag);
    return parsed.toString();
  } catch {
    const separator = rawUrl.includes('?') ? '&' : '?';
    if (/([?&])tag=[^&]*/i.test(rawUrl)) {
      return rawUrl.replace(/([?&])tag=[^&]*/i, `$1tag=${encodeURIComponent(cleanTag)}`);
    }
    return `${rawUrl}${separator}tag=${encodeURIComponent(cleanTag)}`;
  }
}

function removeAmazonAffiliateTag(rawUrl: string): string {
  if (!rawUrl) return rawUrl;
  try {
    let urlToParse = rawUrl.trim();
    if (!/^https?:\/\//i.test(urlToParse)) urlToParse = `https://${urlToParse}`;
    const parsed = new URL(urlToParse);
    parsed.searchParams.delete('tag');
    return parsed.toString();
  } catch {
    return rawUrl.replace(/([?&])tag=[^&]*(&|$)/i, (match, p1, p2) => (p1 === '?' && p2 ? '?' : ''));
  }
}

interface ProductsManagerProps {
  products: ProductCardData[];
  onChange: (products: ProductCardData[]) => void;
  onUploadImage: (file: File) => Promise<string | null>;
  categoryTabs?: string[];
}

export default function ProductsManager({
  products = [],
  onChange,
  onUploadImage,
  categoryTabs = [],
}: ProductsManagerProps) {
  const [utmModalIndex, setUtmModalIndex] = useState<number | null>(null);

  const handleAddProduct = () => {
    const newProduct: ProductCardData = {
      title: 'New Product / Course',
      description: 'Short 1-2 sentence overview of your offer',
      price: '$49',
      originalPrice: '$99',
      buttonText: 'Buy Now',
      url: 'https://',
      badge: 'Best Seller',
      order: products.length,
      isActive: true,
      clicksCount: 0,
    };
    onChange([...products, newProduct]);
  };

  const handleUpdate = (index: number, patch: Partial<ProductCardData>) => {
    const copy = [...products];
    copy[index] = { ...copy[index], ...patch };
    onChange(copy);
  };

  const handleRemove = (index: number) => {
    const updated = products
      .filter((_, idx) => idx !== index)
      .map((p, idx) => ({ ...p, order: idx }));
    onChange(updated);
  };

  const handleMove = (fromIndex: number, direction: 'up' | 'down') => {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= products.length) return;

    const copy = [...products];
    const temp = copy[fromIndex];
    copy[fromIndex] = copy[toIndex];
    copy[toIndex] = temp;

    const reordered = copy.map((p, idx) => ({ ...p, order: idx }));
    onChange(reordered);
  };

  const handleImageUpload = async (index: number, file: File) => {
    const url = await onUploadImage(file);
    if (url) {
      handleUpdate(index, { imageUrl: url });
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-white/80 p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-100 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-zinc-900">Products & Digital Offers</h3>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
              1-Click Checkout
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Showcase courses, e-books, physical goods, or consulting with direct payment links
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddProduct}
          className="px-3.5 py-2 text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl flex items-center gap-1.5 shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Product Card</span>
        </button>
      </div>

      {/* Product Cards List */}
      <div className="space-y-4">
        {products.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50">
            <ShoppingBag className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
            <h4 className="text-sm font-medium text-zinc-700">No products added yet</h4>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              Add your first product card to start selling courses, merchandise, or downloads directly from your bio link.
            </p>
            <button
              type="button"
              onClick={handleAddProduct}
              className="mt-4 px-4 py-2 text-xs font-semibold bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-800 rounded-xl inline-flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Product Card</span>
            </button>
          </div>
        ) : (
          products.map((prod, index) => {
            return (
              <div
                key={prod.id || index}
                className="p-4 rounded-2xl border border-zinc-200 bg-white shadow-2xs hover:border-zinc-300 transition-all space-y-3"
              >
                {/* Header Row: Move, Status, Title, Actions */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {/* Move buttons */}
                    <div className="flex flex-col gap-0.5 text-zinc-400">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMove(index, 'up')}
                        className="hover:text-zinc-700 disabled:opacity-20 text-[10px] leading-none"
                        title="Move up"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        disabled={index === products.length - 1}
                        onClick={() => handleMove(index, 'down')}
                        className="hover:text-zinc-700 disabled:opacity-20 text-[10px] leading-none"
                        title="Move down"
                      >
                        ▼
                      </button>
                    </div>

                    <span className="text-xs font-bold text-zinc-400 font-mono">
                      #{index + 1}
                    </span>

                    <span className="text-xs font-semibold text-zinc-800 truncate max-w-[180px]">
                      {prod.title}
                    </span>

                    {/* Denormalized Clicks metric */}
                    {prod.clicksCount !== undefined && prod.clicksCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">
                        <MousePointerClick className="w-3 h-3" />
                        <span>{prod.clicksCount} orders/clicks</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Active Switch */}
                    <button
                      type="button"
                      onClick={() => handleUpdate(index, { isActive: !prod.isActive })}
                      className={`p-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                        prod.isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-zinc-100 text-zinc-400 border-zinc-200'
                      }`}
                      title={prod.isActive ? 'Active on public page' : 'Hidden from public page'}
                    >
                      {prod.isActive ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Active</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => handleRemove(index)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Form Inputs Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
                  {/* Image Column (3 cols) */}
                  <div className="sm:col-span-3 flex flex-col items-center justify-center p-2 rounded-xl border border-zinc-200 bg-zinc-50/50 text-center">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-zinc-200 flex items-center justify-center mb-1.5 shadow-2xs">
                      {prod.imageUrl ? (
                        <Image
                          src={prod.imageUrl}
                          alt="Product"
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      ) : (
                        <ShoppingBag className="w-6 h-6 text-zinc-400" />
                      )}
                    </div>
                    <label className="text-[10px] font-medium text-blue-600 hover:underline cursor-pointer">
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(index, file);
                        }}
                      />
                    </label>
                  </div>

                  {/* Title & Description (5 cols) */}
                  <div className="sm:col-span-5 space-y-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-0.5">
                        Product / Course Title
                      </label>
                      <input
                        type="text"
                        value={prod.title}
                        onChange={(e) => handleUpdate(index, { title: e.target.value })}
                        placeholder="e.g. Masterclass 2026"
                        className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-0.5">
                        Short Summary
                      </label>
                      <textarea
                        rows={2}
                        value={prod.description || ''}
                        onChange={(e) => handleUpdate(index, { description: e.target.value })}
                        placeholder="Key value proposition..."
                        className="w-full px-3 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-600 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                      />
                    </div>
                  </div>

                  {/* Pricing, CTA & Checkout URL (4 cols) */}
                  <div className="sm:col-span-4 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-0.5">
                          Sale Price
                        </label>
                        <input
                          type="text"
                          value={prod.price || ''}
                          onChange={(e) => handleUpdate(index, { price: e.target.value })}
                          placeholder="$49"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs font-bold text-zinc-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-0.5">
                          Original Price
                        </label>
                        <input
                          type="text"
                          value={prod.originalPrice || ''}
                          onChange={(e) => handleUpdate(index, { originalPrice: e.target.value })}
                          placeholder="$99"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-400 line-through focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-0.5">
                          Button Text
                        </label>
                        <input
                          type="text"
                          value={prod.buttonText}
                          onChange={(e) => handleUpdate(index, { buttonText: e.target.value })}
                          placeholder="Buy Now"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-0.5">
                          Badge / Category
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={prod.badge || ''}
                            onChange={(e) => handleUpdate(index, { badge: e.target.value })}
                            placeholder="Best Seller"
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-700 focus:outline-none focus:ring-1 focus:ring-blue-500 min-w-0"
                          />
                          {categoryTabs.length > 0 && (
                            <select
                              value={prod.category || ''}
                              onChange={(e) => handleUpdate(index, { category: e.target.value || null })}
                              className="px-2 py-1.5 rounded-lg border border-zinc-200 text-xs text-zinc-700 bg-white focus:outline-none focus:ring-1 focus:ring-purple-500 shrink-0 font-medium"
                              title="Assign to Category Tab"
                            >
                              <option value="">Tab: All</option>
                              {categoryTabs
                                .filter((t) => t.toLowerCase() !== 'all')
                                .map((t) => (
                                  <option key={t} value={t}>
                                    Tab: {t}
                                  </option>
                                ))}
                            </select>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-zinc-500 uppercase tracking-wider mb-0.5">
                        Checkout / Payment URL
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={prod.url}
                          onChange={(e) => handleUpdate(index, { url: e.target.value })}
                          placeholder="https://buy.stripe.com/..."
                          className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 text-xs font-mono text-zinc-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <button
                          type="button"
                          onClick={() => setUtmModalIndex(index)}
                          className={`px-2 py-1.5 rounded-lg border text-[10px] font-semibold transition-colors flex items-center gap-1 shrink-0 ${
                            prod.url.includes('utm_')
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:bg-zinc-100'
                          }`}
                          title="Build UTM tracking parameters"
                        >
                          <Tag className="w-3 h-3" />
                          <span>UTM</span>
                        </button>
                      </div>

                      {/* Amazon Affiliate Assistant */}
                      {(() => {
                        const hasAmazon = isAmazonUrl(prod.url);
                        if (!hasAmazon) return null;
                        const currentTag = extractAmazonAffiliateTag(prod.url);

                        return (
                          <div className="mt-2 p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 text-amber-950 font-semibold text-[11px]">
                                <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                Amazon Link Detected
                              </div>
                              {currentTag ? (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-300">
                                  Tag Active: {currentTag}
                                </span>
                              ) : (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-medium border border-amber-200">
                                  No Affiliate Tag Attached
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                placeholder="Associate Tag (e.g. tag-20)"
                                defaultValue={currentTag || ''}
                                id={`amazon-tag-input-${index}`}
                                className="flex-1 px-2.5 py-1 rounded-lg border border-amber-300/80 bg-white text-xs font-mono text-zinc-800 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const el = document.getElementById(`amazon-tag-input-${index}`) as HTMLInputElement;
                                  const tagValue = el?.value?.trim();
                                  if (tagValue) {
                                    const updatedUrl = appendAmazonAffiliateTag(prod.url, tagValue);
                                    handleUpdate(index, { url: updatedUrl });
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs transition-colors shrink-0 cursor-pointer shadow-xs"
                              >
                                Apply Tag
                              </button>
                              {currentTag && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updatedUrl = removeAmazonAffiliateTag(prod.url);
                                    handleUpdate(index, { url: updatedUrl });
                                    const el = document.getElementById(`amazon-tag-input-${index}`) as HTMLInputElement;
                                    if (el) el.value = '';
                                  }}
                                  className="px-2 py-1 rounded-lg text-zinc-500 hover:text-rose-600 text-xs font-medium transition-colors cursor-pointer"
                                  title="Remove Affiliate Tag"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                {/* Scheduling & Countdown Timer */}
                <SchedulingEditor
                  startDate={prod.startDate}
                  endDate={prod.endDate}
                  showCountdown={prod.showCountdown}
                  expirationAction={prod.expirationAction}
                  redirectUrl={prod.redirectUrl}
                  onChange={(updates) => handleUpdate(index, updates)}
                />
              </div>
            );
          })
        )}
      </div>

      {/* UTM Parameter Builder Modal */}
      {utmModalIndex !== null && products[utmModalIndex] && (
        <UtmBuilderModal
          isOpen={true}
          onClose={() => setUtmModalIndex(null)}
          currentUrl={products[utmModalIndex].url}
          defaultTitle={products[utmModalIndex].title}
          onApply={(finalUrl) => {
            handleUpdate(utmModalIndex, { url: finalUrl });
            setUtmModalIndex(null);
          }}
        />
      )}
    </div>
  );
}
