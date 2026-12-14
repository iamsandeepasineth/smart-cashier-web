import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { BatteryCharging, Cable, Headphones, HardDrive, Shield, Box, Smartphone, Zap } from "lucide-react";

export interface DemoProduct {
  id: string;
  name: string;
  brand: string;
  price: number; // LKR, retail
  wholesale: number | null; // LKR, paid by wholesale customers
  stock: number;
  icon: LucideIcon;
}

/** Same rule as the app: a product is "low" at 5 or fewer. */
export const LOW_STOCK = 5;

export const DEMO_PRODUCTS: DemoProduct[] = [
  { id: "p1", name: "USB-C cable 1m", brand: "Anker", price: 1250, wholesale: 980, stock: 34, icon: Cable },
  { id: "p2", name: "Tempered glass", brand: "Generic", price: 950, wholesale: 600, stock: 5, icon: Shield },
  { id: "p3", name: "20W fast charger", brand: "Samsung", price: 3900, wholesale: 3300, stock: 18, icon: Zap },
  { id: "p4", name: "Wireless earbuds", brand: "JBL", price: 7500, wholesale: 6400, stock: 3, icon: Headphones },
  { id: "p5", name: "Redmi Note 13", brand: "Xiaomi", price: 64900, wholesale: 61500, stock: 0, icon: Smartphone },
  { id: "p6", name: "Silicone case", brand: "Spigen", price: 1800, wholesale: 1350, stock: 22, icon: Box },
  { id: "p7", name: "Power bank 10k", brand: "Xiaomi", price: 6200, wholesale: 5400, stock: 9, icon: BatteryCharging },
  { id: "p8", name: "Memory card 64GB", brand: "SanDisk", price: 3400, wholesale: null, stock: 15, icon: HardDrive },
];

export const DEMO_WHOLESALE_CUSTOMER = { name: "Kamal Mobile (wholesale)", wholesale: true };
export type DemoCustomer = typeof DEMO_WHOLESALE_CUSTOMER | null;

export function formatLkr(n: number) {
  return "LKR " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function useDemoSale() {
  const [cart, setCart] = useState<Record<string, number>>({ p2: 1, p1: 2 });
  const [order, setOrder] = useState<string[]>(["p2", "p1"]);
  const [paid, setPaid] = useState(false);
  const [saleNo, setSaleNo] = useState(1042);
  const [today, setToday] = useState(48650);
  const [todaySales, setTodaySales] = useState(23);
  const [customer, setCustomer] = useState<DemoCustomer>(null);
  const [stock, setStock] = useState<Record<string, number>>(() =>
    Object.fromEntries(DEMO_PRODUCTS.map((p) => [p.id, p.stock])),
  );

  const byId = Object.fromEntries(DEMO_PRODUCTS.map((p) => [p.id, p]));

  /** What this customer pays for one unit: the wholesale price where the product has one. */
  const unitPrice = (p: DemoProduct) => (customer?.wholesale && p.wholesale !== null ? p.wholesale : p.price);

  const change = (id: string, d: number) => {
    if (paid) return;
    const current = cart[id] ?? 0;
    const next = current + d;
    if (d > 0 && next > stock[id]) return; // can't sell more than in stock
    const c = { ...cart };
    let o = order;
    if (next <= 0) {
      delete c[id];
      o = order.filter((x) => x !== id);
    } else {
      if (!c[id]) o = [...order, id];
      c[id] = next;
    }
    setCart(c);
    setOrder(o);
  };

  const lines = order.map((id) => {
    const product = byId[id];
    const unit = unitPrice(product);
    return { product, qty: cart[id], unit, wholesale: unit !== product.price, amount: unit * cart[id] };
  });
  const total = lines.reduce((s, l) => s + l.amount, 0);
  const itemCount = lines.reduce((s, l) => s + l.qty, 0);

  const charge = () => {
    if (!lines.length || paid) return;
    setPaid(true);
    setToday((t) => t + total);
    setTodaySales((n) => n + 1);
    setStock((st) => {
      const next = { ...st };
      lines.forEach((l) => (next[l.product.id] -= l.qty));
      return next;
    });
  };

  const reset = () => {
    setCart({});
    setOrder([]);
    setPaid(false);
    setCustomer(null);
    setSaleNo((n) => n + 1);
  };

  const toggleCustomer = () => {
    if (!paid) setCustomer((c) => (c ? null : DEMO_WHOLESALE_CUSTOMER));
  };

  const lowStock = DEMO_PRODUCTS.filter((p) => stock[p.id] <= LOW_STOCK).map((p) => ({ name: p.name, stock: stock[p.id] }));

  return {
    products: DEMO_PRODUCTS, stock, cart, lines, total, itemCount, paid, saleNo, today, todaySales, lowStock,
    customer, unitPrice, toggleCustomer, change, charge, reset,
  };
}

export type DemoSale = ReturnType<typeof useDemoSale>;
