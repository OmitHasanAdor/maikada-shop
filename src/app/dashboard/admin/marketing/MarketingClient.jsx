"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FiExternalLink,
  FiCheckCircle,
  FiFacebook,
  FiBarChart2,
  FiServer,
  FiRefreshCw,
} from "react-icons/fi";
import { FaTiktok } from "react-icons/fa";
import { useLanguage } from "@/context/LanguageContext";

const BASE = process.env.NEXT_PUBLIC_API_URL || "";
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
const GA4_ID = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID || "";
const TIKTOK_PIXEL =
  process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || "";

const META_EVENTS = [
  "PageView",
  "ViewContent",
  "AddToCart",
  "AddToWishlist",
  "InitiateCheckout",
  "Purchase",
  "Search",
];

const GA4_EVENTS = [
  "page_view",
  "view_item",
  "add_to_cart",
  "add_to_wishlist",
  "begin_checkout",
  "purchase",
  "search",
];

const TIKTOK_EVENTS = [
  "PageView",
  "ViewContent",
  "AddToCart",
  "AddToWishlist",
  "InitiateCheckout",
  "CompletePayment",
  "Search",
];

export default function MarketingClient() {
  const { lang } = useLanguage();
  const isBn = lang === "bn";

  const [range, setRange] = useState(7);
  const [status, setStatus] = useState(null);
  const [metaInsights, setMetaInsights] = useState(null);
  const [ga4, setGa4] = useState(null);
  const [loadingMeta, setLoadingMeta] = useState(false);
  const [loadingGa4, setLoadingGa4] = useState(false);

  const loadStatus = useCallback(() => {
    fetch(`${BASE}/admin/marketing-status`)
      .then((r) => r.json())
      .then(setStatus)
      .catch(() =>
        setStatus({
          capiConfigured: false,
          metaAdsConfigured: false,
          ga4Configured: false,
          tiktokConfigured: false,
        })
      );
  }, []);

  const loadMeta = useCallback(() => {
    setLoadingMeta(true);
    fetch(`${BASE}/admin/marketing/meta-insights?range=${range}`)
      .then((r) => r.json())
      .then(setMetaInsights)
      .catch((e) =>
        setMetaInsights({ configured: false, error: e.message, data: [] })
      )
      .finally(() => setLoadingMeta(false));
  }, [range]);

  const loadGa4 = useCallback(() => {
    setLoadingGa4(true);
    fetch(`${BASE}/admin/marketing/ga4-overview?range=${range}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) {
          return {
            configured: false,
            error: data.message || data.error || `HTTP ${r.status}`,
          };
        }
        return data;
      })
      .then(setGa4)
      .catch((e) => setGa4({ configured: false, error: e.message }))
      .finally(() => setLoadingGa4(false));
  }, [range]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    loadMeta();
    loadGa4();
  }, [loadMeta, loadGa4]);

  const pixelOk = Boolean(PIXEL_ID);
  const ga4EnvOk = Boolean(GA4_ID);
  const tiktokEnvOk = Boolean(TIKTOK_PIXEL);
  const capiOk = status?.capiConfigured;
  const adsOk = status?.metaAdsConfigured;
  const ga4ApiOk = status?.ga4Configured;
  const tiktokOk = status?.tiktokConfigured || tiktokEnvOk;

  return (
    <div className="p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#5C0A0A]">
            {isBn ? "মার্কেটিং ও অ্যানালিটিক্স" : "Marketing & Analytics"}
          </h1>
          <p className="mt-1 text-sm text-[#6B5E58]">
            Meta Pixel · CAPI · Ads · GA4 · TikTok
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl border border-[#E8DFD8] bg-white p-0.5 text-sm">
            <button
              type="button"
              onClick={() => setRange(7)}
              className={`rounded-lg px-3 py-1.5 font-medium transition ${
                range === 7
                  ? "bg-[#5C0A0A] text-[#FAF7F2]"
                  : "text-[#6B5E58] hover:bg-[#F0E6E4]"
              }`}
            >
              {isBn ? "৭ দিন" : "7 days"}
            </button>
            <button
              type="button"
              onClick={() => setRange(30)}
              className={`rounded-lg px-3 py-1.5 font-medium transition ${
                range === 30
                  ? "bg-[#5C0A0A] text-[#FAF7F2]"
                  : "text-[#6B5E58] hover:bg-[#F0E6E4]"
              }`}
            >
              {isBn ? "৩০ দিন" : "30 days"}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              loadStatus();
              loadMeta();
              loadGa4();
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E8DFD8] bg-white px-3 py-2 text-sm text-[#5C0A0A]"
          >
            <FiRefreshCw className="h-4 w-4" />
            {isBn ? "রিফ্রেশ" : "Refresh"}
          </button>
        </div>
      </div>

      {/* Status cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatusCard
          icon={<FiFacebook className="h-5 w-5" />}
          title="Meta Pixel"
          ok={pixelOk}
          label={pixelOk ? PIXEL_ID : "—"}
          link={
            PIXEL_ID
              ? `https://business.facebook.com/events_manager2/list/pixel/${PIXEL_ID}`
              : "https://business.facebook.com/events_manager2"
          }
          linkText="Events Manager"
        />
        <StatusCard
          icon={<FiServer className="h-5 w-5" />}
          title="Meta CAPI"
          ok={!!capiOk}
          label={
            capiOk
              ? isBn
                ? "Purchase সার্ভার থেকে"
                : "Server Purchase on"
              : isBn
                ? "টোকেন সেট করুন"
                : "Set server token"
          }
        />
        <StatusCard
          icon={<FiBarChart2 className="h-5 w-5" />}
          title="GA4 tag"
          ok={ga4EnvOk}
          label={GA4_ID || "—"}
          link="https://analytics.google.com/"
          linkText="Open GA4"
        />
        <StatusCard
          icon={<FaTiktok className="h-5 w-5" />}
          title="TikTok Pixel"
          ok={tiktokOk}
          label={
            TIKTOK_PIXEL ||
            status?.tiktokPixelId ||
            (isBn ? "সেট নেই" : "Not set")
          }
          link="https://ads.tiktok.com/marketing_api/docs?id=1701890976123905"
          linkText="TikTok Events"
        />
      </div>

      {/* GA4 */}
      <section className="mt-8 rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#1C1412]">
            GA4 · {isBn ? `শেষ ${range} দিন` : `Last ${range} days`}
          </h2>
          {loadingGa4 && (
            <span className="text-xs text-[#C9B896]">Loading...</span>
          )}
        </div>

        {ga4?.error ? (
          <div className="space-y-2">
            <p className="text-sm text-red-600">{ga4.error}</p>
            <p className="text-xs text-[#6B5E58]">
              {isBn
                ? "Property access + GOOGLE_PRIVATE_KEY ফরম্যাট চেক করুন। API URL টেস্ট করুন।"
                : "Check property access + GOOGLE_PRIVATE_KEY format. Test the API URL."}
            </p>
          </div>
        ) : !ga4ApiOk && ga4?.configured === false ? (
          <EmptyConfig
            isBn={isBn}
            textEn="Add GA4_PROPERTY_ID + GOOGLE_CLIENT_EMAIL + GOOGLE_PRIVATE_KEY on the server. Grant the service account Viewer on the GA4 property."
            textBn="সার্ভারে GA4_PROPERTY_ID + service account দিন এবং GA4 প্রপার্টিতে Viewer অ্যাক্সেস দিন।"
          />
        ) : ga4?.overview ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              ["Users", ga4.overview.activeUsers],
              ["Sessions", ga4.overview.sessions],
              ["Views", ga4.overview.screenPageViews],
              ["Add to cart", ga4.overview.addToCarts],
              ["Purchases", ga4.overview.ecommercePurchases],
              ["Revenue", ga4.overview.purchaseRevenue],
            ].map(([k, v]) => (
              <div
                key={k}
                className="rounded-xl border border-[#E8DFD8] bg-[#F7F3EE]/80 px-3 py-3"
              >
                <p className="text-[11px] text-[#6B5E58]">{k}</p>
                <p className="mt-1 text-lg font-bold text-[#5C0A0A]">
                  {Number(v || 0).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#6B5E58]">
            {loadingGa4
              ? isBn
                ? "লোড হচ্ছে..."
                : "Loading..."
              : isBn
                ? "ডেটা নেই — API রেসপন্স চেক করুন"
                : "No data — check API response"}
          </p>
        )}
      </section>

      {/* TikTok panel */}
      <section className="mt-8 rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
        <h2 className="mb-2 text-sm font-bold text-[#1C1412]">TikTok Pixel</h2>
        <p className="mb-4 text-xs text-[#6B5E58]">
          {isBn
            ? "ব্রাউজার Pixel + সার্ভার Access Token। ক্যাম্পেইন রিপোর্ট আলাদা Marketing API চায়।"
            : "Browser pixel + server access token. Campaign reports need TikTok Marketing API + advertiser id."}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#E8DFD8] bg-[#F7F3EE]/80 px-4 py-3">
            <p className="text-[11px] text-[#6B5E58]">Pixel ID</p>
            <p className="mt-1 break-all font-mono text-sm font-semibold text-[#5C0A0A]">
              {TIKTOK_PIXEL || status?.tiktokPixelId || "—"}
            </p>
          </div>
          <div className="rounded-xl border border-[#E8DFD8] bg-[#F7F3EE]/80 px-4 py-3">
            <p className="text-[11px] text-[#6B5E58]">Events API token</p>
            <p className="mt-1 text-sm font-semibold text-[#5C0A0A]">
              {status?.tiktokConfigured
                ? isBn
                  ? "সার্ভারে সেট আছে"
                  : "Set on server"
                : isBn
                  ? "টোকেন পাওয়া যায়নি"
                  : "Token not detected"}
            </p>
          </div>
        </div>
        <a
          href="https://ads.tiktok.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#5C0A0A] hover:underline"
        >
          TikTok Ads Manager <FiExternalLink className="h-3.5 w-3.5" />
        </a>
      </section>

      {/* Meta campaigns */}
      <section className="mt-8 rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#1C1412]">
            Meta Ads ·{" "}
            {isBn ? `ক্যাম্পেইন (${range} দিন)` : `Campaigns (${range} days)`}
          </h2>
          {loadingMeta && (
            <span className="text-xs text-[#C9B896]">Loading...</span>
          )}
        </div>

        {!adsOk && metaInsights?.configured === false ? (
          <EmptyConfig
            isBn={isBn}
            textEn="Add META_AD_ACCOUNT_ID (act_...) and ads_read token."
            textBn="META_AD_ACCOUNT_ID (act_...) এবং ads_read টোকেন দিন।"
          />
        ) : metaInsights?.error ? (
          <p className="text-sm text-red-600">{metaInsights.error}</p>
        ) : metaInsights?.data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8DFD8] text-xs uppercase text-[#6B5E58]">
                  <th className="py-2 pr-3">Campaign</th>
                  <th className="py-2 pr-3">Spend</th>
                  <th className="py-2 pr-3">Impr.</th>
                  <th className="py-2 pr-3">Clicks</th>
                  <th className="py-2 pr-3">CTR</th>
                  <th className="py-2">CPC</th>
                </tr>
              </thead>
              <tbody>
                {metaInsights.data.map((row, i) => (
                  <tr key={i} className="border-b border-[#E8DFD8]">
                    <td className="py-2.5 pr-3 font-medium text-[#1C1412]">
                      {row.campaign_name || "—"}
                    </td>
                    <td className="py-2.5 pr-3">
                      {Number(row.spend || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3">
                      {Number(row.impressions || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3">
                      {Number(row.clicks || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-3">
                      {row.ctr ? `${Number(row.ctr).toFixed(2)}%` : "—"}
                    </td>
                    <td className="py-2.5">
                      {row.cpc ? Number(row.cpc).toFixed(2) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[#6B5E58]">
            {isBn ? "কোনো ক্যাম্পেইন ডেটা নেই।" : "No campaign data."}
          </p>
        )}
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <EventList title="Meta events" items={META_EVENTS} />
        <EventList title="GA4 events" items={GA4_EVENTS} />
        <EventList title="TikTok events" items={TIKTOK_EVENTS} />
      </div>

      <p className="mt-8 text-center text-xs text-[#6B5E58]">
        <Link href="/dashboard/admin" className="text-[#5C0A0A] hover:underline">
          ← Dashboard
        </Link>
      </p>
    </div>
  );
}

function StatusCard({ icon, title, ok, label, link, linkText }) {
  return (
    <div className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#5C0A0A] text-white">
          {icon}
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
            ok ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"
          }`}
        >
          {ok ? "On" : "Off"}
        </span>
      </div>
      <h3 className="mt-3 text-sm font-bold text-[#1C1412]">{title}</h3>
      <p className="mt-1 break-all font-mono text-xs text-[#6B5E58]">{label}</p>
      {link && (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#5C0A0A] hover:underline"
        >
          {linkText} <FiExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
    </div>
  );
}

function EmptyConfig({ isBn, textEn, textBn }) {
  return (
    <div className="rounded-xl border border-dashed border-[#C9B896] bg-[#FBF8F1] px-4 py-3 text-sm text-[#6B5E58]">
      {isBn ? textBn : textEn}
    </div>
  );
}

function EventList({ title, items }) {
  return (
    <div className="rounded-2xl border border-[#E8DFD8] bg-white p-5 shadow-sm">
      <h2 className="text-sm font-bold text-[#1C1412]">{title}</h2>
      <ul className="mt-3 space-y-1">
        {items.map((e) => (
          <li
            key={e}
            className="flex items-center gap-2 text-sm text-[#6B5E58]"
          >
            <FiCheckCircle className="h-3.5 w-3.5 text-[#5C0A0A]" />
            {e}
          </li>
        ))}
      </ul>
    </div>
  );
}