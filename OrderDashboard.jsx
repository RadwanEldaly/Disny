import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import {
  Search, Moon, Sun, Bell, Phone, MessageCircle, Copy, Check,
  X, Package, TrendingUp, ShoppingBag, DollarSign, AlertTriangle,
  Eye, ChevronLeft, ChevronRight, MapPin, CheckCircle, Activity,
  Printer, Download, Star, Settings, BarChart2, List, Users,
  ArrowUp, ArrowDown, XCircle, Clock, Zap, Shield, Tag, Truck
} from "lucide-react";

// ─── SEED DATA ────────────────────────────────────────────────────────────────
const PRODUCTS_DB = [
  { id:"P001", name:"قميص كتان أوف وايت",  price:299, sku:"SHT-LIN-001", stock:15, emoji:"👔" },
  { id:"P002", name:"بنطلون جينز سليم فيت", price:449, sku:"PNT-JNS-002", stock:8,  emoji:"👖" },
  { id:"P003", name:"فستان صيفي فلوري",     price:399, sku:"DRS-SUM-003", stock:3,  emoji:"👗" },
  { id:"P004", name:"تيشيرت أوفرسايز",      price:199, sku:"TSH-OVR-004", stock:22, emoji:"👕" },
  { id:"P005", name:"بلوفر كاشمير بيج",     price:699, sku:"SWT-CSH-005", stock:5,  emoji:"🧥" },
  { id:"P006", name:"شورت رياضي نيفي",      price:149, sku:"SRT-SPT-006", stock:30, emoji:"🩳" },
  { id:"P007", name:"جيبة ميدي بيزلي",      price:349, sku:"SKT-MDI-007", stock:2,  emoji:"👗" },
  { id:"P008", name:"جاكيت دنيم",           price:549, sku:"JKT-DNM-008", stock:11, emoji:"🧥" },
];

const GOVS = ["القاهرة","الجيزة","الإسكندرية","الشرقية","الدقهلية","البحيرة","المنيا","أسيوط","سوهاج","قنا","الغربية","الفيوم"];
const SIZES = ["XS","S","M","L","XL","XXL"];
const CLR_LIST = ["أبيض","أسود","نيفي","بيج","رمادي","زيتوني","بورودو","أوف وايت"];
const ALL_STATUSES  = ["Pending","Confirmed","Processing","Shipped","Delivered","Cancelled"];
const ALL_PAY_STAT  = ["Paid","Unpaid","Partial"];
const ALL_METHODS   = ["Cash on Delivery","Visa","Wallet","Instapay"];
const CUSTOMERS = [
  { name:"أحمد محمد علي",    phone:"01012345678", cancelled:0 },
  { name:"سارة عبدالله حسن", phone:"01198765432", cancelled:0 },
  { name:"محمود إبراهيم",    phone:"01234567890", cancelled:4 },
  { name:"نور الدين أحمد",   phone:"01555666777", cancelled:0 },
  { name:"فاطمة محمد",       phone:"01023456789", cancelled:0 },
  { name:"عمر خالد المصري",  phone:"01187654321", cancelled:0 },
  { name:"منة الله يوسف",    phone:"01345678901", cancelled:3 },
  { name:"كريم طارق",        phone:"01567890123", cancelled:0 },
  { name:"ريم السيد",        phone:"01678901234", cancelled:0 },
  { name:"مصطفى العزيز",     phone:"01789012345", cancelled:0 },
  { name:"دينا حسام",        phone:"01890123456", cancelled:0 },
  { name:"يوسف محمد",        phone:"01901234567", cancelled:5 },
];
const ADDRESSES = [
  "15 شارع التحرير، المهندسين",
  "42 شارع الهرم",
  "شارع الكورنيش، سموحة",
  "8 شارع النيل، المعادي",
  "23 شارع جامعة الدول",
  "فيلا 7، الحي السابع، 6 أكتوبر",
  "شقة 12، برج النور، مدينة نصر",
  "4 شارع السودان، الدقي",
];
const NOTES = [null,null,"أرجو التغليف بعناية",null,"اتصل قبل التوصيل",null,"التوصيل بعد 6 مساءً",null,"لا تدق الجرس",null,"المبنى الثاني على اليمين",null];

function generateOrders() {
  const orders = [];
  for (let i = 0; i < 28; i++) {
    const cust = CUSTOMERS[i % CUSTOMERS.length];
    const date = new Date(Date.now() - Math.random() * 30 * 24 * 3600 * 1000);
    const numItems = Math.floor(Math.random() * 3) + 1;
    const items = [];
    const used = new Set();
    for (let j = 0; j < numItems; j++) {
      let pi;
      do { pi = Math.floor(Math.random() * PRODUCTS_DB.length); } while (used.has(pi));
      used.add(pi);
      const p = PRODUCTS_DB[pi];
      items.push({ ...p, size: SIZES[Math.floor(Math.random()*SIZES.length)], color: CLR_LIST[Math.floor(Math.random()*CLR_LIST.length)], qty: Math.floor(Math.random()*2)+1 });
    }
    const subtotal = items.reduce((s,it) => s + it.price * it.qty, 0);
    const shipping = Math.random() > 0.3 ? 60 : 0;
    const discount = Math.random() > 0.7 ? Math.round(subtotal * 0.1) : 0;
    const rawTotal = subtotal + shipping - discount;
    const method = ALL_METHODS[Math.floor(Math.random()*ALL_METHODS.length)];
    const isOnline = method !== "Cash on Delivery";
    const total = isOnline ? Math.round(rawTotal) : rawTotal;
    const status = ALL_STATUSES[Math.floor(Math.random()*ALL_STATUSES.length)];
    const payStatus = ALL_PAY_STAT[Math.floor(Math.random()*ALL_PAY_STAT.length)];
    orders.push({
      id: `ORD-${String(1000+i).padStart(4,"0")}`,
      customer: { name:cust.name, phone:cust.phone, cancelled:cust.cancelled, address:ADDRESSES[i%ADDRESSES.length], gov:GOVS[i%GOVS.length] },
      date: date.toISOString(),
      status, payStatus, method, items, subtotal, shipping, discount, total,
      notes: NOTES[i%NOTES.length],
      isOnline,
      timeline: [
        { action:"تم استلام الطلب", time:date.toISOString(), by:"System" },
        ...(Math.random()>0.5?[{ action:"تم تأكيد الطلب", time:new Date(date.getTime()+30*60000).toISOString(), by:"موظف المبيعات" }]:[]),
      ]
    });
  }
  return orders.sort((a,b) => new Date(b.date)-new Date(a.date));
}

const INITIAL_ORDERS = generateOrders();

// ─── CHART DATA ───────────────────────────────────────────────────────────────
const WEEKLY = [
  { day:"السبت", orders:12, revenue:4200 },
  { day:"الأحد",  orders:18, revenue:6800 },
  { day:"الاثنين",orders:15, revenue:5100 },
  { day:"الثلاثاء",orders:22,revenue:8900 },
  { day:"الأربعاء",orders:19,revenue:7300 },
  { day:"الخميس", orders:28, revenue:11200},
  { day:"الجمعة", orders:35, revenue:14500},
];
const STATUS_PIE = [
  { name:"تسليم", value:45, color:"#10b981" },
  { name:"شحن",   value:20, color:"#06b6d4" },
  { name:"تجهيز", value:15, color:"#a855f7" },
  { name:"معلق",  value:12, color:"#f59e0b" },
  { name:"ملغي",  value:8,  color:"#ef4444" },
];

// ─── CONFIG MAPS ──────────────────────────────────────────────────────────────
const SC = {
  Pending:    { ar:"معلق",          dot:"#f59e0b", bg:"rgba(245,158,11,.15)",  tx:"#fbbf24", bd:"rgba(245,158,11,.3)"  },
  Confirmed:  { ar:"مؤكد",          dot:"#3b82f6", bg:"rgba(59,130,246,.15)",  tx:"#60a5fa", bd:"rgba(59,130,246,.3)"  },
  Processing: { ar:"جاري التجهيز",  dot:"#a855f7", bg:"rgba(168,85,247,.15)",  tx:"#c084fc", bd:"rgba(168,85,247,.3)"  },
  Shipped:    { ar:"تم الشحن",       dot:"#06b6d4", bg:"rgba(6,182,212,.15)",   tx:"#22d3ee", bd:"rgba(6,182,212,.3)"   },
  Delivered:  { ar:"تم التسليم",     dot:"#10b981", bg:"rgba(16,185,129,.15)",  tx:"#34d399", bd:"rgba(16,185,129,.3)"  },
  Cancelled:  { ar:"ملغي",           dot:"#ef4444", bg:"rgba(239,68,68,.15)",   tx:"#f87171", bd:"rgba(239,68,68,.3)"   },
};
const PC = {
  Paid:    { ar:"مدفوع",       bg:"rgba(16,185,129,.15)",  tx:"#34d399" },
  Unpaid:  { ar:"غير مدفوع",  bg:"rgba(239,68,68,.15)",   tx:"#f87171" },
  Partial: { ar:"جزئي",        bg:"rgba(245,158,11,.15)",  tx:"#fbbf24" },
};
const MC = {
  "Cash on Delivery":{ ar:"كاش", icon:"💵" },
  "Visa":            { ar:"فيزا", icon:"💳" },
  "Wallet":          { ar:"محفظة", icon:"📱" },
  "Instapay":        { ar:"انستاباي", icon:"⚡" },
};

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const fDate = iso => new Date(iso).toLocaleDateString("ar-EG",{day:"numeric",month:"short",year:"numeric"});
const fTime = iso => new Date(iso).toLocaleTimeString("ar-EG",{hour:"2-digit",minute:"2-digit"});

// ─── STATUS BADGE ─────────────────────────────────────────────────────────────
function Badge({ status }) {
  const c = SC[status]||{};
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"3px 10px", borderRadius:8, fontSize:11, fontWeight:600, background:c.bg, color:c.tx, border:`1px solid ${c.bd}` }}>
      <span style={{ width:6, height:6, borderRadius:"50%", background:c.dot, flexShrink:0 }} />
      {c.ar}
    </span>
  );
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
let _tid = 0;
function ToastStack({ toasts, remove }) {
  return (
    <div style={{ position:"fixed", bottom:24, right:24, zIndex:999, display:"flex", flexDirection:"column", gap:8, direction:"rtl" }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          display:"flex", alignItems:"center", gap:10, padding:"11px 16px",
          borderRadius:12, fontSize:13, fontWeight:500, minWidth:240, maxWidth:320,
          boxShadow:"0 8px 32px rgba(0,0,0,.4)",
          background: t.type==="success"?"#052e16":t.type==="error"?"#1c0a0a":t.type==="warning"?"#1c1300":"#0f172a",
          border:`1px solid ${t.type==="success"?"rgba(52,211,153,.3)":t.type==="error"?"rgba(248,113,113,.3)":t.type==="warning"?"rgba(251,191,36,.3)":"rgba(100,116,139,.3)"}`,
          color: t.type==="success"?"#6ee7b7":t.type==="error"?"#fca5a5":t.type==="warning"?"#fde68a":"#cbd5e1",
          animation:"slideUp .25s ease"
        }}>
          <span style={{fontSize:15}}>{t.type==="success"?"✅":t.type==="error"?"❌":t.type==="warning"?"⚠️":"ℹ️"}</span>
          <span style={{flex:1}}>{t.msg}</span>
          <button onClick={()=>remove(t.id)} style={{background:"none",border:"none",cursor:"pointer",color:"inherit",opacity:.6,fontSize:14,lineHeight:1}}>✕</button>
        </div>
      ))}
    </div>
  );
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, sub, accent, trend }) {
  return (
    <div style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:16, padding:"18px 20px", position:"relative", overflow:"hidden" }}>
      <div style={{ position:"absolute", top:-20, left:-20, width:80, height:80, borderRadius:"50%", background:accent, opacity:.12, filter:"blur(20px)" }} />
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between" }}>
        <div>
          <p style={{ fontSize:11, color:"var(--muted)", marginBottom:6, letterSpacing:.5 }}>{label}</p>
          <p style={{ fontSize:22, fontWeight:700, color:"var(--txt)", fontFamily:"Georgia,serif", lineHeight:1 }}>{value}</p>
          {sub && <p style={{ fontSize:11, color:"var(--muted)", marginTop:5 }}>{sub}</p>}
        </div>
        <div style={{ padding:10, borderRadius:12, background:accent, display:"flex" }}>{icon}</div>
      </div>
      {trend!==undefined && (
        <div style={{ display:"flex", alignItems:"center", gap:4, marginTop:10, fontSize:11, color:trend>=0?"#34d399":"#f87171" }}>
          {trend>=0?<ArrowUp size={11}/>:<ArrowDown size={11}/>}
          <span>{Math.abs(trend)}% من الأسبوع الماضي</span>
        </div>
      )}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [dark, setDark]             = useState(true);
  const [view, setView]             = useState("dashboard");
  const [orders, setOrders]         = useState(INITIAL_ORDERS);
  const [sel, setSel]               = useState(null);
  const [toasts, setToasts]         = useState([]);
  const [role, setRole]             = useState("admin");
  const [search, setSearch]         = useState("");
  const [fStat, setFStat]           = useState("all");
  const [fPay, setFPay]             = useState("all");
  const [fGov, setFGov]             = useState("all");
  const [sort, setSort]             = useState("date");
  const [page, setPage]             = useState(1);
  const [sideOpen, setSideOpen]     = useState(true);
  const PER = 8;

  const light = {
    "--bg":"#f1f5f9","--card":"#ffffff","--card2":"#f8fafc","--brd":"#e2e8f0",
    "--txt":"#0f172a","--muted":"#94a3b8","--acc":"#d97706","--accDim":"rgba(217,119,6,.12)",
    "--sidebar":"#0f172a","--hdr":"#ffffff",
  };
  const dark_ = {
    "--bg":"#080d1a","--card":"#0f1729","--card2":"#14213a","--brd":"#1e2d4a",
    "--txt":"#e2e8f0","--muted":"#4e6580","--acc":"#f59e0b","--accDim":"rgba(245,158,11,.12)",
    "--sidebar":"#090e1c","--hdr":"#0a1020",
  };
  const theme = dark ? dark_ : light;

  const toast = useCallback((msg, type="info") => {
    const id = ++_tid;
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t=>t.id!==id)), 4000);
  }, []);
  const rmToast = useCallback(id => setToasts(p=>p.filter(t=>t.id!==id)), []);

  const filtered = useMemo(() => {
    let r = [...orders];
    if (search) {
      const q = search.toLowerCase();
      r = r.filter(o => o.customer.name.toLowerCase().includes(q) || o.customer.phone.includes(q) || o.id.toLowerCase().includes(q));
    }
    if (fStat!=="all") r = r.filter(o=>o.status===fStat);
    if (fPay!=="all")  r = r.filter(o=>o.payStatus===fPay);
    if (fGov!=="all")  r = r.filter(o=>o.customer.gov===fGov);
    if (sort==="date")       r.sort((a,b)=>new Date(b.date)-new Date(a.date));
    else if (sort==="price") r.sort((a,b)=>b.total-a.total);
    else if (sort==="items") r.sort((a,b)=>b.items.length-a.items.length);
    return r;
  }, [orders, search, fStat, fPay, fGov, sort]);

  const pages = Math.ceil(filtered.length / PER);
  const paged = filtered.slice((page-1)*PER, page*PER);

  const stats = useMemo(() => {
    const total = orders.reduce((s,o)=>s+o.total,0);
    const paid  = orders.filter(o=>o.payStatus==="Paid").length;
    const unpaid= orders.filter(o=>o.payStatus==="Unpaid").length;
    const avg   = Math.round(total/orders.length);
    const pCounts = {};
    orders.forEach(o=>o.items.forEach(it=>{pCounts[it.name]=(pCounts[it.name]||0)+it.qty;}));
    const top = Object.entries(pCounts).sort((a,b)=>b[1]-a[1])[0];
    return { total, paid, unpaid, avg, top };
  }, [orders]);

  const updateStatus = useCallback((id, s) => {
    setOrders(prev=>prev.map(o=>{
      if (o.id!==id) return o;
      return { ...o, status:s, timeline:[...o.timeline, { action:`تم تغيير الحالة إلى ${SC[s]?.ar}`, time:new Date().toISOString(), by:role==="admin"?"المدير":"موظف" }] };
    }));
    setSel(prev => prev?.id===id ? { ...prev, status:s } : prev);
    toast(`تم تحديث الحالة: ${SC[s]?.ar}`, "success");
  }, [role, toast]);

  const exportCSV = useCallback(() => {
    const hdr = "رقم الطلب,العميل,الهاتف,المحافظة,الحالة,الدفع,الإجمالي,التاريخ\n";
    const rows = filtered.map(o=>`${o.id},"${o.customer.name}",${o.customer.phone},${o.customer.gov},${o.status},${o.payStatus},${o.total},${fDate(o.date)}`).join("\n");
    const blob = new Blob(["\uFEFF"+hdr+rows], {type:"text/csv;charset=utf-8"});
    const a = document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="orders.csv"; a.click();
    toast("تم تصدير الطلبات بنجاح","success");
  }, [filtered, toast]);

  const accColor = "rgba(245,158,11,.18)";

  return (
    <div style={{ ...theme, direction:"rtl", fontFamily:"'Segoe UI',Tahoma,Arial,sans-serif", color:"var(--txt)", background:"var(--bg)", minHeight:"100vh", display:"flex", fontSize:14 }}>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:4px;height:4px;}
        ::-webkit-scrollbar-thumb{background:rgba(100,116,139,.3);border-radius:4px;}
        @keyframes slideUp{from{transform:translateY(12px);opacity:0}to{transform:translateY(0);opacity:1}}
        @keyframes slideIn{from{transform:translateX(30px);opacity:0}to{transform:translateX(0);opacity:1}}
        @keyframes fadeUp{from{transform:translateY(8px);opacity:0}to{transform:translateY(0);opacity:1}}
        .ord-row{transition:background .12s;cursor:pointer;}
        .ord-row:hover{background:var(--card2)!important;}
        .nav-btn{display:flex;align-items:center;gap:10px;padding:9px 14px;border-radius:10px;border:none;cursor:pointer;font-size:13px;font-family:inherit;width:100%;transition:all .15s;}
        .nav-btn:hover{background:var(--accDim);color:var(--acc);}
        .ghost{background:transparent;color:var(--txt);border:1px solid var(--brd);border-radius:10px;padding:7px 14px;cursor:pointer;font-size:13px;font-family:inherit;transition:all .15s;}
        .ghost:hover{border-color:var(--acc);color:var(--acc);}
        .primary{background:var(--acc);color:#080d1a;border:none;border-radius:10px;padding:8px 16px;cursor:pointer;font-size:13px;font-weight:700;font-family:inherit;transition:opacity .15s;}
        .primary:hover{opacity:.85;}
        select,input[type=text]{background:var(--card);color:var(--txt);border:1px solid var(--brd);border-radius:10px;padding:8px 12px;font-size:13px;font-family:inherit;outline:none;direction:rtl;}
        select:focus,input[type=text]:focus{border-color:var(--acc);}
        .chip{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:20px;font-size:11px;font-weight:600;}
      `}</style>

      {/* ── SIDEBAR ─────────────────────────────────────────────────────────── */}
      {sideOpen && (
        <aside style={{ width:218, background:"var(--sidebar)", borderLeft:"1px solid rgba(30,45,74,.8)", display:"flex", flexDirection:"column", position:"sticky", top:0, height:"100vh", flexShrink:0 }}>
          <div style={{ padding:"22px 18px 16px", borderBottom:"1px solid rgba(30,45,74,.8)" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:38, height:38, background:"var(--acc)", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>👗</div>
              <div>
                <div style={{ fontWeight:700, fontSize:15, color:"#f1f5f9", fontFamily:"Georgia,serif" }}>مود ستور</div>
                <div style={{ fontSize:10, color:"rgba(148,163,184,.5)" }}>إدارة الطلبات</div>
              </div>
            </div>
          </div>

          <div style={{ padding:"12px 14px", borderBottom:"1px solid rgba(30,45,74,.8)" }}>
            <div style={{ display:"flex", gap:4 }}>
              {["admin","employee"].map(r=>(
                <button key={r} onClick={()=>setRole(r)} style={{ flex:1, padding:"5px 0", borderRadius:8, border:"none", cursor:"pointer", fontSize:11, fontWeight:600, fontFamily:"inherit", background:role===r?"var(--acc)":"rgba(255,255,255,.06)", color:role===r?"#000":"rgba(148,163,184,.7)", transition:"all .15s" }}>
                  {r==="admin"?"أدمن":"موظف"}
                </button>
              ))}
            </div>
          </div>

          <nav style={{ flex:1, padding:"14px 10px", display:"flex", flexDirection:"column", gap:2, overflowY:"auto" }}>
            {[
              { id:"dashboard", label:"الإحصائيات",  icon:<BarChart2 size={15}/> },
              { id:"orders",    label:"الطلبات",      icon:<ShoppingBag size={15}/>, badge:orders.filter(o=>o.status==="Pending").length },
              { id:"products",  label:"المنتجات",     icon:<Package size={15}/> },
              { id:"customers", label:"العملاء",      icon:<Users size={15}/> },
            ].map(item=>(
              <button key={item.id} className="nav-btn" onClick={()=>setView(item.id)}
                style={{ background:view===item.id?"var(--accDim)":"transparent", color:view===item.id?"var(--acc)":"rgba(148,163,184,.8)", fontWeight:view===item.id?600:400, textAlign:"right" }}>
                {item.icon}
                <span style={{flex:1}}>{item.label}</span>
                {item.badge ? <span style={{ background:"#ef4444", color:"#fff", borderRadius:20, padding:"1px 7px", fontSize:10, fontWeight:700 }}>{item.badge}</span> : null}
              </button>
            ))}
          </nav>

          <div style={{ padding:"12px 10px", borderTop:"1px solid rgba(30,45,74,.8)", display:"flex", flexDirection:"column", gap:2 }}>
            <button className="nav-btn" onClick={()=>setDark(!dark)} style={{ color:"rgba(148,163,184,.7)", textAlign:"right" }}>
              {dark?<Sun size={15}/>:<Moon size={15}/>}
              <span>{dark?"الوضع الفاتح":"الوضع الداكن"}</span>
            </button>
            <button className="nav-btn" style={{ color:"rgba(148,163,184,.7)", textAlign:"right" }}>
              <Settings size={15}/><span>الإعدادات</span>
            </button>
          </div>
        </aside>
      )}

      {/* ── MAIN ────────────────────────────────────────────────────────────── */}
      <main style={{ flex:1, overflow:"auto", display:"flex", flexDirection:"column" }}>
        {/* Header */}
        <header style={{ background:"var(--hdr)", borderBottom:"1px solid var(--brd)", padding:"12px 24px", display:"flex", alignItems:"center", gap:12, position:"sticky", top:0, zIndex:30 }}>
          <button onClick={()=>setSideOpen(!sideOpen)} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--muted)", padding:4 }}>
            <List size={19}/>
          </button>
          <h1 style={{ fontSize:15, fontWeight:700, flex:1 }}>
            {view==="dashboard"?"لوحة التحكم":view==="orders"?"إدارة الطلبات":view==="products"?"المنتجات":"العملاء"}
          </h1>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <div style={{ position:"relative" }}>
              <button style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:10, padding:"7px 9px", cursor:"pointer", color:"var(--muted)", display:"flex" }}>
                <Bell size={15}/>
              </button>
              <span style={{ position:"absolute", top:5, left:5, width:7, height:7, background:"#ef4444", borderRadius:"50%" }}/>
            </div>
            <div style={{ width:34, height:34, background:"var(--acc)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700, color:"#000" }}>
              {role==="admin"?"أ":"م"}
            </div>
          </div>
        </header>

        {/* Content */}
        <div style={{ flex:1, padding:24, animation:"fadeUp .3s ease" }}>
          {view==="dashboard" && <DashView stats={stats} orders={orders}/>}
          {view==="orders" && (
            <OrdersView
              orders={paged} allOrders={filtered}
              search={search} setSearch={v=>{setSearch(v);setPage(1);}}
              fStat={fStat} setFStat={v=>{setFStat(v);setPage(1);}}
              fPay={fPay}   setFPay={v=>{setFPay(v);setPage(1);}}
              fGov={fGov}   setFGov={v=>{setFGov(v);setPage(1);}}
              sort={sort} setSort={setSort}
              page={page} pages={pages} setPage={setPage}
              onSel={setSel} role={role} exportCSV={exportCSV} toast={toast}
            />
          )}
          {(view==="products"||view==="customers") && (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:300, opacity:.35 }}>
              <Package size={44} style={{marginBottom:14}}/>
              <p style={{fontSize:14}}>هذا القسم قيد التطوير</p>
            </div>
          )}
        </div>
      </main>

      {/* ── DETAIL PANEL ────────────────────────────────────────────────────── */}
      {sel && <DetailPanel order={sel} onClose={()=>setSel(null)} updateStatus={updateStatus} role={role} toast={toast}/>}

      <ToastStack toasts={toasts} remove={rmToast}/>
    </div>
  );
}

// ─── DASHBOARD VIEW ───────────────────────────────────────────────────────────
function DashView({ stats, orders }) {
  return (
    <div>
      {/* Stats grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))", gap:14, marginBottom:24 }}>
        <StatCard icon={<DollarSign size={17} color="#f59e0b"/>} label="إجمالي المبيعات" value={`${(stats.total/1000).toFixed(1)}K`} sub="جنيه مصري" accent="rgba(245,158,11,.18)" trend={12}/>
        <StatCard icon={<ShoppingBag size={17} color="#06b6d4"/>} label="عدد الطلبات" value={orders.length} sub={`${orders.filter(o=>o.status==="Pending").length} معلقة`} accent="rgba(6,182,212,.18)" trend={8}/>
        <StatCard icon={<CheckCircle size={17} color="#10b981"/>} label="الطلبات المدفوعة" value={stats.paid} sub="من الإجمالي" accent="rgba(16,185,129,.18)" trend={5}/>
        <StatCard icon={<XCircle size={17} color="#ef4444"/>} label="غير مدفوعة" value={stats.unpaid} sub="تحتاج متابعة" accent="rgba(239,68,68,.18)" trend={-3}/>
        <StatCard icon={<TrendingUp size={17} color="#a855f7"/>} label="متوسط الطلب" value={`${stats.avg.toLocaleString()}`} sub="جنيه" accent="rgba(168,85,247,.18)" trend={4}/>
        <StatCard icon={<Star size={17} color="#f59e0b"/>} label="الأكثر مبيعًا" value={stats.top?.[0]?.slice(0,14)+"..."||"-"} sub={`${stats.top?.[1]||0} قطعة`} accent="rgba(245,158,11,.18)"/>
      </div>

      {/* Charts row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 260px", gap:16, marginBottom:22 }}>
        <div style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:16, padding:20 }}>
          <p style={{ fontSize:13, fontWeight:600, opacity:.7, marginBottom:16 }}>إيرادات الأسبوع الماضي</p>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={WEEKLY}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--brd)" vertical={false}/>
              <XAxis dataKey="day" tick={{fontSize:10, fill:"var(--muted)"}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:9, fill:"var(--muted)"}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{background:"var(--card)",border:"1px solid var(--brd)",borderRadius:10,fontSize:12,color:"var(--txt)"}}/>
              <Bar dataKey="revenue" fill="var(--acc)" radius={[6,6,0,0]} name="الإيرادات"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:16, padding:20 }}>
          <p style={{ fontSize:13, fontWeight:600, opacity:.7, marginBottom:12 }}>توزيع الحالات</p>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={STATUS_PIE} cx="50%" cy="50%" innerRadius={40} outerRadius={62} dataKey="value" stroke="none">
                {STATUS_PIE.map((e,i)=><Cell key={i} fill={e.color}/>)}
              </Pie>
              <Tooltip contentStyle={{background:"var(--card)",border:"1px solid var(--brd)",borderRadius:10,fontSize:12,color:"var(--txt)"}}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
            {STATUS_PIE.map((s,i)=>(
              <div key={i} style={{ display:"flex", alignItems:"center", gap:6, fontSize:11 }}>
                <span style={{ width:8, height:8, borderRadius:2, background:s.color, flexShrink:0 }}/>
                <span style={{ flex:1, opacity:.65 }}>{s.name}</span>
                <span style={{ fontWeight:600 }}>{s.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent orders mini table */}
      <div style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:16, overflow:"hidden" }}>
        <div style={{ padding:"14px 20px", borderBottom:"1px solid var(--brd)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <p style={{ fontWeight:700, fontSize:14 }}>آخر الطلبات</p>
          <span style={{ fontSize:12, opacity:.5 }}>{orders.length} طلب إجمالي</span>
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ fontSize:11, borderBottom:"1px solid var(--brd)", background:"var(--card2)" }}>
              {["رقم الطلب","العميل","الحالة","الدفع","الإجمالي"].map((h,i)=>(
                <th key={i} style={{ padding:"9px 18px", textAlign:"right", fontWeight:500, opacity:.5 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.slice(0,6).map(o=>(
              <tr key={o.id} style={{ borderBottom:"1px solid var(--brd)", fontSize:13 }}>
                <td style={{ padding:"12px 18px", fontFamily:"monospace", color:"var(--acc)", fontSize:12, fontWeight:600 }}>{o.id}</td>
                <td style={{ padding:"12px 18px" }}>{o.customer.name}</td>
                <td style={{ padding:"12px 18px" }}><Badge status={o.status}/></td>
                <td style={{ padding:"12px 18px" }}>
                  <span className="chip" style={{ background:PC[o.payStatus]?.bg, color:PC[o.payStatus]?.tx }}>{PC[o.payStatus]?.ar}</span>
                </td>
                <td style={{ padding:"12px 18px", fontWeight:700, color:"var(--acc)", fontFamily:"monospace" }}>{o.total.toLocaleString()} ج</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── ORDERS VIEW ──────────────────────────────────────────────────────────────
function OrdersView({ orders, allOrders, search, setSearch, fStat, setFStat, fPay, setFPay, fGov, setFGov, sort, setSort, page, pages, setPage, onSel, role, exportCSV, toast }) {
  return (
    <div>
      {/* Toolbar */}
      <div style={{ display:"flex", gap:10, marginBottom:14, flexWrap:"wrap", alignItems:"center" }}>
        <div style={{ flex:"1 1 200px", position:"relative" }}>
          <Search size={13} style={{ position:"absolute", top:"50%", right:11, transform:"translateY(-50%)", opacity:.4 }}/>
          <input type="text" value={search} onChange={e=>setSearch(e.target.value)} placeholder="بحث بالاسم، الهاتف، أو رقم الطلب..." style={{ width:"100%", paddingRight:32 }}/>
        </div>
        <select value={fStat} onChange={e=>setFStat(e.target.value)}>
          <option value="all">كل الحالات</option>
          {ALL_STATUSES.map(s=><option key={s} value={s}>{SC[s]?.ar}</option>)}
        </select>
        <select value={fPay} onChange={e=>setFPay(e.target.value)}>
          <option value="all">كل الدفع</option>
          {ALL_PAY_STAT.map(s=><option key={s} value={s}>{PC[s]?.ar}</option>)}
        </select>
        <select value={fGov} onChange={e=>setFGov(e.target.value)}>
          <option value="all">كل المحافظات</option>
          {GOVS.map(g=><option key={g} value={g}>{g}</option>)}
        </select>
        <select value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="date">الأحدث</option>
          <option value="price">الأعلى سعرًا</option>
          <option value="items">الأكثر منتجات</option>
        </select>
        <button className="ghost" onClick={exportCSV} style={{ display:"flex", alignItems:"center", gap:6 }}>
          <Download size={13}/> CSV
        </button>
      </div>

      <div style={{ display:"flex", gap:16, marginBottom:14, fontSize:12, color:"var(--muted)" }}>
        <span>{allOrders.length} طلب</span>·
        <span>إجمالي: {allOrders.reduce((s,o)=>s+o.total,0).toLocaleString()} ج</span>·
        <span>صفحة {page} من {pages}</span>
      </div>

      {/* Table */}
      <div style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:16, overflow:"hidden", marginBottom:16 }}>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", minWidth:780 }}>
            <thead>
              <tr style={{ background:"var(--card2)", borderBottom:"1px solid var(--brd)", fontSize:11 }}>
                {["رقم الطلب","العميل","المحافظة","حالة الطلب","الدفع","الطريقة","الإجمالي","التاريخ",""].map((h,i)=>(
                  <th key={i} style={{ padding:"10px 14px", textAlign:"right", fontWeight:500, opacity:.5, whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((o,idx)=>(
                <tr key={o.id} className="ord-row" onClick={()=>onSel(o)}
                  style={{ borderBottom:"1px solid var(--brd)", fontSize:13, animationDelay:`${idx*20}ms` }}>
                  <td style={{ padding:"12px 14px" }}>
                    <div style={{ fontFamily:"monospace", color:"var(--acc)", fontSize:12, fontWeight:600 }}>{o.id}</div>
                    <div style={{ fontSize:10, color:"var(--muted)", marginTop:2 }}>{o.items.length} منتج</div>
                  </td>
                  <td style={{ padding:"12px 14px" }}>
                    <div style={{ fontWeight:500, display:"flex", alignItems:"center", gap:4 }}>
                      {o.customer.name}
                      {o.customer.cancelled>=3&&<span title={`ألغى ${o.customer.cancelled} طلبات`} style={{fontSize:12}}>⚠️</span>}
                    </div>
                    <div style={{ fontSize:11, color:"var(--muted)", marginTop:2 }}>📞 {o.customer.phone}</div>
                  </td>
                  <td style={{ padding:"12px 14px", fontSize:12, color:"var(--muted)" }}>📍 {o.customer.gov}</td>
                  <td style={{ padding:"12px 14px" }}><Badge status={o.status}/></td>
                  <td style={{ padding:"12px 14px" }}>
                    <span className="chip" style={{ background:PC[o.payStatus]?.bg, color:PC[o.payStatus]?.tx }}>{PC[o.payStatus]?.ar}</span>
                  </td>
                  <td style={{ padding:"12px 14px", fontSize:12 }}>{MC[o.method]?.icon} {MC[o.method]?.ar}</td>
                  <td style={{ padding:"12px 14px", fontWeight:700, color:"var(--acc)", fontFamily:"monospace", whiteSpace:"nowrap" }}>{o.total.toLocaleString()} ج</td>
                  <td style={{ padding:"12px 14px", fontSize:11, color:"var(--muted)", whiteSpace:"nowrap" }}>
                    <div>{fDate(o.date)}</div>
                    <div>{fTime(o.date)}</div>
                  </td>
                  <td style={{ padding:"12px 10px" }} onClick={e=>e.stopPropagation()}>
                    <button onClick={e=>{e.stopPropagation();onSel(o);}}
                      style={{ background:"var(--card2)", border:"1px solid var(--brd)", borderRadius:8, padding:"5px 7px", cursor:"pointer", color:"var(--muted)", display:"flex" }}>
                      <Eye size={13}/>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {orders.length===0&&(
          <div style={{ padding:60, textAlign:"center", opacity:.35 }}>
            <ShoppingBag size={40} style={{margin:"0 auto 12px"}}/>
            <p>لا توجد طلبات مطابقة</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pages>1&&(
        <div style={{ display:"flex", justifyContent:"center", gap:6 }}>
          <button className="ghost" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} style={{padding:"6px 9px",display:"flex"}}>
            <ChevronRight size={14}/>
          </button>
          {Array.from({length:pages},(_,i)=>i+1).map(p=>(
            <button key={p} onClick={()=>setPage(p)}
              style={{ padding:"6px 12px", borderRadius:8, border:"1px solid var(--brd)", cursor:"pointer", fontSize:13, fontFamily:"inherit", background:p===page?"var(--acc)":"var(--card)", color:p===page?"#000":"var(--txt)", fontWeight:p===page?700:400 }}>
              {p}
            </button>
          ))}
          <button className="ghost" onClick={()=>setPage(p=>Math.min(pages,p+1))} disabled={page===pages} style={{padding:"6px 9px",display:"flex"}}>
            <ChevronLeft size={14}/>
          </button>
        </div>
      )}
    </div>
  );
}

// ─── DETAIL PANEL ─────────────────────────────────────────────────────────────
function DetailPanel({ order, onClose, updateStatus, role, toast }) {
  const [newStatus, setNewStatus] = useState(order.status);
  const [copied, setCopied]       = useState(false);
  const isOnline = order.isOnline;

  const copy = () => {
    navigator.clipboard.writeText(order.customer.phone).then(()=>{
      setCopied(true); toast("تم نسخ رقم الهاتف","success");
      setTimeout(()=>setCopied(false),2000);
    });
  };

  return (
    <div style={{ width:400, background:"var(--sidebar)", borderRight:"1px solid var(--brd)", display:"flex", flexDirection:"column", height:"100vh", position:"sticky", top:0, overflow:"hidden", flexShrink:0, animation:"slideIn .25s ease" }}>
      {/* Header */}
      <div style={{ padding:"16px 18px", borderBottom:"1px solid var(--brd)", display:"flex", alignItems:"center", gap:10 }}>
        <button onClick={onClose} style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:8, padding:"5px 7px", cursor:"pointer", color:"var(--muted)", display:"flex" }}>
          <X size={15}/>
        </button>
        <div style={{flex:1}}>
          <div style={{ fontFamily:"monospace", color:"var(--acc)", fontWeight:700, fontSize:14 }}>{order.id}</div>
          <div style={{ fontSize:10, color:"var(--muted)", marginTop:1 }}>{fDate(order.date)} · {fTime(order.date)}</div>
        </div>
        <Badge status={order.status}/>
      </div>

      {/* Body */}
      <div style={{ flex:1, overflowY:"auto", padding:16, display:"flex", flexDirection:"column", gap:14 }}>

        {/* Warning */}
        {order.customer.cancelled>=3&&(
          <div style={{ background:"rgba(239,68,68,.12)", border:"1px solid rgba(239,68,68,.3)", borderRadius:12, padding:"10px 14px", display:"flex", gap:8 }}>
            <AlertTriangle size={14} color="#f87171" style={{flexShrink:0,marginTop:1}}/>
            <div style={{ fontSize:12, color:"#fca5a5", lineHeight:1.5 }}>
              <strong>تحذير:</strong> العميل ألغى {order.customer.cancelled} طلبات سابقًا. يُنصح بالتأكيد الهاتفي قبل الشحن.
            </div>
          </div>
        )}

        {/* Customer */}
        <div style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:14, padding:16 }}>
          <p style={{ fontSize:10, color:"var(--muted)", letterSpacing:1, marginBottom:12, textTransform:"uppercase" }}>بيانات العميل</p>
          <p style={{ fontWeight:700, fontSize:16, marginBottom:10 }}>{order.customer.name}</p>
          <div style={{ display:"flex", gap:8, marginBottom:10 }}>
            <button onClick={copy} style={{ display:"flex", alignItems:"center", gap:6, flex:1, background:"var(--card2)", border:"1px solid var(--brd)", borderRadius:8, padding:"7px 11px", cursor:"pointer", color:"var(--txt)", fontSize:12, fontFamily:"monospace" }}>
              {copied?<Check size={12} color="#34d399"/>:<Copy size={12}/>}
              {order.customer.phone}
            </button>
            <a href={`https://wa.me/2${order.customer.phone}`} target="_blank" rel="noreferrer"
              style={{ display:"flex", alignItems:"center", gap:5, background:"rgba(18,140,126,.15)", border:"1px solid rgba(37,211,102,.25)", borderRadius:8, padding:"7px 12px", color:"#25d366", fontSize:12, textDecoration:"none", whiteSpace:"nowrap" }}>
              <MessageCircle size={12}/> واتساب
            </a>
          </div>
          <p style={{ fontSize:12, color:"var(--muted)", display:"flex", gap:5 }}>
            <MapPin size={12} style={{marginTop:1,flexShrink:0}}/>{order.customer.address}، {order.customer.gov}
          </p>
          {order.notes&&(
            <div style={{ marginTop:10, background:"rgba(245,158,11,.1)", border:"1px solid rgba(245,158,11,.25)", borderRadius:8, padding:"8px 11px", fontSize:12, color:"#fbbf24" }}>
              📝 {order.notes}
            </div>
          )}
        </div>

        {/* Products */}
        <div style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:14, padding:16 }}>
          <p style={{ fontSize:10, color:"var(--muted)", letterSpacing:1, marginBottom:12, textTransform:"uppercase" }}>المنتجات</p>
          {order.items.map((it,i)=>(
            <div key={i} style={{ display:"flex", gap:12, paddingBottom:i<order.items.length-1?12:0, marginBottom:i<order.items.length-1?12:0, borderBottom:i<order.items.length-1?"1px solid var(--brd)":"none" }}>
              <div style={{ width:44, height:44, background:"var(--card2)", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>{it.emoji}</div>
              <div style={{flex:1}}>
                <div style={{ fontWeight:600, fontSize:13 }}>{it.name}</div>
                <div style={{ fontSize:11, color:"var(--muted)", marginTop:2 }}>{it.sku} · {it.size} · {it.color}</div>
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:5 }}>
                  <span style={{ fontSize:11, color:"var(--muted)" }}>×{it.qty} × {it.price} ج</span>
                  <span style={{ fontWeight:700, color:"var(--acc)", fontSize:13 }}>{(it.price*it.qty).toLocaleString()} ج</span>
                </div>
                {it.stock<=3&&<div style={{ fontSize:10, color:"#f87171", marginTop:4 }}>⚠️ مخزون منخفض: {it.stock} قطعة فقط</div>}
              </div>
            </div>
          ))}
        </div>

        {/* Pricing */}
        <div style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:14, padding:16 }}>
          <p style={{ fontSize:10, color:"var(--muted)", letterSpacing:1, marginBottom:12, textTransform:"uppercase" }}>الحساب</p>
          {[
            { label:"المجموع الجزئي", val:`${order.subtotal.toLocaleString()} ج`, show:true },
            { label:"الشحن", val:`${order.shipping} ج`, show:order.shipping>0 },
            { label:"خصم", val:`- ${order.discount} ج`, show:order.discount>0, green:true },
          ].filter(r=>r.show).map((r,i)=>(
            <div key={i} style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:8, color:r.green?"#34d399":"var(--txt)" }}>
              <span style={{opacity:.65}}>{r.label}</span><span>{r.val}</span>
            </div>
          ))}
          <div style={{ display:"flex", justifyContent:"space-between", borderTop:"1px solid var(--brd)", paddingTop:10, fontWeight:700, fontSize:16 }}>
            <span>الإجمالي {isOnline?"(مقرّب)":""}</span>
            <span style={{ color:"var(--acc)" }}>{order.total.toLocaleString()} ج</span>
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginTop:6 }}>
            <span style={{opacity:.55}}>طريقة الدفع</span>
            <span>{MC[order.method]?.icon} {MC[order.method]?.ar}</span>
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginTop:4 }}>
            <span style={{opacity:.55}}>حالة الدفع</span>
            <span className="chip" style={{ background:PC[order.payStatus]?.bg, color:PC[order.payStatus]?.tx }}>{PC[order.payStatus]?.ar}</span>
          </div>
        </div>

        {/* Status update (admin only) */}
        {role==="admin"&&(
          <div style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:14, padding:16 }}>
            <p style={{ fontSize:10, color:"var(--muted)", letterSpacing:1, marginBottom:12, textTransform:"uppercase" }}>تحديث الحالة</p>
            <div style={{ display:"flex", gap:8 }}>
              <select value={newStatus} onChange={e=>setNewStatus(e.target.value)} style={{flex:1}}>
                {ALL_STATUSES.map(s=><option key={s} value={s}>{SC[s]?.ar}</option>)}
              </select>
              <button className="primary" onClick={()=>updateStatus(order.id, newStatus)}>تحديث</button>
            </div>
          </div>
        )}

        {/* Timeline */}
        <div style={{ background:"var(--card)", border:"1px solid var(--brd)", borderRadius:14, padding:16 }}>
          <p style={{ fontSize:10, color:"var(--muted)", letterSpacing:1, marginBottom:14, textTransform:"uppercase" }}>سجل النشاط</p>
          {order.timeline.map((ev,i)=>(
            <div key={i} style={{ display:"flex", gap:10, paddingBottom:i<order.timeline.length-1?14:0, position:"relative" }}>
              {i<order.timeline.length-1&&<div style={{ position:"absolute", right:4, top:14, width:1, height:"100%", background:"var(--brd)" }}/>}
              <div style={{ width:10, height:10, borderRadius:"50%", background:"var(--acc)", flexShrink:0, marginTop:4 }}/>
              <div>
                <div style={{ fontSize:12, fontWeight:500 }}>{ev.action}</div>
                <div style={{ fontSize:10, color:"var(--muted)", marginTop:3 }}>{fDate(ev.time)} · {fTime(ev.time)} · {ev.by}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{ padding:"12px 16px", borderTop:"1px solid var(--brd)", display:"flex", gap:8 }}>
        <button className="primary" onClick={()=>{ toast("جاري تحضير الفاتورة...","info"); setTimeout(()=>window.print(),400); }}
          style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
          <Printer size={13}/> طباعة الفاتورة
        </button>
        <a href={`https://wa.me/2${order.customer.phone}?text=${encodeURIComponent(`مرحبًا ${order.customer.name}، بخصوص طلبك رقم ${order.id}...`)}`}
          target="_blank" rel="noreferrer"
          style={{ display:"flex", alignItems:"center", gap:6, background:"#128c7e", color:"#fff", borderRadius:10, padding:"8px 14px", textDecoration:"none", fontSize:13, fontWeight:700, whiteSpace:"nowrap" }}>
          <MessageCircle size={13}/> واتساب
        </a>
      </div>
    </div>
  );
}
