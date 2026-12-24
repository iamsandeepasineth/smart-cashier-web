import type React from "react";
import { useRef, useState } from "react";
import {
  BarChart3, CheckCircle2, CircleDollarSign, ClipboardList, LifeBuoy, LogOut, Minus, Package, Plus, Search, Settings,
  ShoppingCart, Square, Store, Trash2, Truck, Undo2, UserRound, Wallet, Wrench, X,
} from "lucide-react";
import { LOW_STOCK, formatLkr, type DemoSale } from "./demoSale";
import { useIsoLayoutEffect } from "../../lib/ssr";

const ICON = `${import.meta.env.BASE_URL}icon.svg`;

/**
 * Picture of the demo for readers without JavaScript (some crawlers, AI tools). Inside <noscript>,
 * so browsers that run the live demo never download it. Remake public/demo-screen.webp if the demo changes.
 */
const STATIC_SCREEN =
  `<img src="${import.meta.env.BASE_URL}demo-screen.webp" width="1080" height="624" loading="lazy" decoding="async" ` +
  `alt="Cashier Suite POS checkout screen: product search, stock levels for each product, and the cart with total and Checkout button" ` +
  `style="display:block;width:100%;height:auto" />`;

// Same menu, in the same order, as the desktop app (apps/desktop/src/layout/AppLayout.tsx).
const NAV = [
  { icon: ShoppingCart, label: "POS" },
  { icon: CircleDollarSign, label: "Sales" },
  { icon: Undo2, label: "Returns" },
  { icon: Wallet, label: "Installments" },
  { icon: Package, label: "Products" },
  { icon: Wrench, label: "Repairs" },
  { icon: ClipboardList, label: "GRNs" },
  { icon: Truck, label: "Suppliers" },
  { icon: BarChart3, label: "Reports" },
  { icon: Settings, label: "Settings" },
  { icon: LifeBuoy, label: "Support" },
];

/** Size of the desktop window the mockup is drawn at (the app's smallest supported window). */
const DESIGN_W = 1280;
const TITLE_H = 36;
const CONTENT_H = 704;
const DESIGN_H = TITLE_H + CONTENT_H;

const caps = "text-[11px] font-semibold uppercase leading-4 tracking-[0.05em]";

/**
 * Below this scale (phones) the search box and the quantity buttons are only a few pixels
 * tall, too small to tap. There they are shown but switched off (inert); tapping products,
 * Customer and Checkout still works.
 */
const COMPACT_SCALE = 0.5;
const inert = (on: boolean) => (on ? ({ inert: "" } as Record<string, string>) : {});

/**
 * A faithful, interactive replica of the real Cashier Suite "Current Sale" screen.
 * It is always laid out like the desktop app, then scaled to fit the available width,
 * so phones and tablets see the same screen as a computer.
 *
 * The prerendered HTML holds only the empty frame: the demo's sample products are not
 * page content, so crawlers never see them. The frame keeps its size with CSS
 * (aspect-ratio), so nothing moves when the demo appears.
 */
export function AppMockup({ sale }: { sale: DemoSale }) {
  const outer = useRef<HTMLDivElement>(null);
  // null until measured in the browser
  const [scale, setScale] = useState<number | null>(null);

  useIsoLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    let raf = 0;
    const fit = () => {
      raf = 0;
      const next = Math.min(1, el.clientWidth / DESIGN_W);
      setScale((prev) => (prev !== null && Math.abs(prev - next) < 0.001 ? prev : next));
    };
    fit();
    const ro = new ResizeObserver(() => {
      if (!raf) raf = requestAnimationFrame(fit);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={outer}
      data-nosnippet=""
      className="overflow-hidden rounded-[14px] bg-app-bg shadow-[0_1px_2px_rgba(17,17,17,.06),0_40px_80px_-32px_rgba(17,17,17,.35)]"
      style={{ aspectRatio: `${DESIGN_W} / ${DESIGN_H}`, maxHeight: DESIGN_H }}
    >
      <noscript dangerouslySetInnerHTML={{ __html: STATIC_SCREEN }} />
      {scale !== null && (
      <div
        role="region"
        lang="en"
        aria-label="Interactive Cashier Suite demo with sample data"
        className="origin-top-left overflow-hidden border border-black/10 bg-app-bg font-app text-app-fg"
        style={{ width: DESIGN_W, height: DESIGN_H, transform: `scale(${scale})`, borderRadius: 14 / scale }}
      >
        <TitleBar />
        <div className="flex" style={{ height: CONTENT_H }}>
          <Sidebar />
          <div className="flex min-w-0 flex-1">
            <ProductArea sale={sale} compact={scale < COMPACT_SCALE} />
            <Cart sale={sale} compact={scale < COMPACT_SCALE} />
          </div>
        </div>
      </div>
      )}
    </div>
  );
}

function TitleBar() {
  return (
    <div className="flex items-center justify-between border-b border-app-border/70 bg-white pl-3 text-[12px] text-app-muted select-none" style={{ height: TITLE_H }}>
      <div className="flex items-center gap-2">
        <img src={ICON} alt="" className="h-4 w-4 object-contain" />
        <span className="font-medium text-app-fg">Cashier Suite</span>
      </div>
      <div className="flex h-full" aria-hidden="true">
        <span className="grid w-11 place-items-center"><Minus size={13} /></span>
        <span className="grid w-11 place-items-center"><Square size={11} /></span>
        <span className="grid w-11 place-items-center"><X size={14} /></span>
      </div>
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="flex w-60 shrink-0 flex-col gap-1 overflow-hidden border-r border-app-border p-4">
      <div className="mb-3 flex shrink-0 flex-col items-center gap-1.5">
        <span className="grid h-16 w-16 place-items-center rounded-md border border-app-border bg-white text-app-fg">
          <Store size={26} strokeWidth={1.5} />
        </span>
        <p className="m-0 text-center text-[16px] font-semibold leading-tight">Demo Mobile Shop</p>
      </div>

      <div className="mb-2 flex shrink-0 items-center gap-3 rounded-xl border border-app-border bg-white p-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-app-fg text-[14px] font-semibold text-white">N</span>
        <span className="min-w-0">
          <span className="block truncate text-[14px] font-medium">Nimal</span>
          <span className="block text-[12px] text-app-muted">admin</span>
        </span>
      </div>

      <nav className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-hidden" aria-hidden="true">
        {NAV.map(({ icon: Icon, label }, i) => (
          <span
            key={label}
            className={`flex shrink-0 items-center gap-2 rounded-md px-2 py-1.5 text-[14px] font-medium ${
              i === 0 ? "bg-app-fg text-white" : "text-app-fg"
            }`}
          >
            <Icon size={16} className="shrink-0" />
            {label}
          </span>
        ))}
      </nav>

      <span className="mb-2 mt-2 flex shrink-0 items-center gap-2 rounded-full border border-app-ok/30 bg-app-ok-bg px-3 py-1.5 text-[12px] font-medium text-app-ok">
        <CheckCircle2 size={14} className="shrink-0" /> Synced
      </span>
      <span className="flex h-9 shrink-0 items-center gap-2 rounded-md border border-app-border bg-white px-3 text-[14px] font-medium">
        <LogOut size={16} /> Log out
      </span>
    </aside>
  );
}

function ProductArea({ sale, compact }: { sale: DemoSale; compact: boolean }) {
  const [q, setQ] = useState("");
  const list = sale.products.filter(
    (p) => !q || p.name.toLowerCase().includes(q.toLowerCase()) || p.brand.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div className="min-w-0 flex-1 space-y-4 overflow-y-auto p-6">
      <div className="flex items-center gap-3">
        <div>
          <p className="m-0 font-app text-[24px] font-bold leading-8 tracking-[-0.02em]">Current Sale</p>
          <p className="m-0 mt-0.5 text-[12px] text-app-muted">Search for a product or scan a barcode to begin</p>
        </div>
        <span aria-hidden="true" className="ml-auto inline-flex h-9 items-center gap-2 rounded-md border border-app-border bg-white px-3 text-[14px] font-medium">
          <Undo2 size={16} /> Return / exchange
        </span>
      </div>

      <label className="relative block" {...inert(compact)}>
        <span className="sr-only">Search products</span>
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-app-muted" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search product, or scan a barcode / IMEI…"
          className="h-12 w-full rounded-lg border border-app-border bg-white pl-10 pr-3 font-app text-[14px] text-app-fg outline-none placeholder:text-app-muted focus:border-app-fg focus:ring-[3px] focus:ring-app-fg/20"
        />
      </label>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2">
        {list.map((p) => {
          const stock = sale.stock[p.id];
          const out = stock <= 0;
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              disabled={out || sale.paid}
              onClick={() => sale.change(p.id, 1)}
              className="group min-w-0 cursor-pointer rounded-lg border border-app-border bg-app-low p-2 text-left font-app text-app-fg transition-colors hover:border-app-muted hover:bg-white active:bg-app-cont disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-app-border disabled:hover:bg-app-low"
            >
              <span className="mb-1.5 grid aspect-square w-full place-items-center rounded-md border border-app-border bg-white text-app-muted">
                <Icon size={30} strokeWidth={1.4} />
              </span>
              <span className="line-clamp-2 block break-words text-[12px] font-medium leading-tight">{p.name}</span>
              <span className="mt-0.5 block truncate text-[11px] text-app-muted">{p.brand}</span>
              <span className="mt-1 block truncate text-[14px] font-semibold leading-none tabular-nums">{formatLkr(sale.unitPrice(p))}</span>
              <span className="mt-1.5 block">
                {out ? (
                  <Chip tone="bad">Out of stock</Chip>
                ) : stock <= LOW_STOCK ? (
                  <Chip tone="warn">Low · {stock}</Chip>
                ) : (
                  <Chip tone="neutral">{stock} in stock</Chip>
                )}
              </span>
            </button>
          );
        })}
        {list.length === 0 && <p className="col-span-full m-0 py-10 text-center text-[14px] text-app-muted">No products found for “{q}”</p>}
      </div>
    </div>
  );
}

function Chip({ tone, children }: { tone: "warn" | "bad" | "neutral"; children: React.ReactNode }) {
  const cls = {
    warn: "border-app-warn/40 bg-app-warn-bg text-app-warn",
    bad: "border-app-bad/40 bg-app-bad-bg/30 text-[#93000a]",
    neutral: "border-[#454743]/25 bg-[#e5e2e1]/50 text-[#454743]",
  }[tone];
  return <span className={`inline-flex max-w-full truncate rounded-full border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.05em] ${cls}`}>{children}</span>;
}

function Cart({ sale, compact }: { sale: DemoSale; compact: boolean }) {
  const btn = "grid h-7 w-7 cursor-pointer place-items-center text-[#454743] transition-colors hover:bg-[#ddd9d8] disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="flex w-80 shrink-0 flex-col border-l border-app-border bg-app-low">
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <div className="flex items-center gap-2 pb-1 text-app-muted">
          <ShoppingCart size={14} />
          <span className={caps}>Cart</span>
          {sale.lines.length > 0 && (
            <span className={`ml-auto ${caps}`}>
              {sale.lines.length} {sale.lines.length === 1 ? "item" : "items"}
            </span>
          )}
        </div>

        {sale.lines.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-12">
            <ShoppingCart size={32} className="text-app-border" />
            <p className="m-0 text-[14px] text-app-muted">Cart is empty</p>
            <p className="m-0 text-[12px] text-app-muted">Search for a product to add it</p>
          </div>
        )}

        {sale.lines.map((l) => (
          <div key={l.product.id} className="space-y-2.5 rounded-lg border border-app-border bg-app-cont p-3">
            <div className="flex items-start justify-between gap-2">
              <p className="m-0 line-clamp-2 text-[14px] font-medium leading-tight">{l.product.name}</p>
              <button
                type="button"
                aria-label={`Remove ${l.product.name}`}
                onClick={() => sale.change(l.product.id, -l.qty)}
                disabled={sale.paid}
                className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-md text-app-muted transition-colors hover:bg-app-bad-bg/40 hover:text-app-bad disabled:pointer-events-none"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center overflow-hidden rounded-lg border border-app-border bg-[#e5e2e1]" {...inert(compact)}>
                <button type="button" aria-label="Decrease quantity" disabled={sale.paid || l.qty <= 1} onClick={() => sale.change(l.product.id, -1)} className={btn}>
                  <Minus size={12} />
                </button>
                <span className="w-8 text-center text-[14px] font-semibold tabular-nums">{l.qty}</span>
                <button type="button" aria-label="Increase quantity" disabled={sale.paid || l.qty >= sale.stock[l.product.id]} onClick={() => sale.change(l.product.id, 1)} className={btn}>
                  <Plus size={12} />
                </button>
              </div>
              <span className="text-[16px] font-semibold tabular-nums">{formatLkr(l.amount)}</span>
            </div>
            <p className="m-0 text-[11px] text-app-muted">
              {formatLkr(l.unit)} each{l.wholesale ? " · wholesale" : ""}
            </p>
          </div>
        ))}
      </div>

      <div className="space-y-3 border-t border-app-border p-4">
        <div className="flex items-center gap-2">
          <UserRound size={16} className="shrink-0 text-app-muted" />
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate text-[14px] font-medium">{sale.customer?.name ?? "Walk-in"}</p>
            {sale.customer?.wholesale && <p className={`m-0 text-app-ok ${caps}`}>Wholesale prices</p>}
          </div>
          <button
            type="button"
            onClick={sale.toggleCustomer}
            disabled={sale.paid}
            className="h-8 cursor-pointer rounded-md border border-app-border bg-white px-3 text-[13px] font-medium transition-colors hover:bg-app-cont disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sale.customer ? "Change" : "Customer"}
          </button>
        </div>

        <div className="flex items-baseline justify-between">
          <span className={`text-app-muted ${caps}`}>Total</span>
          <span className="text-[24px] font-bold leading-8 tracking-[-0.02em] tabular-nums">{formatLkr(sale.total)}</span>
        </div>

        {sale.paid ? (
          <>
            <div className="flex items-center gap-2 rounded-lg border border-app-ok/30 bg-app-ok-bg px-3 py-2.5 text-[14px] font-semibold text-app-ok">
              <CheckCircle2 size={16} /> Paid · receipt printed
            </div>
            <button type="button" onClick={sale.reset} className="min-h-11 w-full cursor-pointer rounded-lg border border-app-border bg-white px-4 text-[14px] font-semibold text-app-fg hover:bg-app-cont">
              New sale
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={sale.lines.length === 0}
            onClick={sale.charge}
            className="min-h-11 w-full cursor-pointer rounded-lg bg-app-fg px-4 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
          >
            Checkout
            {sale.lines.length > 0 && (
              <span className="ml-2 text-white/60">
                · {sale.lines.length} {sale.lines.length === 1 ? "item" : "items"}
              </span>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
