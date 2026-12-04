'use client';

import React, { useEffect, useState } from 'react';
import {
  Eye,
  MousePointerClick,
  TrendingUp,
  Smartphone,
  Globe,
  Share2,
  Loader2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useBioLinkErrorMessages } from './useBioLinkErrorMessages';
import { toast } from '@/lib/toast';
import { SocialIcon } from './SocialIcon';
import { SOCIAL_PLATFORMS } from './social-platforms';

interface AnalyticsData {
  totalViews: number;
  todayViews: number;
  totalClicks: number;
  todayClicks: number;
  socialClicksTotal: number;
  linkClicksTotal: number;
  ctr: number;
  timeRange: string;
  timeSeries: Array<{
    date: string;
    views: number;
    linkClicks: number;
    socialClicks: number;
    totalClicks: number;
  }>;
  links: Array<{
    id: string;
    title: string;
    url: string;
    clicksToday: number;
    clicksTotal: number;
    isActive: boolean;
  }>;
  socialButtons: Array<{
    id: string;
    platform: string;
    value: string;
    clicksToday: number;
    clicksTotal: number;
    isActive: boolean;
  }>;
  devices: Array<{
    name: string;
    count: number;
    percentage: number;
  }>;
  referrers: Array<{
    name: string;
    count: number;
    percentage: number;
  }>;
}

export default function BioAnalyticsView() {
  const { loadAnalytics } = useBioLinkErrorMessages();
  const [timeRange, setTimeRange] = useState<'today' | '7d' | '30d' | '90d' | 'all'>('30d');
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/bio-links/analytics?timeRange=${timeRange}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setData(await res.json());
      } catch (err) {
        console.error('Failed to load bio-links analytics:', err);
        toast.error(loadAnalytics);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [timeRange, loadAnalytics]);

  const timeSeries = data?.timeSeries || [];
  const links = data?.links || [];
  const socialButtons = data?.socialButtons || [];
  const devices = data?.devices || [];
  const referrers = data?.referrers || [];

  return (
    <div className="space-y-6 mx-5 px-2">
      {/* Header with Time Range Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4">
        <div>
          <h3 className="text-sm font-bold text-zinc-900">Bio Link Performance Analytics</h3>
          <p className="text-xs text-zinc-500 mt-0.5">
            Real-time engagement, social conversions, and device attribution
          </p>
        </div>

        {/* Time Range Pills */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 border border-zinc-200/80">
          {(
            [
              { id: 'today', label: 'Today' },
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
              { id: '90d', label: '90 Days' },
              { id: 'all', label: 'All Time' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTimeRange(item.id)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${timeRange === item.id
                ? 'bg-white text-zinc-900 shadow-2xs'
                : 'text-zinc-500 hover:text-zinc-800'
                }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading && !data ? (
        <div className="py-24 flex flex-col items-center justify-center text-zinc-400 gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-xs font-medium">Crunching analytics...</span>
        </div>
      ) : (
        <>
          {/* 4 Primary KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Impressions */}
            <div className="p-5 rounded-2xl border border-white/80 bg-white/80 backdrop-blur-md shadow-xs">
              <div className="flex items-center justify-between text-zinc-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Impressions</span>
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Eye className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-zinc-900 tracking-tight">
                  {(data?.totalViews || 0).toLocaleString()}
                </span>
                {(data?.todayViews || 0) > 0 && (
                  <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-md">
                    +{data?.todayViews} today
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">Total page visits in period</p>
            </div>

            {/* Total Clicks */}
            <div className="p-5 rounded-2xl border border-white/80 bg-white/80 backdrop-blur-md shadow-xs">
              <div className="flex items-center justify-between text-zinc-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Total Clicks</span>
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <MousePointerClick className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-zinc-900 tracking-tight">
                  {(data?.totalClicks || 0).toLocaleString()}
                </span>
                {(data?.todayClicks || 0) > 0 && (
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                    +{data?.todayClicks} today
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">
                {(data?.linkClicksTotal || 0)} links, {(data?.socialClicksTotal || 0)} social
              </p>
            </div>

            {/* Overall CTR */}
            <div className="p-5 rounded-2xl border border-white/80 bg-white/80 backdrop-blur-md shadow-xs">
              <div className="flex items-center justify-between text-zinc-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Overall CTR</span>
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-zinc-900 tracking-tight">
                {data?.ctr || 0}%
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">Click conversion percentage</p>
            </div>

            {/* Social Button Actions */}
            <div className="p-5 rounded-2xl border border-white/80 bg-white/80 backdrop-blur-md shadow-xs">
              <div className="flex items-center justify-between text-zinc-500 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Social Actions</span>
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                  <Share2 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-zinc-900 tracking-tight">
                {(data?.socialClicksTotal || 0).toLocaleString()}
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">WhatsApp, Phone, Email taps</p>
            </div>
          </div>

          {/* Interactive Multi-Series Timeline Chart */}
          <div className="p-6 rounded-2xl border border-white/80 bg-white/80 backdrop-blur-md shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h4 className="text-sm font-bold text-zinc-900">Traffic & Conversion Dynamics</h4>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Daily page impressions compared to custom link and social badge taps
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-zinc-600">Impressions</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-zinc-600">Link Clicks</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-purple-500" />
                  <span className="text-zinc-600">Social Taps</span>
                </div>
              </div>
            </div>

            <div className="h-72 w-full">
              {timeSeries.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-zinc-400">
                  No traffic recorded in this period
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timeSeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="colorLinks" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="colorSocial" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10, fill: '#9ca3af' }}
                      tickFormatter={(val) => val.slice(5)}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10, fill: '#9ca3af' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderRadius: '12px',
                        border: '1px solid #e5e7eb',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                        fontSize: '11px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="views"
                      name="Impressions"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorViews)"
                    />
                    <Area
                      type="monotone"
                      dataKey="linkClicks"
                      name="Link Clicks"
                      stroke="#10b981"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorLinks)"
                    />
                    <Area
                      type="monotone"
                      dataKey="socialClicks"
                      name="Social Taps"
                      stroke="#a855f7"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorSocial)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Device & Referrer Attribution Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Devices Card */}
            <div className="p-6 rounded-2xl border border-white/80 bg-white/80 backdrop-blur-md shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-blue-600" />
                  <h4 className="text-sm font-bold text-zinc-900">Device & Browser Environment</h4>
                </div>
              </div>

              {devices.length === 0 ? (
                <p className="text-xs text-zinc-400 py-6 text-center">No device data yet</p>
              ) : (
                <div className="space-y-3">
                  {devices.map((dev) => (
                    <div key={dev.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-zinc-800">{dev.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-zinc-400 font-mono text-[11px]">{dev.count}</span>
                          <span className="font-bold text-zinc-900 w-10 text-right">
                            {dev.percentage}%
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full transition-all"
                          style={{ width: `${dev.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Referrer Sources Card */}
            <div className="p-6 rounded-2xl border border-white/80 bg-white/80 backdrop-blur-md shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-600" />
                  <h4 className="text-sm font-bold text-zinc-900">Traffic Acquisition Channels</h4>
                </div>
              </div>

              {referrers.length === 0 ? (
                <p className="text-xs text-zinc-400 py-6 text-center">No referrer data yet</p>
              ) : (
                <div className="space-y-3">
                  {referrers.map((ref) => (
                    <div key={ref.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-zinc-800">{ref.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-zinc-400 font-mono text-[11px]">{ref.count}</span>
                          <span className="font-bold text-zinc-900 w-10 text-right">
                            {ref.percentage}%
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all"
                          style={{ width: `${ref.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Social Buttons Conversion Table */}
          <div className="p-6 rounded-2xl border border-white/80 bg-white/80 backdrop-blur-md shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-bold text-zinc-900">Social Channel Tap Breakdown</h4>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Direct engagement on WhatsApp, Phone, Email, and Social Badges
                </p>
              </div>
            </div>

            {socialButtons.length === 0 ? (
              <p className="text-xs text-zinc-400 py-4 text-center">No social badges configured</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-100 text-zinc-400 uppercase tracking-wider text-[10px]">
                      <th className="pb-3 font-semibold">Channel</th>
                      <th className="pb-3 font-semibold">Destination Value</th>
                      <th className="pb-3 font-semibold text-right">Clicks Today</th>
                      <th className="pb-3 font-semibold text-right">Total Clicks</th>
                      <th className="pb-3 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-50">
                    {socialButtons.map((btn) => {
                      const platformInfo = SOCIAL_PLATFORMS[btn.platform];
                      return (
                        <tr key={btn.platform} className="hover:bg-zinc-50/50 transition-colors">
                          <td className="py-3 font-medium text-zinc-800 flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-zinc-100 text-zinc-700">
                              <SocialIcon platform={btn.platform} className="w-3.5 h-3.5" />
                            </div>
                            <span>{platformInfo?.name || btn.platform}</span>
                          </td>
                          <td className="py-3 text-zinc-500 font-mono text-[11px] truncate max-w-xs">
                            {btn.value}
                          </td>
                          <td className="py-3 text-right">
                            <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                              +{btn.clicksToday || 0}
                            </span>
                          </td>
                          <td className="py-3 text-right font-bold text-zinc-900">
                            {btn.clicksTotal || 0}
                          </td>
                          <td className="py-3 text-right">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${btn.isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-zinc-100 text-zinc-400'
                                }`}
                            >
                              {btn.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Custom Links Leaderboard Table */}
          <div className="p-6 rounded-2xl border border-white/80 bg-white/80 backdrop-blur-md shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-sm font-bold text-zinc-900">Custom Links Engagement Table</h4>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Detailed performance for every active link card
                </p>
              </div>
            </div>

            {links.length === 0 ? (
              <p className="text-xs text-zinc-400 py-4 text-center">No links to display</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-100 text-zinc-400 uppercase tracking-wider text-[10px]">
                      <th className="pb-3 font-semibold">Title</th>
                      <th className="pb-3 font-semibold">URL Destination</th>
                      <th className="pb-3 font-semibold text-right">Clicks Today</th>
                      <th className="pb-3 font-semibold text-right">Total Clicks</th>
                      <th className="pb-3 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-50">
                    {links.map((link) => (
                      <tr key={link.id} className="hover:bg-zinc-50/50 transition-colors">
                        <td className="py-3 font-medium text-zinc-800">{link.title}</td>
                        <td className="py-3 text-zinc-500 font-mono text-[11px] truncate max-w-xs">
                          {link.url}
                        </td>
                        <td className="py-3 text-right">
                          <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                            +{link.clicksToday || 0}
                          </span>
                        </td>
                        <td className="py-3 text-right font-bold text-zinc-900">
                          {link.clicksTotal || 0}
                        </td>
                        <td className="py-3 text-right">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${link.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-zinc-100 text-zinc-400'
                              }`}
                          >
                            {link.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
