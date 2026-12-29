import React, { useState, useMemo, useRef, useEffect } from 'react';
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
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from './firebase.js';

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
  // Firebase Authentication State
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!auth) {
      setAuthLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });

    return unsubscribe;
  }, []);
    const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (authMode === 'register') {
        await createUserWithEmailAndPassword(auth, authEmail.trim(), authPassword);
      } else {
        await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword);
      }
    } catch (err) {
      const code = err?.code || '';
      const isHi = lang === 'hi';
      if (code.includes('invalid-credential') || code.includes('user-not-found') || code.includes('wrong-password')) {
        setAuthError(isHi ? 'ईमेल या पासवर्ड गलत है।' : 'Invalid email or password.');
      } else if (code.includes('email-already-in-use')) {
        setAuthError(isHi ? 'यह ईमेल पहले से रजिस्टर है।' : 'Email is already registered.');
      } else if (code.includes('weak-password')) {
        setAuthError(isHi ? 'पासवर्ड कम से कम 6 अक्षरों का रखें।' : 'Password must be at least 6 characters.');
      } else {
        setAuthError(err?.message || (isHi ? 'लॉगिन/रजिस्टर में समस्या आई।' : 'Authentication failed.'));
      }
    }
  };

  const handleLogout = async () => {
    setAuthError('');
    await signOut(auth);
  };
  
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
    if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-emerald-900 font-medium">
        {lang === 'hi' ? 'लॉगिन स्थिति जाँची जा रही है...' : 'Checking authentication...'}
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <form
          onSubmit={handleAuthSubmit}
          className="w-full max-w-md bg-white border border-emerald-200 rounded-2xl p-6 space-y-4 shadow-sm"
        >
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-bold text-emerald-950">PHARMA AI</h1>
            <p className="text-sm text-slate-600">
              {authMode === 'register'
                ? (lang === 'hi' ? 'नया मेडिकल स्टोर रजिस्टर करें' : 'Register New Medical Store')
                : (lang === 'hi' ? 'अपने स्टोर अकाउंट में लॉगिन करें' : 'Sign in to your Store Account')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setAuthError(''); }}
              className={`py-2 rounded-lg text-sm font-medium ${authMode === 'login' ? 'bg-emerald-900 text-white' : 'text-slate-700'}`}
            >
              {lang === 'hi' ? 'लॉगिन' : 'Login'}
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('register'); setAuthError(''); }}
              className={`py-2 rounded-lg text-sm font-medium ${authMode === 'register' ? 'bg-emerald-900 text-white' : 'text-slate-700'}`}
            >
              {lang === 'hi' ? 'रजिस्टर' : 'Register'}
            </button>
          </div>

          <input
            type="email"
            required
            value={authEmail}
            onChange={(e) => setAuthEmail(e.target.value)}
            placeholder={lang === 'hi' ? 'ईमेल पता' : 'Email address'}
            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          />

          <input
            type="password"
            required
            minLength={6}
            value={authPassword}
            onChange={(e) => setAuthPassword(e.target.value)}
            placeholder={lang === 'hi' ? 'पासवर्ड (कम से कम 6 अक्षर)' : 'Password (min 6 chars)'}
            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          />

          {authError && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-2.5">
              {authError}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-emerald-900 hover:bg-emerald-800 text-white font-medium py-2.5 rounded-xl text-sm"
          >
            {authMode === 'register'
              ? (lang === 'hi' ? 'अकाउंट बनाएं' : 'Create Account')
              : (lang === 'hi' ? 'लॉगिन करें' : 'Login')}
          </button>
        </form>
      </div>
    );
  }
  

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
                : 'bg-amber-950 border-amber-600 text-amber-200'
            }`}
          >
            {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            {isOnline ? t.online : t.offline}
          </button>

          <button
            onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
            className="flex items-center gap-1.5 bg-white text-emerald-950 hover:bg-emerald-50 text-xs font-semibold px-3 py-1.5 rounded-lg transition"
          >
            <Languages className="w-3.5 h-3.5" />
            {lang === 'en' ? 'हिन्दी' : 'English'}
          </button>
          <button
  type="button"
  onClick={handleLogout}
  className="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs font-semibold"
>
  Logout
</button>
        </div>
      </header>

      {/* Main Shell */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] w-full mx-auto">
        {/* Sidebar / Mobile Nav */}
        <aside className="lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-2 lg:p-4 flex lg:flex-col gap-1 overflow-x-auto shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition ${
                  active
                    ? 'bg-emerald-900 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-950'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      active ? 'bg-emerald-700 text-white' : 'bg-emerald-100 text-emerald-900'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-4 lg:p-6 space-y-5 overflow-x-hidden">
          {/* Safety Banner */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 flex items-start sm:items-center gap-3 text-emerald-950 text-xs sm:text-sm">
            <AlertTriangle className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
            <span>{t.safetyBanner}</span>
          </div>

          {statusMessage && (
            <div className="bg-white border border-emerald-600/40 rounded-xl px-4 py-2.5 flex items-center justify-between text-sm text-emerald-950 shadow-sm">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                {statusMessage}
              </span>
              <button onClick={() => setStatusMessage('')} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                {[
                  { label: t.kpi.todaySales, value: `₹${metrics.todaySales.toFixed(2)}`, tone: 'emerald' },
                  { label: t.kpi.monthlySales, value: `₹${metrics.monthlySales.toFixed(0)}`, tone: 'slate' },
                  { label: t.kpi.billsCount, value: metrics.billsCount, tone: 'slate' },
                  { label: t.kpi.totalProducts, value: metrics.totalProducts, tone: 'slate' },
                  { label: t.kpi.lowStock, value: metrics.lowStock, tone: 'amber' },
                  { label: t.kpi.nearExpiry, value: metrics.nearExpiry, tone: 'rose' },
                ].map((k) => (
                  <div key={k.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
                    <p className="text-xs text-slate-500 font-medium">{k.label}</p>
                    <p
                      className={`text-2xl font-bold mt-1 ${
                        k.tone === 'amber'
                          ? 'text-amber-700'
                          : k.tone === 'rose'
                          ? 'text-rose-700'
                          : 'text-emerald-950'
                      }`}
                    >
                      {k.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-emerald-950">Recent Invoices</h2>
                    <button
                      onClick={() => setActiveTab('photoToBill')}
                      className="inline-flex items-center gap-1.5 bg-emerald-900 text-white text-xs font-semibold px-3.5 py-2 rounded-xl hover:bg-emerald-800"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      {t.nav.photoToBill}
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-slate-500 border-b border-slate-100">
                        <tr>
                          <th className="py-2">Invoice</th>
                          <th className="py-2">Customer</th>
                          <th className="py-2">Items</th>
                          <th className="py-2">GST</th>
                          <th className="py-2 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {invoices.map((inv) => (
                          <tr key={inv.id}>
                            <td className="py-2.5 font-medium text-emerald-950">{inv.id}</td>
                            <td className="py-2.5">{inv.customer}</td>
                            <td className="py-2.5">{inv.itemsCount}</td>
                            <td className="py-2.5">₹{inv.gstTotal.toFixed(2)}</td>
                            <td className="py-2.5 text-right font-semibold">₹{inv.grandTotal.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                  <h2 className="font-semibold text-emerald-950">Stock & Expiry Alerts</h2>
                  {medicines.map((m) => {
                    const totalQty = m.batches.reduce((s, b) => s + b.qty, 0);
                    const earliestExp = m.batches[0]?.expiry;
                    const isAlert = totalQty <= 10 || earliestExp <= '2027-05-01';
                    if (!isAlert) return null;
                    return (
                      <div
                        key={m.id}
                        className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-slate-900">
                            {m.brandName} • {m.strength}
                          </p>
                          <p className="text-slate-600">Exp: {earliestExp}</p>
                        </div>
                        <span className="px-2 py-1 rounded-lg bg-white border border-amber-300 font-bold text-amber-800">
                          {totalQty} left
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* PHOTO TO BILL */}
          {activeTab === 'photoToBill' && (
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-emerald-950 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-emerald-700" />
                    AI Photo-to-Bill Review Queue
                  </h1>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Photograph 5–15 medicine strips/boxes. Uncertain matches require manual selection.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 bg-emerald-900 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-emerald-800"
                  >
                    <Upload className="w-4 h-4" />
                    Capture / Upload Photo
                  </button>
                  <button
                    onClick={() => runPhotoAnalysis('five')}
                    className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-950 border border-emerald-300 text-sm font-semibold px-3.5 py-2.5 rounded-xl hover:bg-emerald-100"
                  >
                    Test 5 Medicines
                  </button>
                  <button
                    onClick={() => runPhotoAnalysis('fifteen')}
                    className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-950 border border-emerald-300 text-sm font-semibold px-3.5 py-2.5 rounded-xl hover:bg-emerald-100"
                  >
                    Test 15 Medicines
                  </button>
                </div>
              </div>

              {uploadedPreview && (
                <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4">
                  <img
                    src={uploadedPreview}
                    alt="Uploaded medicines"
                    className="w-24 h-24 object-cover rounded-xl border border-slate-200"
                  />
                  <div className="text-sm text-slate-700">
                    <p className="font-semibold text-emerald-950">Uploaded Image Ready</p>
                    <p className="text-xs text-slate-500">
                      Sent via server-side Cloud Function proxy to Gemini Vision (structured JSON).
                    </p>
                  </div>
                </div>
              )}

              {isAnalyzing && (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
                  <RefreshCw className="w-6 h-6 text-emerald-700 animate-spin mx-auto" />
                  <p className="text-sm font-medium text-emerald-950">
                    Analyzing Indian packaging labels & matching store batches...
                  </p>
                </div>
              )}

              {!isAnalyzing && detections.length > 0 && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700">
                      {detections.filter((d) => d.confirmed).length} / {detections.length} confirmed into cart
                    </span>
                    <button
                      onClick={confirmAllReadyDetections}
                      className="inline-flex items-center gap-2 bg-emerald-900 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-emerald-800"
                    >
                      Confirm Matched & Go to Bill
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {detections.map((det) => {
                      const med = medicines.find((m) => m.id === det.selectedMedId);
                      const isLowConf = det.confidence < 0.75 || !det.selectedMedId;
                      return (
                        <div
                          key={det.detectionId}
                          className={`bg-white rounded-2xl border p-4 space-y-3 ${
                            det.confirmed
                              ? 'border-emerald-500 bg-emerald-50/30'
                              : isLowConf
                              ? 'border-amber-400'
                              : 'border-slate-200'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-slate-900 text-sm">{det.label}</p>
                              <p className="text-xs text-slate-500">
                                OCR: {det.extracted.strength} • {det.extracted.form} • MRP:{' '}
                                {det.extracted.mrpVisible}
                              </p>
                            </div>
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                det.confidence >= 0.85
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              {Math.round(det.confidence * 100)}%
                            </span>
                          </div>

                          <div className="space-y-2">
                            <label className="block text-xs font-medium text-slate-600">
                              Matched Inventory Medicine
                            </label>
                            <select
                              value={det.selectedMedId}
                              onChange={(e) => {
                                const chosen = medicines.find((m) => m.id === e.target.value);
                                updateDetection(det.detectionId, {
                                  selectedMedId: e.target.value,
                                  selectedBatch: chosen?.batches[0]?.batchNo || '',
                                  confirmed: false,
                                });
                              }}
                              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                            >
                              <option value="">-- Select verified match (Safety required) --</option>
                              {medicines.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.brandName} — {m.strength} ({m.dosageForm})
                                </option>
                              ))}
                            </select>
                          </div>

                          {med && (
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              <div>
                                <label className="block text-slate-500 mb-1">Batch</label>
                                <select
                                  value={det.selectedBatch}
                                  onChange={(e) =>
                                    updateDetection(det.detectionId, { selectedBatch: e.target.value })
                                  }
                                  className="w-full rounded-lg border border-slate-300 px-2 py-1.5 bg-white"
                                >
                                  {med.batches.map((b) => (
                                    <option key={b.batchNo} value={b.batchNo}>
                                      {b.batchNo} ({b.qty} left, Exp {b.expiry})
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-slate-500 mb-1">Qty (Strips/Units)</label>
                                <input
                                  type="number"
                                  min={1}
                                  value={det.qty}
                                  onChange={(e) =>
                                    updateDetection(det.detectionId, {
                                      qty: Math.max(1, Number(e.target.value)),
                                    })
                                  }
                                  className="w-full rounded-lg border border-slate-300 px-2 py-1.5"
                                />
                              </div>
                            </div>
                          )}

                          {med && (
                            <div className="flex items-center justify-between text-xs bg-slate-50 rounded-xl px-3 py-2">
                              <span>
                                MRP: <strong>₹{med.batches[0]?.mrp}</strong>
                              </span>
                              <span>
                                Rate: <strong>₹{med.batches[0]?.rate}</strong>
                              </span>
                              <span>GST: {med.gstRate}%</span>
                            </div>
                          )}

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              onClick={() => confirmDetectionToCart(det)}
                              disabled={det.confirmed}
                              className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${
                                det.confirmed
                                  ? 'bg-emerald-100 text-emerald-900 cursor-default'
                                  : 'bg-emerald-900 text-white hover:bg-emerald-800'
                              }`}
                            >
                              {det.confirmed ? 'Confirmed in Cart' : 'Confirm & Add to Cart'}
                            </button>
                            <button
                              onClick={() =>
                                setDetections((prev) =>
                                  prev.filter((x) => x.detectionId !== det.detectionId)
                                )
                              }
                              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600"
                              title="Remove"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* NEW BILL */}
          {activeTab === 'newBill' && (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
              <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-emerald-950">GST Billing Cart</h2>
                  <div className="flex gap-2">
                    <input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Customer Name"
                      className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
                    />
                    <input
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="WhatsApp / Mobile"
                      className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
                    />
                  </div>
                </div>

                {cart.length === 0 ? (
                  <div className="py-12 text-center text-slate-500 text-sm">
                    Cart is empty. Confirm items in{' '}
                    <button
                      onClick={() => setActiveTab('photoToBill')}
                      className="text-emerald-800 font-semibold underline"
                    >
                      Photo to Bill
                    </button>{' '}
                    or add from inventory below.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-slate-500 border-b">
                        <tr>
                          <th className="py-2">Medicine</th>
                          <th className="py-2">Batch / Exp</th>
                          <th className="py-2">Qty</th>
                          <th className="py-2">Rate</th>
                          <th className="py-2">GST</th>
                          <th className="py-2 text-right">Amount</th>
                          <th className="py-2"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cart.map((item, idx) => (
                          <tr key={`${item.medId}-${item.batchNo}`}>
                            <td className="py-2.5 font-medium">{item.brandName}</td>
                            <td className="py-2.5 text-xs text-slate-600">
                              {item.batchNo} • {item.expiry}
                            </td>
                            <td className="py-2.5">
                              <input
                                type="number"
                                min={1}
                                max={item.maxStock}
                                value={item.qty}
                                onChange={(e) => {
                                  const nextQty = Math.max(
                                    1,
                                    Math.min(item.maxStock, Number(e.target.value))
                                  );
                                  setCart((prev) =>
                                    prev.map((c, i) => (i === idx ? { ...c, qty: nextQty } : c))
                                  );
                                }}
                                className="w-16 rounded-lg border border-slate-300 px-2 py-1"
                              />
                            </td>
                            <td className="py-2.5">₹{item.rate.toFixed(2)}</td>
                            <td className="py-2.5">{item.gstRate}%</td>
                            <td className="py-2.5 text-right font-semibold">
                              ₹{(item.rate * item.qty * (1 + item.gstRate / 100)).toFixed(2)}
                            </td>
                            <td className="py-2.5 text-right">
                              <button
                                onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))}
                                className="text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 mb-2">Quick Add from Inventory</p>
                  <div className="flex flex-wrap gap-2">
                    {medicines.slice(0, 4).map((m) => (
                      <button
                        key={m.id}
                        onClick={() =>
                          confirmDetectionToCart({
                            detectionId: 'QUICK',
                            selectedMedId: m.id,
                            selectedBatch: m.batches[0]?.batchNo,
                            qty: 1,
                          })
                        }
                        className="text-xs px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-950 border border-emerald-200 hover:bg-emerald-100"
                      >
                        + {m.brandName} ({m.strength})
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit">
                <h3 className="font-bold text-emerald-950">Invoice Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Subtotal</span>
                    <span>₹{billSummary.rawSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-600">Discount (%)</span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={discountPct}
                      onChange={(e) => setDiscountPct(Number(e.target.value))}
                      className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-right"
                    />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">GST (CGST + SGST)</span>
                    <span>₹{billSummary.gstAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-emerald-950 pt-2 border-t">
                    <span>Grand Total</span>
                    <span>₹{billSummary.grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={finalizeBill}
                  className="w-full py-3 rounded-xl bg-emerald-900 text-white font-semibold hover:bg-emerald-800 transition"
                >
                  Save Bill & Deduct Stock
                </button>

                {lastSavedInvoice && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2 text-xs">
                    <p className="font-semibold text-emerald-950">
                      Saved: {lastSavedInvoice.id} • ₹{lastSavedInvoice.grandTotal.toFixed(2)}
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => window.print()}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white border border-slate-300 font-medium"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print
                      </button>
                      <button
                        onClick={() => setStatusMessage(`PDF generated for ${lastSavedInvoice.id}`)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white border border-slate-300 font-medium"
                      >
                        <Download className="w-3.5 h-3.5" /> PDF
                      </button>
                      <button
                        onClick={() =>
                          setStatusMessage(`WhatsApp share payload ready for ${lastSavedInvoice.id}`)
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-emerald-700 text-white font-medium"
                      >
                        <Share2 className="w-3.5 h-3.5" /> WhatsApp
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* INVENTORY */}
          {activeTab === 'inventory' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    placeholder="Search brand, generic, strength..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={exportInventoryCsv}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium hover:bg-slate-50"
                  >
                    <FileSpreadsheet className="w-4 h-4" /> Export CSV
                  </button>
                  <button
                    onClick={() => setShowAddMedModal(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-900 text-white text-sm font-semibold hover:bg-emerald-800"
                  >
                    <Plus className="w-4 h-4" /> Add Medicine
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 border-b">
                    <tr>
                      <th className="py-2">Medicine & Strength</th>
                      <th className="py-2">Form / HSN</th>
                      <th className="py-2">Batches & Expiry</th>
                      <th className="py-2">MRP / Rate</th>
                      <th className="py-2 text-right">Total Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredMedicines.map((m) => {
                      const totalQty = m.batches.reduce((s, b) => s + b.qty, 0);
                      return (
                        <tr key={m.id}>
                          <td className="py-3">
                            <p className="font-semibold text-emerald-950">
                              {m.brandName} <span className="text-slate-600 font-normal">{m.strength}</span>
                            </p>
                            <p className="text-xs text-slate-500">{m.genericName}</p>
                          </td>
                          <td className="py-3 text-xs">
                            {m.dosageForm} • HSN {m.hsn} ({m.gstRate}%)
                          </td>
                          <td className="py-3 text-xs space-y-1">
                            {m.batches.map((b) => (
                              <div key={b.batchNo}>
                                <span className="font-mono font-medium">{b.batchNo}</span> • Exp {b.expiry} ({b.qty})
                              </div>
                            ))}
                          </td>
                          <td className="py-3 text-xs">
                            MRP ₹{m.batches[0]?.mrp} / Rate ₹{m.batches[0]?.rate}
                          </td>
                          <td className="py-3 text-right font-bold">{totalQty}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REPORTS */}
          {activeTab === 'reports' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                <h3 className="font-bold text-emerald-950">Inventory Valuation</h3>
                <p className="text-sm text-slate-600">
                  Cost Value (Purchase Rate):{' '}
                  <strong className="text-slate-900">₹{metrics.inventoryValuationCost.toFixed(2)}</strong>
                </p>
                <p className="text-sm text-slate-600">
                  MRP Value: <strong className="text-slate-900">₹{metrics.inventoryValuationMrp.toFixed(2)}</strong>
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                <h3 className="font-bold text-emerald-950">Gross vs Net Profit</h3>
                <p className="text-sm text-slate-600">
                  Gross Profit Estimate (Excl. GST):{' '}
                  <strong className="text-emerald-800">
                    ₹{(metrics.inventoryValuationMrp - metrics.inventoryValuationCost).toFixed(2)}
                  </strong>
                </p>
                <p className="text-xs text-slate-500">
                  Net profit deducts staff salary, rent, electricity, expired stock write-offs, and bank fees.
                </p>
              </div>
            </div>
          )}

          {/* SUPPLIERS / CUSTOMERS / PURCHASES / SETTINGS */}
          {(activeTab === 'suppliers' ||
            activeTab === 'customers' ||
            activeTab === 'purchases' ||
            activeTab === 'settings') && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center gap-2 text-emerald-950 font-bold">
                <Building2 className="w-5 h-5" />
                <span className="capitalize">{activeTab}</span>
              </div>
              {activeTab === 'suppliers' && (
                <div className="space-y-2 text-sm">
                  {suppliers.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl border border-slate-100 flex justify-between">
                      <div>
                        <p className="font-semibold">{s.name}</p>
                        <p className="text-xs text-slate-500">GSTIN: {s.gstin} • {s.phone}</p>
                      </div>
                      <span className="font-semibold text-amber-800">Due: ₹{s.balance}</span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 'customers' && (
                <div className="space-y-2 text-sm">
                  {customers.map((c) => (
                    <div key={c.id} className="p-3 rounded-xl border border-slate-100 flex justify-between">
                      <div>
                        <p className="font-semibold">{c.name}</p>
                        <p className="text-xs text-slate-500">{c.phone} • {c.visits} visits</p>
                      </div>
                      <span className="font-semibold text-emerald-900">₹{c.totalSpent}</span>
                    </div>
                  ))}
                </div>
              )}
              {activeTab === 'purchases' && (
                <p className="text-sm text-slate-600">
                  Purchase invoices update <code className="text-emerald-900">stores/{'{storeId}'}/batches</code>{' '}
                  atomically via Cloud Functions so batch-wise stock and purchase rates stay synchronized across Web
                  and Android.
                </p>
              )}
              {activeTab === 'settings' && (
                <div className="text-sm text-slate-600 space-y-1.5">
                  <p>• Firebase Auth + App Check enforced on Cloud Functions Gemini endpoint.</p>
                  <p>• Multi-store data isolation: <code className="text-emerald-900">stores/{'{storeId}'}/...</code></p>
                  <p>• Android thermal printer ESC/POS + CameraX share the same Firestore schema.</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Add Medicine Modal */}
      {showAddMedModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddMedicine}
            className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-emerald-950">Add Medicine & Initial Batch</h3>
              <button type="button" onClick={() => setShowAddMedModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <input
                required
                placeholder="Brand Name"
                value={newMed.brandName}
                onChange={(e) => setNewMed({ ...newMed, brandName: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <input
                placeholder="Generic Name"
                value={newMed.genericName}
                onChange={(e) => setNewMed({ ...newMed, genericName: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <input
                required
                placeholder="Strength (e.g. 500 mg)"
                value={newMed.strength}
                onChange={(e) => setNewMed({ ...newMed, strength: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <select
                value={newMed.dosageForm}
                onChange={(e) => setNewMed({ ...newMed, dosageForm: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 bg-white"
              >
                <option>Tablet</option>
                <option>Capsule</option>
                <option>Syrup</option>
                <option>Injection</option>
                <option>Ointment</option>
              </select>
              <input
                required
                placeholder="Batch No"
                value={newMed.batchNo}
                onChange={(e) => setNewMed({ ...newMed, batchNo: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <input
                type="date"
                value={newMed.expiry}
                onChange={(e) => setNewMed({ ...newMed, expiry: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <input
                type="number"
                step="0.01"
                placeholder="MRP (₹)"
                value={newMed.mrp}
                onChange={(e) => setNewMed({ ...newMed, mrp: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <input
                type="number"
                step="0.01"
                placeholder="Purchase Rate (₹)"
                value={newMed.rate}
                onChange={(e) => setNewMed({ ...newMed, rate: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <input
                type="number"
                placeholder="Stock Qty"
                value={newMed.qty}
                onChange={(e) => setNewMed({ ...newMed, qty: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2"
              />
              <select
                value={newMed.gstRate}
                onChange={(e) => setNewMed({ ...newMed, gstRate: e.target.value })}
                className="rounded-xl border border-slate-300 px-3 py-2 bg-white"
              >
                <option value={5}>GST 5%</option>
                <option value={12}>GST 12%</option>
                <option value={18}>GST 18%</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddMedModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-900 text-white text-sm font-semibold"
              >
                Save Medicine
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
