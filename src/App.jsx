import React, { useState, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Camera,
  Receipt,
  Package,
  Truck,
  Users,
  BarChart3,
  Settings,
  Languages,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Search,
  Plus,
  Trash2,
  Printer,
  Download,
  Share2,
  ShieldCheck,
  Wifi,
  WifiOff,
  FileSpreadsheet,
  X,
  Sparkles,
  Building2,
  Layers,
  Clock,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';

// ============================================================================
// PHARMA AI – SINGLE-FILE INTERACTIVE WEB APPLICATION
// White & Dark Green Pharmacy Theme | INR (₹) | Hindi / English
// Safety Rules Enforced:
// - Never auto-select uncertain AI matches
// - Show multiple candidates & confidence scores
// - Require explicit confirmation before adding to cart
// - Prices, GST, and batch stock come from verified inventory records
// ============================================================================

const TRANSLATIONS = {
  en: {
    appName: 'PHARMA AI',
    tagline: 'Smart Photo-to-Bill Pharmacy OS',
    storeActive: 'Maholi Medico • GSTIN 09AABCM4821K1Z5',
    online: 'Firestore Synced',
    offline: 'Offline Queue (2)',
    nav: {
      dashboard: 'Dashboard',
      photoToBill: 'Photo to Bill',
      newBill: 'New Bill',
      inventory: 'Medicine Inventory',
      purchases: 'Purchase Management',
      suppliers: 'Suppliers',
      customers: 'Customers',
      reports: 'Reports',
      settings: 'Settings',
    },
    kpi: {
      todaySales: "Today's Sales",
      monthlySales: 'Monthly Sales',
      billsCount: 'Invoices Today',
      totalProducts: 'Inventory SKUs',
      lowStock: 'Low Stock Alerts',
      nearExpiry: 'Near Expiry (90d)',
    },
    safetyBanner:
      'Safety Mode: AI never guesses MRP, batch, or expiry. Every detected strip requires manual batch & quantity verification before billing.',
  },
  hi: {
    appName: 'PHARMA AI',
    tagline: 'स्मार्ट फोटो-टू-बिल फार्मेसी सिस्टम',
    storeActive: 'महौली मेडिको • GSTIN 09AABCM4821K1Z5',
    online: 'सिंक सक्रिय',
    offline: 'ऑफ़लाइन कतार (2)',
    nav: {
      dashboard: 'डैशबोर्ड',
      photoToBill: 'फ़ोटो से बिल',
      newBill: 'नया बिल',
      inventory: 'दवा इन्वेंट्री',
      purchases: 'खरीद प्रबंधन',
      suppliers: 'सप्लायर',
      customers: 'ग्राहक',
      reports: 'रिपोर्ट्स',
      settings: 'सेटिंग्स',
    },
    kpi: {
      todaySales: 'आज की बिक्री',
      monthlySales: 'मासिक बिक्री',
      billsCount: 'आज के बिल',
      totalProducts: 'कुल दवाएं',
      lowStock: 'कम स्टॉक',
      nearExpiry: 'जल्द एक्सपायरी',
    },
    safetyBanner:
      'सुरक्षा नियम: AI MRP, बैच या एक्सपायरी का अनुमान नहीं लगाता। बिलिंग से पहले हर दवा का बैच और मात्रा जांचें।',
  },
};

// Shared Firestore-aligned Inventory Seed (Never merges different strengths/forms)
const INITIAL_MEDICINES = [
  {
    id: 'MED-DOLO-650-TAB',
    brandName: 'Dolo 650',
    genericName: 'Paracetamol IP',
    strength: '650 mg',
    dosageForm: 'Tablet',
    manufacturer: 'Micro Labs Ltd',
    hsn: '3004',
    gstRate: 12,
    supplierId: 'SUP-01',
    batches: [
      { batchNo: 'DL2601A', expiry: '2027-08-31', mrp: 34.5, rate: 25.4, qty: 42 },
      { batchNo: 'DL2609C', expiry: '2028-03-31', mrp: 36.0, rate: 26.8, qty: 18 },
    ],
  },
  {
    id: 'MED-AUG-625-TAB',
    brandName: 'Augmentin 625 Duo',
    genericName: 'Amoxycillin + Clavulanic Acid',
    strength: '625 mg',
    dosageForm: 'Tablet',
    manufacturer: 'GSK Pharmaceuticals',
    hsn: '3004',
    gstRate: 12,
    supplierId: 'SUP-02',
    batches: [
      { batchNo: 'AG8812', expiry: '2027-04-30', mrp: 223.4, rate: 168.0, qty: 9 },
    ],
  },
  {
    id: 'MED-PAN-D-CAP',
    brandName: 'Pan-D',
    genericName: 'Pantoprazole + Domperidone SR',
    strength: '40mg / 30mg',
    dosageForm: 'Capsule',
    manufacturer: 'Alkem Laboratories',
    hsn: '3004',
    gstRate: 12,
    supplierId: 'SUP-01',
    batches: [
      { batchNo: 'PD4490', expiry: '2027-11-30', mrp: 198.0, rate: 142.0, qty: 27 },
    ],
  },
  {
    id: 'MED-AZI-500-TAB',
    brandName: 'Azithral 500',
    genericName: 'Azithromycin IP',
    strength: '500 mg',
    dosageForm: 'Tablet',
    manufacturer: 'Alembic Pharmaceuticals',
    hsn: '3004',
    gstRate: 12,
    supplierId: 'SUP-02',
    batches: [
      { batchNo: 'AZ1104', expiry: '2027-02-28', mrp: 132.5, rate: 96.0, qty: 4 },
    ],
  },
  {
    id: 'MED-AZI-250-TAB',
    brandName: 'Azithral 250',
    genericName: 'Azithromycin IP',
    strength: '250 mg',
    dosageForm: 'Tablet',
    manufacturer: 'Alembic Pharmaceuticals',
    hsn: '3004',
    gstRate: 12,
    supplierId: 'SUP-02',
    batches: [
      { batchNo: 'AZ2590', expiry: '2027-10-31', mrp: 88.0, rate: 62.0, qty: 15 },
    ],
  },
  {
    id: 'MED-MONT-LC-TAB',
    brandName: 'Montair LC',
    genericName: 'Montelukast + Levocetirizine',
    strength: '10mg / 5mg',
    dosageForm: 'Tablet',
    manufacturer: 'Cipla Ltd',
    hsn: '3004',
    gstRate: 12,
    supplierId: 'SUP-01',
    batches: [
      { batchNo: 'ML7731', expiry: '2028-01-31', mrp: 245.0, rate: 175.0, qty: 21 },
    ],
  },
];

// Simulated structured Gemini Vision outputs for 5-strip and 15-strip test cases
const SAMPLE_AI_DETECTIONS = {
  five: [
    {
      detectionId: 'DET-1',
      label: 'Dolo 650 (Hindi/English strip)',
      extracted: { strength: '650 mg', form: 'Tablet', mfg: 'Micro Labs', mrpVisible: 'Not clearly legible', batchVisible: 'DL2601A' },
      candidates: ['MED-DOLO-650-TAB'],
      confidence: 0.96,
      selectedMedId: 'MED-DOLO-650-TAB',
      selectedBatch: 'DL2601A',
      qty: 2,
      confirmed: false,
    },
    {
      detectionId: 'DET-2',
      label: 'Augmentin 625 Duo foil',
      extracted: { strength: '625 mg', form: 'Tablet', mfg: 'GSK', mrpVisible: '₹223.40', batchVisible: 'Not visible' },
      candidates: ['MED-AUG-625-TAB'],
      confidence: 0.92,
      selectedMedId: 'MED-AUG-625-TAB',
      selectedBatch: 'AG8812',
      qty: 1,
      confirmed: false,
    },
    {
      detectionId: 'DET-3',
      label: 'Pan-D SR strip',
      extracted: { strength: '40mg/30mg', form: 'Capsule', mfg: 'Alkem', mrpVisible: 'Not legible', batchVisible: 'Not legible' },
      candidates: ['MED-PAN-D-CAP'],
      confidence: 0.89,
      selectedMedId: 'MED-PAN-D-CAP',
      selectedBatch: 'PD4490',
      qty: 1,
      confirmed: false,
    },
    {
      detectionId: 'DET-4',
      label: 'Azithral strip (Ambiguous strength)',
      extracted: { strength: 'Unclear', form: 'Tablet', mfg: 'Alembic', mrpVisible: 'Not legible', batchVisible: 'Not legible' },
      candidates: ['MED-AZI-500-TAB', 'MED-AZI-250-TAB'],
      confidence: 0.61,
      selectedMedId: '', // Safety: never auto-select uncertain medicine
      selectedBatch: '',
      qty: 1,
      confirmed: false,
    },
    {
      detectionId: 'DET-5',
      label: 'Montair LC strip',
      extracted: { strength: '10mg/5mg', form: 'Tablet', mfg: 'Cipla', mrpVisible: '₹245.00', batchVisible: 'ML7731' },
      candidates: ['MED-MONT-LC-TAB'],
      confidence: 0.94,
      selectedMedId: 'MED-MONT-LC-TAB',
      selectedBatch: 'ML7731',
      qty: 1,
      confirmed: false,
    },
  ],
};

const INITIAL_SUPPLIERS = [
  { id: 'SUP-01', name: 'Awadh Pharma Distributors', gstin: '09AAACA1122D1Z2', phone: '+91 98390 11223', balance: 18450 },
  { id: 'SUP-02', name: 'Lucknow Medico Agencies', gstin: '09AABCL7788E1Z9', phone: '+91 94150 66778', balance: 9200 },
];

const INITIAL_CUSTOMERS = [
  { id: 'CUS-01', name: 'Ramesh Verma', phone: '+91 99351 44012', visits: 14, totalSpent: 6420 },
  { id: 'CUS-02', name: 'Sunita Devi', phone: '+91 97920 88210', visits: 7, totalSpent: 3180 },
];

const INITIAL_INVOICES = [
  {
    id: 'INV-2026-0104',
    date: '2026-12-24',
    customer: 'Ramesh Verma',
    itemsCount: 3,
    subtotal: 294.0,
    gstTotal: 35.28,
    grandTotal: 329.28,
    status: 'PAID',
  },
  {
    id: 'INV-2026-0103',
    date: '2026-12-24',
    customer: 'Walk-in Customer',
    itemsCount: 2,
    subtotal: 421.4,
    gstTotal: 50.57,
    grandTotal: 471.97,
    status: 'PAID',
  },
];

export default function App() {
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isOnline, setIsOnline] = useState(true);
  const [medicines, setMedicines] = useState(INITIAL_MEDICINES);
  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);

  // Photo-to-Bill state
  const [uploadedPreview, setUploadedPreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detections, setDetections] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');

  // Billing Cart state
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discountPct, setDiscountPct] = useState(0);
  const [lastSavedInvoice, setLastSavedInvoice] = useState(null);

  // Inventory search & modal state
  const [invSearch, setInvSearch] = useState('');
  const [showAddMedModal, setShowAddMedModal] = useState(false);
  const [newMed, setNewMed] = useState({
    brandName: '',
    genericName: '',
    strength: '',
    dosageForm: 'Tablet',
    manufacturer: '',
    hsn: '3004',
    gstRate: 12,
    batchNo: '',
    expiry: '2028-06-30',
    mrp: '',
    rate: '',
    qty: '',
  });

  const fileInputRef = useRef(null);
  const t = TRANSLATIONS[lang];

  // Derived KPI metrics
  const metrics = useMemo(() => {
    const today = '2026-12-24';
    const todayInvoices = invoices.filter((i) => i.date === today);
    const todaySales = todayInvoices.reduce((acc, i) => acc + i.grandTotal, 0);
    const monthlySales = invoices.reduce((acc, i) => acc + i.grandTotal, 0) + 148250;
    const lowStock = medicines.filter(
      (m) => m.batches.reduce((s, b) => s + b.qty, 0) <= 10
    ).length;
    const nearExpiry = medicines.filter((m) =>
      m.batches.some((b) => b.expiry <= '2027-05-01')
    ).length;
    const inventoryValuationCost = medicines.reduce(
      (sum, m) => sum + m.batches.reduce((bSum, b) => bSum + b.qty * b.rate, 0),
      0
    );
    const inventoryValuationMrp = medicines.reduce(
      (sum, m) => sum + m.batches.reduce((bSum, b) => bSum + b.qty * b.mrp, 0),
      0
    );
    return {
      todaySales,
      monthlySales,
      billsCount: todayInvoices.length,
      totalProducts: medicines.length,
      lowStock,
      nearExpiry,
      inventoryValuationCost,
      inventoryValuationMrp,
    };
  }, [invoices, medicines]);

  // Simulate Gemini Vision multi-medicine analysis (Server-side Cloud Function proxy in prod)
  const runPhotoAnalysis = (mode = 'five') => {
    setIsAnalyzing(true);
    setStatusMessage('');
    setTimeout(() => {
      const base = SAMPLE_AI_DETECTIONS.five.map((d) => ({
        ...d,
        extracted: { ...d.extracted },
        candidates: [...d.candidates],
        confirmed: false,
      }));
      const expanded =
        mode === 'fifteen'
          ? Array.from({ length: 15 }, (_, idx) => {
              const template = base[idx % base.length];
              return {
                ...template,
                detectionId: `DET-${idx + 1}`,
                label: `${template.label} #${idx + 1}`,
                confirmed: false,
              };
            })
          : base;
      setDetections(expanded);
      setIsAnalyzing(false);
      setStatusMessage(
        `Detected ${expanded.length} medicine items. Review uncertain matches before confirming.`
      );
    }, 650);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPreview(url);
    runPhotoAnalysis('five');
  };

  const updateDetection = (detectionId, patch) => {
    setDetections((prev) =>
      prev.map((item) => (item.detectionId === detectionId ? { ...item, ...patch } : item))
    );
  };

  // Only confirmed items with a verified inventory match & batch move into the billing cart
  const confirmDetectionToCart = (det) => {
    const med = medicines.find((m) => m.id === det.selectedMedId);
    if (!med) {
      setStatusMessage('Please select a verified inventory medicine before confirming.');
      return;
    }
    const batch = med.batches.find((b) => b.batchNo === det.selectedBatch) || med.batches[0];
    if (!batch || batch.qty < det.qty) {
      setStatusMessage(`Insufficient stock in batch ${batch?.batchNo || 'selected'}.`);
      return;
    }

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (c) => c.medId === med.id && c.batchNo === batch.batchNo
      );
      if (existingIdx >= 0) {
        const copy = [...prev];
        const nextQty = Math.min(batch.qty, copy[existingIdx].qty + det.qty);
        copy[existingIdx] = { ...copy[existingIdx], qty: nextQty };
        return copy;
      }
      return [
        ...prev,
        {
          medId: med.id,
          brandName: `${med.brandName} (${med.strength})`,
          batchNo: batch.batchNo,
          expiry: batch.expiry,
          mrp: batch.mrp,
          rate: batch.rate,
          gstRate: med.gstRate,
          maxStock: batch.qty,
          qty: det.qty,
        },
      ];
    });

    updateDetection(det.detectionId, { confirmed: true });
    setStatusMessage(`Added ${med.brandName} (Batch ${batch.batchNo}) to billing cart.`);
  };

  const confirmAllReadyDetections = () => {
    let added = 0;
    detections.forEach((det) => {
      if (!det.confirmed && det.selectedMedId) {
        confirmDetectionToCart(det);
        added += 1;
      }
    });
    if (added > 0) {
      setActiveTab('newBill');
    }
  };

  // Cart totals & GST calculation
  const billSummary = useMemo(() => {
    const rawSubtotal = cart.reduce((sum, item) => sum + item.rate * item.qty, 0);
    const discountAmount = (rawSubtotal * discountPct) / 100;
    const taxableAmount = Math.max(0, rawSubtotal - discountAmount);
    const gstAmount = cart.reduce((sum, item) => {
      const lineTaxable = item.rate * item.qty * (1 - discountPct / 100);
      return sum + (lineTaxable * item.gstRate) / 100;
    }, 0);
    const grandTotal = taxableAmount + gstAmount;
    return { rawSubtotal, discountAmount, taxableAmount, gstAmount, grandTotal };
  }, [cart, discountPct]);

  // Atomic-style stock deduction & invoice creation
  const finalizeBill = () => {
    if (cart.length === 0) {
      setStatusMessage('Cart is empty. Add medicines from Photo to Bill or Inventory.');
      return;
    }

    // Verify no negative stock
    for (const item of cart) {
      const med = medicines.find((m) => m.id === item.medId);
      const batch = med?.batches.find((b) => b.batchNo === item.batchNo);
      if (!batch || batch.qty < item.qty) {
        setStatusMessage(`Stock check failed for ${item.brandName} (${item.batchNo}).`);
        return;
      }
    }

    setMedicines((prev) =>
      prev.map((med) => ({
        ...med,
        batches: med.batches.map((b) => {
          const matched = cart.find((c) => c.medId === med.id && c.batchNo === b.batchNo);
          return matched ? { ...b, qty: b.qty - matched.qty } : b;
        }),
      }))
    );

    const invoiceNo = `INV-2026-${String(105 + invoices.length).padStart(4, '0')}`;
    const newInv = {
      id: invoiceNo,
      date: '2026-12-24',
      customer: customerName || 'Walk-in Customer',
      itemsCount: cart.length,
      subtotal: billSummary.taxableAmount,
      gstTotal: billSummary.gstAmount,
      grandTotal: billSummary.grandTotal,
      status: isOnline ? 'PAID' : 'QUEUED_OFFLINE',
      items: [...cart],
    };

    setInvoices((prev) => [newInv, ...prev]);
    setLastSavedInvoice(newInv);
    setCart([]);
    setStatusMessage(`Invoice ${invoiceNo} saved & batch stock deducted.`);
  };

  const handleAddMedicine = (e) => {
    e.preventDefault();
    if (!newMed.brandName || !newMed.strength || !newMed.batchNo) return;
    const created = {
      id: `MED-${Date.now()}`,
      brandName: newMed.brandName,
      genericName: newMed.genericName || 'Generic IP',
      strength: newMed.strength,
      dosageForm: newMed.dosageForm,
      manufacturer: newMed.manufacturer || 'Indian Pharma',
      hsn: newMed.hsn || '3004',
      gstRate: Number(newMed.gstRate) || 12,
      supplierId: 'SUP-01',
      batches: [
        {
          batchNo: newMed.batchNo,
          expiry: newMed.expiry || '2028-06-30',
          mrp: Number(newMed.mrp) || 0,
          rate: Number(newMed.rate) || 0,
          qty: Number(newMed.qty) || 0,
        },
      ],
    };
    setMedicines((prev) => [created, ...prev]);
    setShowAddMedModal(false);
    setNewMed({
      brandName: '',
      genericName: '',
      strength: '',
      dosageForm: 'Tablet',
      manufacturer: '',
      hsn: '3004',
      gstRate: 12,
      batchNo: '',
      expiry: '2028-06-30',
      mrp: '',
      rate: '',
      qty: '',
    });
  };

  const exportInventoryCsv = () => {
    const header = 'ID,Brand,Generic,Strength,Form,HSN,GST%,Batch,Expiry,MRP,Rate,Qty\n';
    const rows = medicines
      .flatMap((m) =>
        m.batches.map(
          (b) =>
            `${m.id},"${m.brandName}","${m.genericName}","${m.strength}",${m.dosageForm},${m.hsn},${m.gstRate},${b.batchNo},${b.expiry},${b.mrp},${b.rate},${b.qty}`
        )
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pharma-ai-inventory.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'photoToBill', label: t.nav.photoToBill, icon: Camera, badge: 'AI' },
    { id: 'newBill', label: t.nav.newBill, icon: Receipt, badge: cart.length || null },
    { id: 'inventory', label: t.nav.inventory, icon: Package },
    { id: 'purchases', label: t.nav.purchases, icon: Layers },
    { id: 'suppliers', label: t.nav.suppliers, icon: Truck },
    { id: 'customers', label: t.nav.customers, icon: Users },
    { id: 'reports', label: t.nav.reports, icon: BarChart3 },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const filteredMedicines = medicines.filter((m) =>
    `${m.brandName} ${m.genericName} ${m.strength}`.toLowerCase().includes(invSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-emerald-950 text-white border-b border-emerald-800 px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-lg">{t.appName}</span>
              <span className="text-[11px] bg-emerald-800 text-emerald-100 px-2 py-0.5 rounded-full font-medium">
                WEB + ANDROID SYNC
              </span>
            </div>
            <p className="text-xs text-emerald-200">{t.storeActive}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setIsOnline((v) => !v)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border font-medium transition ${
              isOnline
                ? 'bg-emerald-900/80 border-emerald-700 text-emerald-200'
         
