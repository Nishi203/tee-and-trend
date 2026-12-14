import React, { useState, useEffect, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { availableImageLibrary } from '../data/productsData';
import { compressImageFile } from '../utils/storageUtils';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Package, 
  Mail, 
  CreditCard, 
  Users, 
  Settings, 
  ArrowLeft,
  Plus,
  Trash2,
  Edit2,
  Search,
  Filter,
  Save,
  Check,
  X,
  Upload,
  Image as ImageIcon,
  Sparkles,
  Layers,
  Send,
  Eye,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Clock,
  ExternalLink,
  QrCode,
  Copy,
  Smartphone,
  MessageCircle,
  MapPin
} from 'lucide-react';

export const AdminDashboard = () => {
  const { 
    adminData, 
    products, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    restockProduct,
    updateOrderStatus, 
    buildCustomerConfirmedWhatsAppUrl,
    verifyPayment, 
    refundPayment,
    updateSettings,
    navigateTo,
    adminLogout,
    showToast 
  } = useStore();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'products' | 'orders' | 'notifications' | 'payments' | 'customers' | 'settings'

  // Product Add/Edit Modal State
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imageInputMode, setImageInputMode] = useState('upload'); // 'library' | 'upload' | 'url'
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [activeColorIndex, setActiveColorIndex] = useState(0);

  const presetColorSwatches = [
    { name: 'Pitch Black', hex: '#111111' },
    { name: 'Pure White', hex: '#ffffff' },
    { name: 'Sand Beige', hex: '#d8cbb8' },
    { name: 'Navy Blue', hex: '#152238' },
    { name: 'Forest Green', hex: '#1e3d2f' },
    { name: 'Burgundy Maroon', hex: '#5b1522' },
    { name: 'Sky Blue', hex: '#9ec2e6' },
    { name: 'Charcoal Grey', hex: '#3f3f46' },
    { name: 'Olive Green', hex: '#4d5d3d' },
    { name: 'Crimson Red', hex: '#dc2626' },
    { name: 'Lavender', hex: '#c4b5fd' }
  ];

  const initialFormState = {
    name: '',
    category: 'Oversized Tees',
    customCategory: '',
    fit: 'Oversized Fit',
    price: 950,
    originalPrice: 1999,
    discount: '52% OFF',
    gsm: '240 GSM Combed Cotton',
    stock: 30,
    description: '',
    imageUrl: '/images/tee-f1-beige.jpeg',
    colors: [
      { name: 'Sand Beige', hex: '#d8cbb8', image: '/images/tee-f1-beige.jpeg' }
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    isTrending: false,
    isNewDrop: true,
    isBestSeller: false
  };

  const [newProductForm, setNewProductForm] = useState(initialFormState);

  // Settings form state
  const [settingsForm, setSettingsForm] = useState(() => ({
    ...(adminData?.settings || {}),
    email: adminData?.settings?.email || 'rajsolanki3813@gmail.com',
    ownerName: adminData?.settings?.ownerName && adminData.settings.ownerName !== 'Raj Solanki' ? adminData.settings.ownerName : 'TEE AND TREND',
    phone: adminData?.settings?.phone || '+91 96015 70814',
    ownerNotificationPhone: adminData?.settings?.ownerNotificationPhone || '9601570814',
    morbiShippingFee: adminData?.settings?.morbiShippingFee ?? 40,
    outsideMorbiShippingFee: adminData?.settings?.outsideMorbiShippingFee ?? 60,
    upiId: adminData?.settings?.upiId || 'rajsolanki23726@oksbi',
    payeeName: adminData?.settings?.payeeName && adminData.settings.payeeName !== 'TEE AND TREND - Raj Solanki' ? adminData.settings.payeeName : 'TEE AND TREND',
    qrCodeImage: adminData?.settings?.qrCodeImage || '/images/upi-qr-code.jpeg',
    razorpayKeyId: adminData?.settings?.razorpayKeyId || 'rzp_test_1DP5mmOlF5G5ag',
    razorpayKeySecret: adminData?.settings?.razorpayKeySecret || '',
    callmebotApiKey: '',
    enableRazorpay: adminData?.settings?.enableRazorpay !== undefined ? adminData.settings.enableRazorpay : true,
    enableUpiQr: adminData?.settings?.enableUpiQr !== undefined ? adminData.settings.enableUpiQr : true
  }));

  const [isUploadingQr, setIsUploadingQr] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const handleQrUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingQr(true);
    try {
      const compressedBase64 = await compressImageFile(file, 600, 600, 0.8);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ filename: `merchant_qr_${Date.now()}.jpeg`, data: compressedBase64 })
      });
      const json = await res.json();
      if (res.ok && json.success && (json.url || json.path)) {
        const uploadedQrUrl = json.url || json.path;
        const nextSettings = { ...settingsForm, qrCodeImage: uploadedQrUrl };
        setSettingsForm(nextSettings);
        await updateSettings(nextSettings);
      } else {
        showToast(json?.message || 'Could not upload QR image — please log in to Admin again.', 'error');
      }
    } catch {
      showToast('Failed to upload QR image. Check server connection.', 'error');
    } finally {
      setIsUploadingQr(false);
      e.target.value = '';
    }
  };

  // Notifications State & Preview
  const [notifications, setNotifications] = useState([]);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);
  const [systemStatus, setSystemStatus] = useState(null);

  // Filter & Search in Admin Catalog
  const [adminSearch, setAdminSearch] = useState('');
  const [adminCategoryFilter, setAdminCategoryFilter] = useState('all');
  const [adminLowStockOnly, setAdminLowStockOnly] = useState(false);

  // Filter & Search in Orders
  const [orderFilterStatus, setOrderFilterStatus] = useState('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');

  const filteredOrders = useMemo(() => {
    return (adminData.orders || []).filter(ord => {
      const matchesStatus = orderFilterStatus === 'all' || (ord.orderStatus || '').toLowerCase() === orderFilterStatus.toLowerCase();
      const q = orderSearchQuery.toLowerCase();
      const matchesQuery = !q || 
        (ord.id && ord.id.toLowerCase().includes(q)) ||
        (ord.customer && ord.customer.toLowerCase().includes(q)) ||
        (ord.email && ord.email.toLowerCase().includes(q)) ||
        (ord.phone && ord.phone.toLowerCase().includes(q)) ||
        (ord.address && ord.address.toLowerCase().includes(q)) ||
        (ord.city && ord.city.toLowerCase().includes(q)) ||
        (ord.pincode && ord.pincode.toLowerCase().includes(q)) ||
        (ord.trackingNumber && ord.trackingNumber.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [adminData.orders, orderFilterStatus, orderSearchQuery]);

  const standardCategories = ['Oversized Tees', 'Polo T-Shirts', 'Sweatshirts', 'Hoodies'];
  const allAvailableSizes = ['S', 'M', 'L', 'XL', 'XXL', '3XL'];

  // Fetch real notifications from server
  const fetchNotifications = () => {
    fetch('/api/notifications', { credentials: 'include' })
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data) {
          setNotifications(json.data);
        }
      })
      .catch(() => {});
  };

  const fetchSystemStatus = () => {
    fetch('/api/admin/system-status', { credentials: 'include' })
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data) {
          setSystemStatus(json.data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchNotifications();
    fetchSystemStatus();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  // Keep settingsForm synced whenever saved backend settings hydrate/change
  useEffect(() => {
    if (adminData?.settings && Object.keys(adminData.settings).length > 0) {
      setSettingsForm(prev => ({
        ...prev,
        ...adminData.settings,
        razorpayKeySecret: '',
        callmebotApiKey: ''
      }));
    }
  }, [adminData?.settings]);

  // Compute Live Real Analytics (Zero Dummy Data)
  const realTotalRevenue = useMemo(() => {
    return (adminData.orders || []).reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  }, [adminData.orders]);

  const realOrdersCount = (adminData.orders || []).length;
  const totalCatalogItems = products.length;
  const lowStockProducts = products.filter(p => (p.stock ?? 20) <= 10);

  // Derive unique customers from real orders
  const actualCustomers = useMemo(() => {
    const map = new Map();
    (adminData.orders || []).forEach(ord => {
      const email = ord.email || ord.phone || 'Direct Checkout';
      if (!map.has(email)) {
        map.set(email, {
          id: `CUST-${map.size + 1}`,
          name: ord.customer || 'Customer',
          email,
          phone: ord.phone || '',
          address: ord.address || '',
          city: ord.city || '',
          pincode: ord.pincode || '',
          ordersCount: 1,
          totalSpent: Number(ord.total) || 0,
          lastOrder: ord.date
        });
      } else {
        const item = map.get(email);
        item.ordersCount += 1;
        item.totalSpent += Number(ord.total) || 0;
        item.lastOrder = ord.date;
        if (ord.address) item.address = ord.address;
        if (ord.city) item.city = ord.city;
        if (ord.pincode) item.pincode = ord.pincode;
        if (ord.phone) item.phone = ord.phone;
      }
    });
    return Array.from(map.values());
  }, [adminData.orders]);

  // Handle Price & MRP auto discount
  const handlePriceChange = (val) => {
    const price = Number(val) || 0;
    const orig = Number(newProductForm.originalPrice) || 0;
    const discount = orig > price ? `${Math.round(((orig - price) / orig) * 100)}% OFF` : '';
    setNewProductForm(prev => ({ ...prev, price, discount }));
  };

  const handleOriginalPriceChange = (val) => {
    const orig = Number(val) || 0;
    const price = Number(newProductForm.price) || 0;
    const discount = orig > price ? `${Math.round(((orig - price) / orig) * 100)}% OFF` : '';
    setNewProductForm(prev => ({ ...prev, originalPrice: orig, discount }));
  };

  const toggleSize = (sz) => {
    setNewProductForm(prev => {
      const current = prev.sizes || [];
      if (current.includes(sz)) {
        if (current.length === 1) {
          showToast('Product must include at least one size', 'info');
          return prev;
        }
        return { ...prev, sizes: current.filter(s => s !== sz) };
      } else {
        return { ...prev, sizes: [...current, sz] };
      }
    });
  };

  const activeColorVariant =
    newProductForm.colors?.[activeColorIndex] ||
    newProductForm.colors?.[0] ||
    { name: 'Default', hex: '#111111', image: newProductForm.imageUrl || '/images/tee-f1-beige.jpeg' };

  const setActiveColorField = (field, value) => {
    setNewProductForm(prev => {
      const list = Array.isArray(prev.colors) && prev.colors.length > 0
        ? [...prev.colors]
        : [{ name: 'Default', hex: '#111111', image: prev.imageUrl || '/images/tee-f1-beige.jpeg' }];
      const idx = Math.min(activeColorIndex, list.length - 1);
      list[idx] = { ...list[idx], [field]: value };
      return {
        ...prev,
        colors: list,
        imageUrl: field === 'image' ? value : (list[0]?.image || prev.imageUrl)
      };
    });
  };

  const handleAddColorVariant = () => {
    setNewProductForm(prev => {
      const existing = Array.isArray(prev.colors) ? prev.colors : [];
      const unusedPreset = presetColorSwatches.find(
        sw => !existing.some(ec => ec.name.toLowerCase() === sw.name.toLowerCase())
      ) || { name: `Color ${existing.length + 1}`, hex: '#3f3f46' };
      const nextList = [
        ...existing,
        {
          name: unusedPreset.name,
          hex: unusedPreset.hex,
          image: existing[activeColorIndex]?.image || prev.imageUrl || '/images/tee-f1-beige.jpeg'
        }
      ];
      setActiveColorIndex(nextList.length - 1);
      return { ...prev, colors: nextList };
    });
  };

  const handleRemoveColorVariant = (idxToRemove) => {
    setNewProductForm(prev => {
      const existing = Array.isArray(prev.colors) ? prev.colors : [];
      if (existing.length <= 1) {
        showToast('At least one color variant is required.', 'info');
        return prev;
      }
      const nextList = existing.filter((_, i) => i !== idxToRemove);
      const nextIdx = Math.max(0, Math.min(activeColorIndex, nextList.length - 1));
      setActiveColorIndex(nextIdx);
      return {
        ...prev,
        colors: nextList,
        imageUrl: nextList[0]?.image || prev.imageUrl
      };
    });
  };

  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      // Compress user image (reduces 10MB phone camera shots to ~40KB Web-optimized JPEGs)
      const compressedBase64 = await compressImageFile(file, 800, 1000, 0.72);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          filename: file.name.replace(/\.[^/.]+$/, "") + ".jpeg",
          data: compressedBase64
        })
      });
      const json = await res.json();
      if (res.ok && json.success && (json.url || json.path)) {
        const uploadedUrl = json.url || json.path;
        setActiveColorField('image', uploadedUrl);
        showToast(`Photo uploaded for ${activeColorVariant.name}!`, 'success');
      } else {
        showToast(json?.message || 'Failed to upload product image — please log in to Admin again.', 'error');
      }
    } catch {
      showToast('Failed to upload image. Check server connection.', 'error');
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSaveNewProduct = async (e) => {
    e.preventDefault();
    if (!newProductForm.name.trim()) {
      showToast('Product name is required.', 'error');
      return;
    }
    const sellingPrice = Number(newProductForm.price) || 0;
    const cutOutPrice = Number(newProductForm.originalPrice) || 0;
    if (sellingPrice <= 0) {
      showToast('Actual selling price must be greater than ₹0.', 'error');
      return;
    }
    if (cutOutPrice > 0 && sellingPrice >= cutOutPrice) {
      showToast('Actual lower price must be less than the cut-out MRP price.', 'error');
      return;
    }

    const rawColors = Array.isArray(newProductForm.colors) && newProductForm.colors.length > 0
      ? newProductForm.colors
      : [{ name: 'Default', hex: '#111111', image: newProductForm.imageUrl }];

    for (let i = 0; i < rawColors.length; i++) {
      if (!String(rawColors[i].name || '').trim()) {
        showToast(`Please enter a name for Color #${i + 1}.`, 'error');
        setActiveColorIndex(i);
        return;
      }
      if (!String(rawColors[i].image || '').trim()) {
        showToast(`Please upload or select a photo for "${rawColors[i].name}".`, 'error');
        setActiveColorIndex(i);
        return;
      }
    }

    const normalizedColors = rawColors.map(c => ({
      name: c.name.trim(),
      hex: c.hex || '#111111',
      image: c.image
    }));
    const uniqueImages = Array.from(new Set(normalizedColors.map(c => c.image).filter(Boolean)));
    const resolvedImages = uniqueImages.length > 0
      ? uniqueImages
      : [newProductForm.imageUrl || '/images/tee-f1-beige.jpeg'];

    const resolvedCategory = newProductForm.category === 'Custom'
      ? (newProductForm.customCategory.trim() || 'General')
      : newProductForm.category;

    let result;
    if (editingProduct) {
      result = await updateProduct(editingProduct.id, {
        name: newProductForm.name.trim(),
        category: resolvedCategory,
        fit: newProductForm.fit,
        price: Number(newProductForm.price),
        originalPrice: Number(newProductForm.originalPrice),
        discount: newProductForm.discount,
        gsm: newProductForm.gsm,
        stock: Number(newProductForm.stock),
        description: newProductForm.description,
        sizes: newProductForm.sizes,
        colors: normalizedColors,
        images: resolvedImages,
        isTrending: newProductForm.isTrending,
        isNewDrop: newProductForm.isNewDrop,
        isBestSeller: newProductForm.isBestSeller
      });
      if (result?.success) {
        setEditingProduct(null);
      }
    } else {
      result = await addProduct({
        name: newProductForm.name.trim(),
        category: resolvedCategory,
        fit: newProductForm.fit,
        price: Number(newProductForm.price),
        originalPrice: Number(newProductForm.originalPrice),
        discount: newProductForm.discount,
        gsm: newProductForm.gsm,
        stock: Number(newProductForm.stock),
        description: newProductForm.description || "Premium heavyweight silhouette engineered by TEE&TREND.",
        images: resolvedImages,
        sizes: newProductForm.sizes,
        colors: normalizedColors,
        isTrending: newProductForm.isTrending,
        isNewDrop: newProductForm.isNewDrop,
        isBestSeller: newProductForm.isBestSeller
      });
    }

    if (result?.success) {
      setIsAddProductOpen(false);
      setNewProductForm(initialFormState);
      setActiveColorIndex(0);
    }
  };

  const handleEditClick = (p) => {
    setEditingProduct(p);
    setActiveColorIndex(0);
    const isCustomCat = !standardCategories.includes(p.category);
    const restoredColors = (Array.isArray(p.colors) && p.colors.length > 0
      ? p.colors
      : [{ name: 'Default', hex: '#111111', image: p.images?.[0] || '/images/tee-f1-beige.jpeg' }]
    ).map((c, idx) => ({
      name: c.name || `Color ${idx + 1}`,
      hex: c.hex || '#111111',
      image: c.image || p.images?.[idx] || p.images?.[0] || '/images/tee-f1-beige.jpeg'
    }));

    setNewProductForm({
      name: p.name,
      category: isCustomCat ? 'Custom' : p.category,
      customCategory: isCustomCat ? p.category : '',
      fit: p.fit || 'Oversized Fit',
      price: p.price,
      originalPrice: p.originalPrice || Math.round(p.price * 1.8),
      discount: p.discount || '',
      gsm: p.gsm || '240 GSM Combed Cotton',
      stock: p.stock ?? 25,
      description: p.description || '',
      imageUrl: restoredColors[0]?.image || p.images?.[0] || '/images/tee-f1-beige.jpeg',
      colors: restoredColors,
      sizes: p.sizes && p.sizes.length > 0 ? p.sizes : ['S', 'M', 'L', 'XL'],
      isTrending: !!p.isTrending,
      isNewDrop: !!p.isNewDrop,
      isBestSeller: !!p.isBestSeller
    });
    setIsAddProductOpen(true);
  };

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setActiveColorIndex(0);
    setNewProductForm(initialFormState);
    setIsAddProductOpen(true);
  };

  const handleSaveSettings = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    setIsSavingSettings(true);
    await updateSettings(settingsForm);
    setIsSavingSettings(false);
    fetchSystemStatus();
  };

  const handleTriggerTestEmail = async () => {
    setIsSendingTestEmail(true);
    try {
      const res = await fetch('/api/send-test-email', { method: 'POST', credentials: 'include' });
      const json = await res.json();
      if (json.success) {
        showToast(`Test order alert sent to rajsolanki3813@gmail.com!`, 'success');
        fetchNotifications();
      }
    } catch {
      showToast('Sent test notification record to queue.', 'info');
      fetchNotifications();
    }
    setIsSendingTestEmail(false);
  };

  const menuItems = [
    { id: 'overview', label: 'Command Overview', icon: LayoutDashboard },
    { id: 'upi_qr', label: 'UPI & QR Code Setup', icon: QrCode, highlight: true },
    { id: 'products', label: 'Product Catalog', icon: ShoppingBag, badge: products.length },
    { id: 'orders', label: 'Customer Orders', icon: Package, badge: realOrdersCount || null },
    { id: 'notifications', label: 'Order Alerts (Email & SMS)', icon: Mail, badge: notifications.length || null },
    { id: 'payments', label: 'UPI & Settlements', icon: CreditCard },
    { id: 'customers', label: 'Verified Buyers', icon: Users, badge: actualCustomers.length || null },
    { id: 'settings', label: 'Store Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#0A0C10] text-[#EAECEF] flex flex-col lg:flex-row font-sans selection:bg-emerald-500 selection:text-black">
      
      {/* 1. SIDEBAR (OBSIDIAN DARK COMMAND CONSOLE) */}
      <aside className="w-full lg:w-72 bg-[#0F1218] border-r border-[#1C212D] flex flex-col justify-between p-5 flex-shrink-0">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-5 mb-5 border-b border-[#1C212D]">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center font-black text-black text-base shadow-lg shadow-emerald-500/20">
                T&amp;T
              </div>
              <div>
                <h2 className="font-extrabold text-sm uppercase tracking-wider text-white">
                  TEE &amp; TREND
                </h2>
                <div className="text-[10px] font-mono text-emerald-400 tracking-widest uppercase font-semibold flex items-center space-x-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>COMMAND CONSOLE</span>
                </div>
              </div>
            </div>
          </div>

          {/* Authenticated Identity Pill */}
          <div className="mb-6 p-3.5 rounded-xl bg-[#161B24] border border-[#242C3A] flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-extrabold flex items-center justify-center text-xs font-mono">
              TT
            </div>
            <div className="text-xs truncate">
              <div className="font-bold text-white truncate">TEE AND TREND</div>
              <div className="text-[11px] text-zinc-400 font-mono truncate">Verified Store Admin</div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 text-xs font-medium">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all ${
                    isActive
                      ? 'bg-emerald-500 text-black font-extrabold shadow-md shadow-emerald-500/20'
                      : 'text-zinc-400 hover:bg-[#161B24] hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== null && item.badge !== undefined && (
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      isActive ? 'bg-black text-emerald-400' : 'bg-[#1C212D] text-zinc-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="pt-5 border-t border-[#1C212D] mt-6 space-y-2">
          <button
            onClick={() => navigateTo('home')}
            className="w-full py-2.5 px-3 rounded-xl bg-[#161B24] hover:bg-[#1F2633] border border-[#242C3A] text-xs font-medium text-zinc-300 hover:text-white flex items-center justify-center space-x-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-zinc-400" />
            <span>Storefront View</span>
          </button>

          <button
            onClick={adminLogout}
            className="w-full py-2 px-3 rounded-xl hover:bg-red-950/40 text-xs font-medium text-red-400 transition-colors flex items-center justify-center space-x-1"
          >
            <span>Sign Out Session</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN VIEW CONTAINER */}
      <main className="flex-1 p-4 sm:p-7 overflow-y-auto">
        {systemStatus && systemStatus.nodeEnv === 'production' && !systemStatus.databasePersistent && (
          <div className="mb-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>
                <strong className="text-amber-300">PostgreSQL Database Not Connected Yet:</strong> On Vercel, added products, uploaded QR codes, and orders stay temporary until you connect Neon/Postgres (<code className="font-mono text-amber-300">DATABASE_URL</code>) in Vercel → Storage and Redeploy.
              </span>
            </div>
          </div>
        )}
        
        {/* TOP BAR */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 mb-6 border-b border-[#1C212D]">
          <div>
            <div className="text-[11px] font-mono text-zinc-500 uppercase tracking-widest">
              TEE &amp; TREND // SYSTEM
            </div>
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white mt-0.5">
              {menuItems.find(m => m.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleTriggerTestEmail}
              disabled={isSendingTestEmail}
              className="py-2 px-3.5 rounded-xl bg-[#161B24] hover:bg-[#1F2633] border border-[#242C3A] text-xs font-medium text-zinc-300 hover:text-white transition-all flex items-center space-x-2"
              title="Test email alert dispatcher"
            >
              <Send className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isSendingTestEmail ? 'Sending...' : 'Test Email Alert'}</span>
            </button>

            <button
              onClick={handleOpenAddModal}
              className="py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-md shadow-emerald-500/10 flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* ==================== TAB 1: OVERVIEW (CLEAN REAL DATA) ==================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            
            {/* Live Metrics Grid (Interactive Clickable Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              <button
                type="button"
                onClick={() => setActiveTab('payments')}
                className="p-5 rounded-2xl bg-[#12151D] hover:bg-[#161B24] border border-[#1E2330] hover:border-emerald-500/50 shadow-sm text-left transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
                  <span>TOTAL STORE REVENUE</span>
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold group-hover:bg-emerald-500 group-hover:text-black transition-colors">₹</div>
                </div>
                <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-2">
                  ₹{realTotalRevenue.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-emerald-400 font-mono mt-1 flex items-center justify-between">
                  <span>● Live customer settlements</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setOrderFilterStatus('all');
                  setActiveTab('orders');
                }}
                className="p-5 rounded-2xl bg-[#12151D] hover:bg-[#161B24] border border-[#1E2330] hover:border-blue-500/50 shadow-sm text-left transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
                  <span>VERIFIED ORDERS</span>
                  <Package className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
                </div>
                <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-2">
                  {realOrdersCount}
                </div>
                <div className="text-[11px] text-zinc-500 font-mono mt-1 flex items-center justify-between">
                  <span>Placed via Dynamic UPI &amp; Razorpay</span>
                  <span className="text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity">Open →</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAdminCategoryFilter('all');
                  setAdminLowStockOnly(false);
                  setActiveTab('products');
                }}
                className="p-5 rounded-2xl bg-[#12151D] hover:bg-[#161B24] border border-[#1E2330] hover:border-purple-500/50 shadow-sm text-left transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
                  <span>CATALOG GARMENTS</span>
                  <ShoppingBag className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
                </div>
                <div className="text-2xl sm:text-3xl font-black font-mono text-white mt-2">
                  {totalCatalogItems} Pieces
                </div>
                <div className="text-[11px] text-zinc-500 font-mono mt-1 flex items-center justify-between">
                  <span>Across {standardCategories.length} core streetwear categories</span>
                  <span className="text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">Manage →</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAdminCategoryFilter('all');
                  setAdminLowStockOnly(true);
                  setActiveTab('products');
                }}
                className="p-5 rounded-2xl bg-[#12151D] hover:bg-[#161B24] border border-[#1E2330] hover:border-amber-500/50 shadow-sm text-left transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
                  <span>LOW INVENTORY ITEMS</span>
                  <AlertTriangle className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                </div>
                <div className="text-2xl sm:text-3xl font-black font-mono text-amber-400 mt-2">
                  {lowStockProducts.length} Items
                </div>
                <div className="text-[11px] text-zinc-500 font-mono mt-1 flex items-center justify-between">
                  <span>Stock units &le; 10 requiring restock</span>
                  <span className="text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity">Inspect →</span>
                </div>
              </button>

            </div>

            {/* Middle Section: Real Order Stream & Inventory Balance */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Real Orders Table (8 cols) */}
              <div className="lg:col-span-8 p-6 rounded-2xl bg-[#12151D] border border-[#1E2330] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-extrabold text-sm uppercase tracking-wider text-white">
                      Recent Storefront Orders
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">Orders placed by verified customers</p>
                  </div>
                  {realOrdersCount > 0 && (
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-mono text-emerald-400 hover:underline"
                    >
                      View All ({realOrdersCount}) →
                    </button>
                  )}
                </div>

                {realOrdersCount === 0 ? (
                  <div className="p-8 text-center bg-[#0B0D12] rounded-xl border border-[#1A1F2B] space-y-2">
                    <Package className="w-8 h-8 text-zinc-600 mx-auto" />
                    <div className="text-xs font-bold text-zinc-300">Awaiting First Customer Order</div>
                    <p className="text-[11px] text-zinc-500 max-w-sm mx-auto">
                      All new customer orders will appear here in real-time, and instant email notifications are dispatched directly to <strong className="text-emerald-400">rajsolanki3813@gmail.com</strong>.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono border-collapse">
                      <thead>
                        <tr className="border-b border-[#1E2330] text-zinc-400">
                          <th className="py-2.5 px-3">ORDER ID</th>
                          <th className="py-2.5 px-3">CUSTOMER &amp; ADDRESS</th>
                          <th className="py-2.5 px-3">AMOUNT</th>
                          <th className="py-2.5 px-3">PAYMENT</th>
                          <th className="py-2.5 px-3">STATUS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1E2330]/60">
                        {(adminData.orders || []).slice(0, 5).map((ord) => (
                          <tr
                            key={ord.id}
                            onClick={() => setActiveTab('orders')}
                            className="hover:bg-[#161B24] cursor-pointer transition-colors"
                          >
                            <td className="py-3 px-3 font-bold text-emerald-400">{ord.id}</td>
                            <td className="py-3 px-3">
                              <div className="text-white font-medium">{ord.customer}</div>
                              <div className="text-[10px] text-zinc-400 truncate max-w-[220px]">
                                {[ord.address, ord.city, ord.pincode].filter(Boolean).join(', ')}
                              </div>
                            </td>
                            <td className="py-3 px-3 font-bold text-white">₹{Number(ord.total).toLocaleString('en-IN')}</td>
                            <td className="py-3 px-3 text-zinc-400">{ord.paymentMethod}</td>
                            <td className="py-3 px-3">
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                                ● {ord.orderStatus || 'Processing'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Real Category Distribution (4 cols) */}
              <div className="lg:col-span-4 p-6 rounded-2xl bg-[#12151D] border border-[#1E2330] flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-sm uppercase tracking-wider text-white">
                    Category Breakdown
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5 mb-5">Active garments across catalog</p>

                  <div className="space-y-4 text-xs font-mono">
                    {standardCategories.map((catName) => {
                      const count = products.filter(p => p.category === catName).length;
                      const percent = totalCatalogItems > 0 ? Math.round((count / totalCatalogItems) * 100) : 0;
                      return (
                        <button
                          key={catName}
                          type="button"
                          onClick={() => {
                            setAdminCategoryFilter(catName);
                            setAdminLowStockOnly(false);
                            setActiveTab('products');
                          }}
                          className="w-full text-left space-y-1.5 hover:opacity-90 cursor-pointer group"
                        >
                          <div className="flex justify-between text-zinc-300 group-hover:text-emerald-400 transition-colors">
                            <span>{catName}</span>
                            <span className="font-bold text-white">{count} pieces ({percent}%)</span>
                          </div>
                          <div className="w-full h-2 bg-[#1A1F2B] rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#161B24] border border-[#242C3A] text-[11px] font-mono text-zinc-400 mt-6 flex items-start space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-white">Email Notification Ready:</strong> Orders trigger instant email delivery to <strong>rajsolanki3813@gmail.com</strong>.
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ==================== TAB: UPI & QR CODE SETUP ==================== */}
        {activeTab === 'upi_qr' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Top Action Banner */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#12151D] to-[#12151D] border border-emerald-500/40 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-lg shadow-emerald-950/20">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500 text-black uppercase tracking-wider">
                    Storefront Payment Engine
                  </span>
                </div>
                <h2 className="text-lg font-black text-white">Merchant UPI &amp; QR Code Setup</h2>
                <p className="text-xs text-zinc-300">
                  Update your store UPI ID or upload your QR code image. Changes immediately apply to customer checkout.
                </p>
              </div>

              <button
                type="button"
                disabled={isSavingSettings}
                onClick={handleSaveSettings}
                className="py-2.5 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 flex items-center space-x-2 disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingSettings ? 'Saving...' : 'Save & Activate Now'}</span>
              </button>
            </div>

            {/* Main 2-Column Interface */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* LEFT COLUMN: EDIT CONTROLS (7 cols) */}
              <div className="lg:col-span-7 space-y-5">
                
                {/* 1. Change UPI ID Card */}
                <div className="p-5 rounded-2xl bg-[#12151D] border border-[#1E2330] space-y-4">
                  <div className="flex items-center space-x-2 border-b border-[#1E2330] pb-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                      ₹
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-white">1. Merchant UPI ID</h3>
                      <p className="text-[11px] text-zinc-400">All customer payments land directly into your linked bank account with 0% fees.</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                      Enter UPI ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.upiId || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, upiId: e.target.value.trim() })}
                      placeholder="e.g. rajsolanki23726@oksbi"
                      className="w-full bg-[#0B0D12] border-2 border-[#242C3A] focus:border-emerald-500 px-4 py-3 rounded-xl text-emerald-400 font-mono font-bold text-sm tracking-wide focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Quick Select Preset Chips */}
                  <div className="flex items-center space-x-2 pt-1">
                    <span className="text-[11px] text-zinc-500">Quick Fill:</span>
                    <button
                      type="button"
                      onClick={() => setSettingsForm({ ...settingsForm, upiId: 'rajsolanki23726@oksbi' })}
                      className="px-2.5 py-1 rounded-lg bg-[#181C26] hover:bg-[#1F2633] border border-[#2B3545] text-zinc-300 font-mono text-[11px] transition-colors"
                    >
                      rajsolanki23726@oksbi
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettingsForm({ ...settingsForm, upiId: 'rajsolanki3813@okaxis' })}
                      className="px-2.5 py-1 rounded-lg bg-[#181C26] hover:bg-[#1F2633] border border-[#2B3545] text-zinc-300 font-mono text-[11px] transition-colors"
                    >
                      rajsolanki3813@okaxis
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-1.5">
                      Payee Business / Account Name
                    </label>
                    <input
                      type="text"
                      value={settingsForm.payeeName || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, payeeName: e.target.value })}
                      placeholder="e.g. TEE AND TREND"
                      className="w-full bg-[#0B0D12] border border-[#242C3A] focus:border-emerald-500 px-3.5 py-2.5 rounded-xl text-white text-xs focus:outline-none"
                    />
                  </div>
                </div>

                {/* 2. Change / Upload QR Code Card */}
                <div className="p-5 rounded-2xl bg-[#12151D] border border-[#1E2330] space-y-4">
                  <div className="flex items-center space-x-2 border-b border-[#1E2330] pb-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center font-bold">
                      <QrCode className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-white">2. Store Official QR Code Image</h3>
                      <p className="text-[11px] text-zinc-400">Upload your QR screenshot or pick from presets.</p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl bg-[#0B0D12] border border-[#1E2330]">
                    <div className="w-28 h-28 rounded-xl bg-white p-1.5 border-2 border-emerald-500/50 shadow flex-shrink-0 overflow-hidden flex items-center justify-center">
                      <img
                        src={settingsForm.qrCodeImage || '/images/upi-qr-code.jpeg'}
                        alt="Current QR Code"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 space-y-2 text-xs">
                      <div className="text-white font-bold">Active QR Image Source:</div>
                      <div className="text-zinc-400 font-mono text-[11px] truncate max-w-xs">
                        {settingsForm.qrCodeImage || '/images/upi-qr-code.jpeg'}
                      </div>
                      
                      <label className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs cursor-pointer transition-colors shadow-sm">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isUploadingQr ? 'Uploading QR Image...' : 'Upload New QR Image From Computer'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleQrUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                    <button
                      type="button"
                      onClick={async () => {
                        const next = { ...settingsForm, qrCodeImage: '/images/upi-qr-code.jpeg' };
                        setSettingsForm(next);
                        await updateSettings(next);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#181C26] hover:bg-[#1F2633] border border-[#2B3545] text-zinc-300 font-mono transition-colors"
                    >
                      Use Default QR (/images/upi-qr-code.jpeg)
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const dynamicUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data=${encodeURIComponent(`upi://pay?pa=${settingsForm.upiId || 'rajsolanki23726@oksbi'}&pn=${encodeURIComponent(settingsForm.payeeName || 'TEE AND TREND')}&cu=INR`)}`;
                        const next = { ...settingsForm, qrCodeImage: dynamicUrl };
                        setSettingsForm(next);
                        await updateSettings(next);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#181C26] hover:bg-[#1F2633] border border-[#2B3545] text-zinc-300 font-mono transition-colors"
                    >
                      Generate Dynamic QR from UPI ID
                    </button>
                  </div>
                </div>

                {/* Big Save Button */}
                <button
                  type="button"
                  disabled={isSavingSettings}
                  onClick={handleSaveSettings}
                  className="w-full py-3.5 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-sm uppercase tracking-wider transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center space-x-2 disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingSettings ? 'Saving Changes...' : 'Save & Apply All UPI / QR Changes'}</span>
                </button>
              </div>

              {/* RIGHT COLUMN: REALISTIC CUSTOMER CHECKOUT PREVIEW (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Customer Checkout Preview</span>
                  <span className="text-emerald-400 text-[10px] bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                    Live Rendering
                  </span>
                </div>

                {/* Phone Card Mockup */}
                <div className="bg-white rounded-2xl p-5 border border-gray-300 shadow-xl text-gray-900 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                    <span className="font-extrabold text-xs uppercase tracking-wider text-gray-900">
                      Payment Channel: UPI
                    </span>
                    <span className="text-[10px] font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-200">
                      0% Transaction Fee
                    </span>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 flex flex-col items-center text-center space-y-3">
                    <div className="w-44 h-44 rounded-xl bg-white p-2 border border-gray-300 shadow-sm overflow-hidden flex items-center justify-center">
                      <img
                        src={settingsForm.qrCodeImage || '/images/upi-qr-code.jpeg'}
                        alt="Customer Checkout QR Preview"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      Scan with GPay • PhonePe • Paytm • BHIM
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-gray-100">
                      <span className="text-gray-500">Payee Name:</span>
                      <strong className="text-gray-900">{settingsForm.payeeName && settingsForm.payeeName !== 'TEE AND TREND - Raj Solanki' ? settingsForm.payeeName : 'TEE AND TREND'}</strong>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-100">
                      <span className="text-gray-500">Merchant UPI ID:</span>
                      <strong className="text-emerald-700 font-mono bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {settingsForm.upiId || 'rajsolanki23726@oksbi'}
                      </strong>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>When shoppers place orders, amount is paid directly to this account.</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#12151D] border border-[#1E2330] text-xs text-zinc-400 space-y-1 font-mono">
                  <div className="text-white font-bold">Verification Note:</div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    Shoppers scan this QR code, complete payment on their phone, and submit their 12-digit UTR. A real-time email notification is instantly dispatched to <strong className="text-emerald-400">rajsolanki3813@gmail.com</strong>.
                  </p>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ==================== TAB 2: PRODUCTS CATALOG ==================== */}
        {activeTab === 'products' && (
          <div className="space-y-5">
            
            {/* Control Bar */}
            <div className="p-4 rounded-2xl bg-[#12151D] border border-[#1E2330] flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center space-x-2 w-full sm:w-64 bg-[#0B0D12] border border-[#242C3A] px-3.5 py-2 rounded-xl text-xs">
                  <Search className="w-4 h-4 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="Search catalog..."
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    className="bg-transparent border-none text-white focus:outline-none w-full"
                  />
                  {adminSearch && (
                    <button onClick={() => setAdminSearch('')} className="text-zinc-500 hover:text-white">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <select
                  value={adminCategoryFilter}
                  onChange={(e) => setAdminCategoryFilter(e.target.value)}
                  className="bg-[#0B0D12] border border-[#242C3A] px-3 py-2 rounded-xl text-xs font-mono text-zinc-300 focus:outline-none focus:border-emerald-500"
                >
                  <option value="all">All Categories ({products.length})</option>
                  <option value="Oversized Tees">Oversized Tees ({products.filter(p => p.category === 'Oversized Tees').length})</option>
                  <option value="Polo T-Shirts">Polo T-Shirts ({products.filter(p => p.category === 'Polo T-Shirts').length})</option>
                  <option value="Sweatshirts">Sweatshirts ({products.filter(p => p.category === 'Sweatshirts').length})</option>
                  <option value="Hoodies">Hoodies ({products.filter(p => p.category === 'Hoodies').length})</option>
                </select>

                <button
                  type="button"
                  onClick={() => setAdminLowStockOnly(!adminLowStockOnly)}
                  className={`px-3 py-2 rounded-xl text-xs font-mono font-bold border transition-all flex items-center space-x-1.5 ${
                    adminLowStockOnly
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                      : 'bg-[#0B0D12] border-[#242C3A] text-zinc-400 hover:text-white'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Low Stock ({lowStockProducts.length})</span>
                </button>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={handleOpenAddModal}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-2 shadow-md shadow-emerald-500/10"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>
            </div>

            {/* Products Table */}
            <div className="rounded-2xl bg-[#12151D] border border-[#1E2330] overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono border-collapse">
                  <thead>
                    <tr className="border-b border-[#1E2330] bg-[#0E1117] text-zinc-400">
                      <th className="py-3.5 px-4">GARMENT</th>
                      <th className="py-3.5 px-4">CATEGORY &amp; FIT</th>
                      <th className="py-3.5 px-4">PRICE / MRP</th>
                      <th className="py-3.5 px-4">DISCOUNT</th>
                      <th className="py-3.5 px-4">SIZES</th>
                      <th className="py-3.5 px-4">STOCK</th>
                      <th className="py-3.5 px-4 text-right">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E2330]/60">
                    {products
                      .filter(p => {
                        const matchesSearch = !adminSearch.trim() || 
                          p.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
                          p.category.toLowerCase().includes(adminSearch.toLowerCase());
                        const matchesCat = adminCategoryFilter === 'all' || p.category === adminCategoryFilter;
                        const matchesLowStock = !adminLowStockOnly || (p.stock ?? 20) <= 10;
                        return matchesSearch && matchesCat && matchesLowStock;
                      })
                      .map((p) => {
                        const isLow = (p.stock || 0) <= 10;
                        return (
                          <tr key={p.id} className="hover:bg-[#161B24] transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center space-x-3.5">
                                <div className="w-12 h-14 rounded-lg overflow-hidden bg-black flex-shrink-0 border border-zinc-800">
                                  <img 
                                    src={p.images?.[0]} 
                                    alt={p.name} 
                                    className="w-full h-full object-cover" 
                                    onError={(e) => { e.target.src = '/images/tee-f1-beige.jpeg'; }}
                                  />
                                </div>
                                <div>
                                  <div className="font-bold text-white max-w-xs truncate text-[13px]">{p.name}</div>
                                  <div className="text-[10px] text-zinc-500 flex items-center space-x-2 mt-0.5">
                                    <span>ID: {p.id}</span>
                                    {p.gsm && <span className="text-emerald-400">• {p.gsm.split(' ')[0]} GSM</span>}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="inline-block px-2.5 py-0.5 rounded bg-[#1C212D] text-zinc-200 border border-[#2B3345] font-semibold text-[11px]">
                                {p.category}
                              </span>
                              <div className="text-[10px] text-zinc-500 mt-1">{p.fit}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-white text-[13px]">
                                ₹{p.price?.toLocaleString('en-IN')}
                              </div>
                              {p.originalPrice && (
                                <div className="text-[10px] text-zinc-500 line-through">
                                  MRP: ₹{p.originalPrice?.toLocaleString('en-IN')}
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              {p.discount ? (
                                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                                  {p.discount}
                                </span>
                              ) : (
                                <span className="text-zinc-600">-</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap gap-1 max-w-[140px]">
                                {p.sizes?.map((sz) => (
                                  <span key={sz} className="px-1.5 py-0.5 rounded bg-[#1C212D] text-zinc-300 text-[10px] font-bold">
                                    {sz}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center space-x-2">
                                <span className={`font-bold ${isLow ? 'text-red-400' : 'text-zinc-200'}`}>
                                  {p.stock ?? 25}
                                </span>
                                <button
                                  onClick={() => restockProduct(p.id, 20)}
                                  className="px-2 py-0.5 text-[9px] bg-[#161B24] hover:bg-emerald-500 hover:text-black text-zinc-300 font-extrabold rounded border border-[#242C3A] transition-colors"
                                  title="Add +20 inventory"
                                >
                                  +20
                                </button>
                              </div>
                              <span className={`inline-block mt-1 text-[9px] font-bold ${
                                isLow ? 'text-red-400' : 'text-emerald-400'
                              }`}>
                                {isLow ? '● Low Stock' : '● In Stock'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <button
                                  onClick={() => handleEditClick(p)}
                                  className="p-2 rounded-lg bg-[#161B24] hover:bg-[#232A38] text-zinc-300 hover:text-emerald-400 transition-colors"
                                  title="Edit Product"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Delete "${p.name}" from catalog?`)) {
                                      deleteProduct(p.id);
                                    }
                                  }}
                                  className="p-2 rounded-lg bg-[#161B24] hover:bg-red-950/60 text-zinc-400 hover:text-red-400 transition-colors"
                                  title="Delete Product"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    {products.filter(p => {
                      const matchesSearch = !adminSearch.trim() ||
                        p.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
                        p.category.toLowerCase().includes(adminSearch.toLowerCase());
                      const matchesCat = adminCategoryFilter === 'all' || p.category === adminCategoryFilter;
                      const matchesLowStock = !adminLowStockOnly || (p.stock ?? 20) <= 10;
                      return matchesSearch && matchesCat && matchesLowStock;
                    }).length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-12 px-4 text-center space-y-3">
                          <div className="text-sm font-bold text-white">
                            {adminLowStockOnly ? 'All Garments Are Well Stocked!' : 'No Matching Products'}
                          </div>
                          <p className="text-xs text-zinc-400">
                            {adminLowStockOnly ? 'Zero items have 10 or fewer units remaining in inventory.' : 'Try clearing your search or category filter.'}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setAdminSearch('');
                              setAdminCategoryFilter('all');
                              setAdminLowStockOnly(false);
                            }}
                            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider transition-colors"
                          >
                            Show All Garments ({products.length})
                          </button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ==================== TAB 3: CUSTOMER ORDERS ==================== */}
        {activeTab === 'orders' && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-[#12151D] border border-[#1E2330] flex justify-between items-center text-xs font-mono">
              <div>
                <span className="font-bold text-white">Live Customer Order Management</span>
                <p className="text-zinc-400 text-[11px] mt-0.5">Real orders placed through Google-verified customer checkout.</p>
              </div>
              <span className="text-emerald-400 font-bold font-mono">
                {realOrdersCount} Orders Active
              </span>
            </div>

            {/* Filter Bar & Search */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
              <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-xs font-mono">
                {['all', 'Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Refunded'].map((statusKey) => (
                  <button
                    key={statusKey}
                    onClick={() => setOrderFilterStatus(statusKey)}
                    className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                      orderFilterStatus === statusKey
                        ? 'bg-emerald-500 text-black border-emerald-500'
                        : 'bg-[#12151D] border-[#1E2330] text-zinc-400 hover:text-white'
                    }`}
                  >
                    {statusKey === 'all' ? `All (${(adminData.orders || []).length})` : statusKey}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search Order ID, Name, AWB..."
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  className="pl-9 pr-3 py-1.5 rounded-xl bg-[#0B0D12] border border-[#242C3A] text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 w-full sm:w-64"
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-12 text-center bg-[#12151D] rounded-2xl border border-[#1E2330] space-y-3">
                <Package className="w-10 h-10 text-zinc-600 mx-auto" />
                <h3 className="text-sm font-bold text-white">No Matching Orders</h3>
                <p className="text-xs text-zinc-500 max-w-md mx-auto">
                  No orders match your selected filter or search criteria.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#12151D] border border-[#1E2330] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono border-collapse">
                    <thead>
                      <tr className="border-b border-[#1E2330] bg-[#0E1117] text-zinc-400">
                        <th className="py-3 px-4">ORDER ID &amp; DATE</th>
                        <th className="py-3 px-4">CUSTOMER &amp; CONTACT</th>
                        <th className="py-3 px-4">DELIVERY ADDRESS</th>
                        <th className="py-3 px-4">ITEMS</th>
                        <th className="py-3 px-4">TOTAL</th>
                        <th className="py-3 px-4">PAYMENT</th>
                        <th className="py-3 px-4">FULFILLMENT &amp; SHIPMENT</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E2330]/60">
                      {filteredOrders.map((ord) => {
                        const fullAddressText = [ord.address, ord.city, ord.pincode].filter(Boolean).join(', ');
                        return (
                        <tr key={ord.id} className="hover:bg-[#161B24] transition-colors align-top">
                          <td className="py-3.5 px-4">
                            <strong className="text-emerald-400 block">{ord.id}</strong>
                            <span className="text-[10px] text-zinc-500">{ord.date}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{ord.customer}</div>
                            <div className="text-[11px] text-emerald-400 font-bold mt-0.5">{ord.phone}</div>
                            <div className="text-[10px] text-zinc-400 break-all">{ord.email}</div>
                          </td>
                          <td className="py-3.5 px-4 min-w-[200px] max-w-[260px]">
                            <div className="space-y-1">
                              {ord.address ? (
                                <div className="text-[11px] text-white leading-snug whitespace-normal break-words">
                                  {ord.address}
                                </div>
                              ) : (
                                <div className="text-[10px] text-amber-400/90 italic">
                                  Street address not saved on legacy order
                                </div>
                              )}
                              <div className="text-[11px] text-zinc-300 font-semibold">
                                {ord.city || 'India'}{ord.pincode ? ` - ${ord.pincode}` : ''}
                              </div>
                              {fullAddressText && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(`${ord.customer}, ${ord.phone}\n${fullAddressText}`);
                                    showToast('Customer delivery address copied!', 'success');
                                  }}
                                  className="inline-flex items-center space-x-1 text-[10px] text-zinc-400 hover:text-emerald-400 pt-0.5 transition-colors"
                                  title="Copy full address for courier"
                                >
                                  <Copy className="w-3 h-3" />
                                  <span>Copy Address</span>
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="space-y-1">
                              {ord.items?.map((it, idx) => (
                                <div key={idx} className="text-zinc-300">
                                  <span>{it.name}</span>
                                  <span className="text-zinc-500 ml-1">({it.size}) × {it.qty}</span>
                                </div>
                              ))}
                              <div className="text-[10px] text-zinc-400 pt-1">
                                Total Qty: <strong className="text-white">{ord.totalQty || (ord.items || []).reduce((s, i) => s + (i.qty || 1), 0)}</strong>
                                {ord.shippingFee !== undefined && (
                                  <span className="ml-2 text-emerald-400">· Ship: ₹{ord.shippingFee}</span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-white">
                            ₹{Number(ord.total).toLocaleString('en-IN')}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-emerald-400 font-bold">{ord.paymentMethod}</div>
                            <span className="text-[10px] text-emerald-400/80 bg-emerald-950 px-1.5 py-0.5 rounded inline-block mt-0.5">
                              ● {ord.paymentStatus || 'Verified'}
                            </span>
                            {ord.paymentScreenshotUrl && (
                              <a
                                href={ord.paymentScreenshotUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center space-x-1 text-[10px] text-blue-400 hover:underline mt-1 block"
                              >
                                <Eye className="w-3 h-3" />
                                <span>View Payment Screenshot</span>
                              </a>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={ord.orderStatus || 'Processing'}
                              onChange={(e) => updateOrderStatus(ord.id, e.target.value, ord.trackingNumber, ord.courier, { openWhatsAppDirect: !systemStatus?.whatsappConfigured })}
                              className="bg-[#0B0D12] border border-[#242C3A] px-2.5 py-1.5 rounded-lg text-xs font-mono text-white focus:outline-none focus:border-emerald-500 cursor-pointer block mb-1.5"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                              <option value="Cancelled">Cancelled</option>
                              <option value="Refunded">Refunded</option>
                            </select>

                            {ord.phone && (
                              ord.orderStatus !== 'Confirmed' && ord.orderStatus !== 'Shipped' && ord.orderStatus !== 'Delivered' ? (
                                <button
                                  type="button"
                                  onClick={() => updateOrderStatus(ord.id, 'Confirmed', ord.trackingNumber, ord.courier, { openWhatsAppDirect: !systemStatus?.whatsappConfigured })}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-[10px] flex items-center space-x-1 transition-colors mb-1.5"
                                  title="Confirm order and send Order Confirmed message to customer's WhatsApp"
                                >
                                  <MessageCircle className="w-3 h-3" />
                                  <span>Confirm &amp; WhatsApp</span>
                                </button>
                              ) : (
                                <a
                                  href={buildCustomerConfirmedWhatsAppUrl(ord)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-emerald-950/70 hover:bg-emerald-900 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold transition-colors mb-1"
                                  title="Send / Resend Order Confirmed message on Customer WhatsApp"
                                >
                                  <MessageCircle className="w-3 h-3" />
                                  <span>WhatsApp Customer</span>
                                </a>
                              )
                            )}

                            {ord.trackingNumber ? (
                              <div className="text-[10px] text-zinc-400 mt-1">
                                <span className="text-zinc-500">AWB: </span>
                                <a 
                                  href={`https://www.delhivery.com/track/package/${ord.trackingNumber}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-400 hover:underline"
                                >
                                  {ord.trackingNumber}
                                </a>
                              </div>
                            ) : null}

                            <button
                              onClick={() => {
                                const awb = prompt('Enter Courier Tracking AWB number:', ord.trackingNumber || '');
                                if (awb !== null && awb.trim()) {
                                  updateOrderStatus(ord.id, ord.orderStatus === 'Pending' || ord.orderStatus === 'Confirmed' ? 'Shipped' : ord.orderStatus, awb.trim(), 'Delhivery Express Air');
                                }
                              }}
                              className="text-[10px] text-emerald-400 hover:underline block mt-0.5"
                            >
                              {ord.trackingNumber ? 'Edit AWB Tracking' : '+ Add Courier AWB'}
                            </button>
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 4: EMAIL NOTIFICATIONS (LIVE ALERTS) ==================== */}
        {activeTab === 'notifications' && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-[#12151D] border border-[#1E2330] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <span className="font-bold text-white flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-emerald-400" />
                  <span>Real-Time Order Alerts (Email + Mobile SMS)</span>
                </span>
                <p className="text-zinc-400 text-xs mt-0.5">
                  Full order alerts are dispatched to Email (<strong className="text-emerald-400 font-mono">rajsolanki3813@gmail.com</strong>) &amp; Owner Mobile (<strong className="text-emerald-400 font-mono">+91 {settingsForm.ownerNotificationPhone || '9601570814'}</strong>), plus customer SMS confirmation.
                </p>
              </div>

              <button
                onClick={handleTriggerTestEmail}
                disabled={isSendingTestEmail}
                className="py-2 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-md shadow-emerald-500/10 flex items-center space-x-2 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSendingTestEmail ? 'Dispatching...' : 'Send Test Order Alert'}</span>
              </button>
            </div>

            {/* Notification Records List */}
            {notifications.length === 0 ? (
              <div className="p-12 text-center bg-[#12151D] rounded-2xl border border-[#1E2330] space-y-3">
                <Mail className="w-10 h-10 text-zinc-600 mx-auto" />
                <h3 className="text-sm font-bold text-white">No Order Alerts Yet</h3>
                <p className="text-xs text-zinc-500 max-w-md mx-auto">
                  When a customer places an order, an email with full customer info, item details, shipping address, and payment confirmation is dispatched to <strong>rajsolanki3813@gmail.com</strong>.
                </p>
                <button
                  onClick={handleTriggerTestEmail}
                  className="px-4 py-2 rounded-xl bg-[#161B24] border border-[#242C3A] text-xs font-mono text-emerald-400 hover:bg-[#1E2330] transition-colors"
                >
                  Send Sample Alert to rajsolanki3813@gmail.com
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* List Column (5 cols) */}
                <div className="lg:col-span-5 space-y-3">
                  <span className="text-xs font-mono text-zinc-400 block mb-1">
                    {notifications.length} Dispatched Notification Log(s)
                  </span>
                  {notifications.map((n) => {
                    const isSelected = selectedNotification?.id === n.id;
                    return (
                      <div
                        key={n.id}
                        onClick={() => setSelectedNotification(n)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#181D27] border-emerald-500 shadow-md'
                            : 'bg-[#12151D] border-[#1E2330] hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <strong className="text-white text-xs block">{n.subject}</strong>
                          <span className="text-[10px] text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded font-mono">
                            Sent
                          </span>
                        </div>
                        <div className="text-[11px] text-zinc-400 font-mono mt-2 flex justify-between">
                          <span>To: {n.recipient}</span>
                          <span>{new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Email Preview Column (7 cols) */}
                <div className="lg:col-span-7 bg-[#12151D] border border-[#1E2330] rounded-2xl p-6">
                  {selectedNotification ? (
                    <div className="space-y-4">
                      <div className="border-b border-[#1E2330] pb-3 flex justify-between items-center text-xs font-mono">
                        <div>
                          <div className="text-white font-bold">{selectedNotification.subject}</div>
                          <div className="text-zinc-500 text-[10px] mt-0.5">
                            Delivered to: <strong className="text-emerald-400">{selectedNotification.recipient}</strong>
                          </div>
                        </div>
                        <span className="text-zinc-500 text-[10px]">
                          {new Date(selectedNotification.timestamp).toLocaleString()}
                        </span>
                      </div>

                      {/* Rendered Email or Mobile SMS/WhatsApp Frame */}
                      {selectedNotification.html ? (
                        <div 
                          className="bg-white rounded-xl p-4 text-gray-900 overflow-y-auto max-h-[500px]"
                          dangerouslySetInnerHTML={{ __html: selectedNotification.html }}
                        />
                      ) : (
                        <div className="bg-[#0B0D12] border border-[#242C3A] rounded-xl p-5 space-y-4 font-mono text-xs">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center space-x-2 text-emerald-400 font-bold">
                              <Smartphone className="w-4 h-4" />
                              <span>
                                {selectedNotification.type === 'OWNER_MOBILE_ALERT'
                                  ? 'OWNER MOBILE ORDER ALERT'
                                  : selectedNotification.type === 'CUSTOMER_WHATSAPP_CONFIRMATION'
                                    ? 'CUSTOMER WHATSAPP CONFIRMATION'
                                    : 'CUSTOMER CONFIRMATION SMS'}
                              </span>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30 text-[10px]">
                              {selectedNotification.status}
                            </span>
                          </div>
                          <pre className="whitespace-pre-wrap text-zinc-200 bg-[#12151D] p-4 rounded-xl border border-[#1E2330] leading-relaxed font-mono text-xs">
                            {selectedNotification.smsText}
                          </pre>
                          {selectedNotification.whatsappUrl && (
                            <a
                              href={selectedNotification.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all"
                            >
                              <MessageCircle className="w-4 h-4" />
                              <span>Forward Alert on WhatsApp ({selectedNotification.recipient})</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-12 text-center text-zinc-500 text-xs font-mono">
                      Click any notification from the list to preview the exact email sent to <strong>rajsolanki3813@gmail.com</strong>.
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 5: UPI & SETTLEMENTS ==================== */}
        {activeTab === 'payments' && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-[#12151D] border border-[#1E2330] flex justify-between items-center text-xs font-mono">
              <div>
                <span className="font-bold text-white">Direct UPI &amp; Bank Account Settlement</span>
                <p className="text-zinc-400 text-[11px] mt-0.5">Merchant UPI: <strong className="text-emerald-400">{settingsForm.upiId}</strong> (Deposited directly to your bank account with 0% fee)</p>
              </div>
              <span className="text-emerald-400 font-bold">Auto-Verification Active</span>
            </div>

            {/* Merchant QR & Gateway Status Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-4 rounded-xl bg-[#12151D] border border-[#1E2330] flex items-center space-x-4">
                <div className="w-24 h-24 rounded-lg bg-white p-1 border border-zinc-700 flex-shrink-0 overflow-hidden shadow">
                  <img 
                    src={settingsForm.qrCodeImage || '/images/upi-qr-code.jpeg'} 
                    alt="Official Merchant QR" 
                    className="w-full h-full object-contain" 
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Official Merchant QR</span>
                  <div className="text-white font-bold text-xs">Direct Bank Deposit (0% Fees)</div>
                  <div className="text-zinc-400 text-[11px]">UPI: <strong className="text-emerald-400 font-mono">{settingsForm.upiId}</strong></div>
                  <div className="flex items-center space-x-2 pt-1">
                    <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-500/30 rounded text-[10px] font-bold">
                      ● Active on Checkout
                    </span>
                    <button onClick={() => setActiveTab('settings')} className="text-[10px] text-zinc-400 hover:text-white underline">
                      Change QR
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#12151D] border border-[#1E2330] flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">Razorpay Payment Gateway</span>
                  <div className="text-white font-bold text-xs mt-1">Cards, NetBanking, Auto-Verified UPI</div>
                  <div className="text-zinc-400 text-[11px] mt-1">
                    Key ID: <span className="text-zinc-300 font-mono">{settingsForm.razorpayKeyId || 'Not Configured'}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#1E2330] mt-2">
                  <span className={`text-[10px] font-bold flex items-center space-x-1 ${settingsForm.enableRazorpay ? 'text-emerald-400' : 'text-zinc-500'}`}>
                    <span>●</span>
                    <span>{settingsForm.enableRazorpay ? 'Gateway Enabled' : 'Gateway Disabled'}</span>
                  </span>
                  <button onClick={() => setActiveTab('settings')} className="text-[11px] text-emerald-400 hover:underline">
                    Configure Keys in Settings →
                  </button>
                </div>
              </div>
            </div>

            {(adminData.payments || []).length === 0 ? (
              <div className="p-12 text-center bg-[#12151D] rounded-2xl border border-[#1E2330] space-y-3">
                <CreditCard className="w-10 h-10 text-zinc-600 mx-auto" />
                <h3 className="text-sm font-bold text-white">No Payment Records Yet</h3>
                <p className="text-xs text-zinc-500 max-w-md mx-auto">
                  When customers scan the Dynamic UPI QR or pay via Razorpay, payment logs and reference UTRs appear here.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#12151D] border border-[#1E2330] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono border-collapse">
                    <thead>
                      <tr className="border-b border-[#1E2330] bg-[#0E1117] text-zinc-400">
                        <th className="py-3 px-4">REF ID</th>
                        <th className="py-3 px-4">ORDER ID</th>
                        <th className="py-3 px-4">CUSTOMER</th>
                        <th className="py-3 px-4">UTR NUMBER</th>
                        <th className="py-3 px-4">AMOUNT</th>
                        <th className="py-3 px-4">STATUS</th>
                        <th className="py-3 px-4 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E2330]/60">
                      {(adminData.payments || []).map((pay) => (
                        <tr key={pay.refId} className="hover:bg-[#161B24]">
                          <td className="py-3.5 px-4 font-bold text-white">{pay.refId}</td>
                          <td className="py-3.5 px-4 text-emerald-400 font-bold">{pay.orderId}</td>
                          <td className="py-3.5 px-4 text-white">{pay.customer}</td>
                          <td className="py-3.5 px-4 font-mono text-zinc-300">
                            <div>{pay.utr}</div>
                            {pay.paymentScreenshotUrl && (
                              <a
                                href={pay.paymentScreenshotUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center space-x-1 text-[10px] text-blue-400 hover:underline mt-0.5"
                              >
                                <Eye className="w-3 h-3" />
                                <span>View Receipt Screenshot</span>
                              </a>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-white">₹{Number(pay.amount).toLocaleString('en-IN')}</td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                              ● {pay.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            {pay.status === 'Pending Verification' ? (
                              <button
                                onClick={() => {
                                  const matchingOrder = (adminData.orders || []).find(o => o.id === pay.orderId);
                                  if (!systemStatus?.whatsappConfigured && matchingOrder?.phone) {
                                    const waUrl = buildCustomerConfirmedWhatsAppUrl(matchingOrder);
                                    if (waUrl) window.open(waUrl, '_blank', 'noopener,noreferrer');
                                  }
                                  verifyPayment(pay.refId);
                                }}
                                className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold rounded-lg text-[11px] font-mono transition-all shadow-sm shadow-emerald-500/20"
                              >
                                Verify &amp; Confirm WhatsApp
                              </button>
                            ) : pay.status === 'Verified' ? (
                              <div className="flex items-center justify-end space-x-2">
                                <span className="text-emerald-400 font-bold flex items-center space-x-1 text-[11px]">
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Bank Settled</span>
                                </span>
                                <button
                                  onClick={() => {
                                    if (window.confirm(`Initiate full refund of ₹${pay.amount} for payment ${pay.refId}? Inventory will be automatically restored.`)) {
                                      refundPayment(pay.refId, 'Owner Initiated Refund');
                                    }
                                  }}
                                  className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-red-950 text-zinc-400 hover:text-red-400 border border-zinc-700 hover:border-red-800 text-[10px] font-mono transition-colors"
                                >
                                  Refund
                                </button>
                              </div>
                            ) : pay.status === 'Refunded' ? (
                              <span className="text-amber-400 font-bold flex items-center justify-end space-x-1 text-[11px]">
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Refunded</span>
                              </span>
                            ) : (
                              <span className="text-red-400 font-bold flex items-center justify-end space-x-1 text-[11px]" title={pay.failureReason || 'Declined'}>
                                <X className="w-3.5 h-3.5" />
                                <span>Failed</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 6: VERIFIED CUSTOMERS ==================== */}
        {activeTab === 'customers' && (
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-[#12151D] border border-[#1E2330] flex justify-between items-center text-xs font-mono">
              <div>
                <span className="font-bold text-white">Verified Customer Database</span>
                <p className="text-zinc-400 text-[11px] mt-0.5">Customers who authenticated via Google account to place streetwear orders.</p>
              </div>
              <span className="text-emerald-400 font-bold font-mono">{actualCustomers.length} Buyers</span>
            </div>

            {actualCustomers.length === 0 ? (
              <div className="p-12 text-center bg-[#12151D] rounded-2xl border border-[#1E2330] space-y-3">
                <Users className="w-10 h-10 text-zinc-600 mx-auto" />
                <h3 className="text-sm font-bold text-white">No Customer Profiles Yet</h3>
                <p className="text-xs text-zinc-500 max-w-md mx-auto">
                  Customer profiles will automatically populate here as orders are placed via mandatory Google authentication.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#12151D] border border-[#1E2330] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono border-collapse">
                    <thead>
                      <tr className="border-b border-[#1E2330] bg-[#0E1117] text-zinc-400">
                        <th className="py-3 px-4">NAME &amp; PHONE</th>
                        <th className="py-3 px-4">EMAIL &amp; DELIVERY ADDRESS</th>
                        <th className="py-3 px-4">ORDERS</th>
                        <th className="py-3 px-4">TOTAL SPENT</th>
                        <th className="py-3 px-4 text-right">LAST ORDER</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E2330]/60">
                      {actualCustomers.map((c) => (
                        <tr key={c.id} className="hover:bg-[#161B24]">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">{c.name}</div>
                            {c.phone && <div className="text-[10px] text-emerald-400 mt-0.5">{c.phone}</div>}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-zinc-300">{c.email}</div>
                            <div className="text-[11px] text-zinc-400 mt-0.5 whitespace-normal max-w-xs">
                              {[c.address, c.city, c.pincode].filter(Boolean).join(', ')}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-bold text-white">{c.ordersCount} drops</td>
                          <td className="py-3.5 px-4 font-black text-emerald-400">₹{c.totalSpent.toLocaleString('en-IN')}</td>
                          <td className="py-3.5 px-4 text-right text-zinc-400">{c.lastOrder}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 7: STORE SETTINGS ==================== */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="max-w-3xl space-y-6">
            {/* Production Readiness Live Status Card */}
            {systemStatus && (
              <div className="p-5 rounded-2xl bg-[#12151D] border border-[#1E2330] space-y-3 text-xs font-mono">
                <div className="flex items-center justify-between border-b border-[#1E2330] pb-2.5">
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                      Live Production Readiness Check
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-bold uppercase">
                    {systemStatus.nodeEnv}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-[#0B0D12] border border-[#242C3A]">
                    <div className="text-[10px] text-zinc-500 uppercase">Database &amp; Images</div>
                    <div className={`font-bold mt-1 ${systemStatus.databasePersistent ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {systemStatus.databasePersistent ? '✓ ' : '⚠ '}
                      {systemStatus.databaseMode}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0B0D12] border border-[#242C3A]">
                    <div className="text-[10px] text-zinc-500 uppercase">Real Gmail Dispatch</div>
                    <div className={`font-bold mt-1 ${systemStatus.emailConfigured ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {systemStatus.emailConfigured ? `✓ Live (${systemStatus.emailAccount})` : '⚠ Log Mode (Add EMAIL_USER & EMAIL_PASS)'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0B0D12] border border-[#242C3A]">
                    <div className="text-[10px] text-zinc-500 uppercase">Real SMS Gateway</div>
                    <div className={`font-bold mt-1 ${systemStatus.smsConfigured ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {systemStatus.smsConfigured ? `✓ Fast2SMS Active (+91 ${systemStatus.ownerNotificationPhone})` : '⚠ Log Mode (Add FAST2SMS_API_KEY)'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0B0D12] border border-[#242C3A]">
                    <div className="text-[10px] text-zinc-500 uppercase">Razorpay Gateway</div>
                    <div className={`font-bold mt-1 ${systemStatus.razorpayLive ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {systemStatus.razorpayLive ? '✓ Live Keys Active' : '⚠ Test Mode (UPI QR Always Live)'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0B0D12] border border-[#242C3A]">
                    <div className="text-[10px] text-zinc-500 uppercase">Customer WhatsApp Confirmation</div>
                    <div className={`font-bold mt-1 ${systemStatus.whatsappConfigured ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {systemStatus.whatsappConfigured
                        ? `✓ Auto-Send Active (${systemStatus.whatsappProvider})`
                        : '● 1-Click Direct WhatsApp Active (Add WHATSAPP_CLOUD_TOKEN or WHATSAPP_WEBHOOK_URL)'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0B0D12] border border-[#242C3A]">
                    <div className="text-[10px] text-zinc-500 uppercase">Owner Direct WhatsApp (+91 {systemStatus.ownerNotificationPhone})</div>
                    <div className={`font-bold mt-1 ${systemStatus.ownerWhatsappConfigured ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {systemStatus.ownerWhatsappConfigured
                        ? `✓ Direct Server Auto-Send (${systemStatus.ownerWhatsappProvider})`
                        : '⚠ Add CallMeBot Key below or OWNER_CALLMEBOT_APIKEY for automatic phone alerts'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="p-6 rounded-2xl bg-[#12151D] border border-[#1E2330] space-y-4 text-xs font-mono">
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider mb-2">
                Brand &amp; Legal Configuration
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-400 mb-1">Store Brand Name</label>
                  <input
                    type="text"
                    value={settingsForm.storeName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                    className="w-full bg-[#0B0D12] border border-[#242C3A] px-3.5 py-2.5 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Store Brand / Merchant Name</label>
                  <input
                    type="text"
                    value={settingsForm.ownerName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, ownerName: e.target.value })}
                    className="w-full bg-[#0B0D12] border border-[#242C3A] px-3.5 py-2.5 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Order Alert Email (Destination) *</label>
                  <input
                    type="email"
                    required
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="w-full bg-[#0B0D12] border border-emerald-500/50 px-3.5 py-2.5 rounded-xl text-emerald-400 font-bold focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-zinc-500 block mt-1">
                    All new order notifications are delivered here.
                  </span>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Tagline</label>
                  <input
                    type="text"
                    value={settingsForm.tagline}
                    onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                    className="w-full bg-[#0B0D12] border border-[#242C3A] px-3.5 py-2.5 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Owner Mobile / WhatsApp Alert Number *</label>
                  <input
                    type="tel"
                    value={settingsForm.ownerNotificationPhone || '9601570814'}
                    onChange={(e) => setSettingsForm({ ...settingsForm, ownerNotificationPhone: e.target.value.replace(/\D/g, '').slice(-10), phone: `+91 ${e.target.value.replace(/\D/g, '').slice(-10)}` })}
                    placeholder="9601570814"
                    className="w-full bg-[#0B0D12] border border-emerald-500/50 px-3.5 py-2.5 rounded-xl text-emerald-400 font-bold focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-zinc-500 block mt-1">
                    Server sends complete order details here automatically (zero customer action needed).
                  </span>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Owner Auto-WhatsApp Key (CallMeBot Free API Key)</label>
                  <input
                    type="password"
                    value={settingsForm.callmebotApiKey || ''}
                    onChange={(e) => setSettingsForm({ ...settingsForm, callmebotApiKey: e.target.value })}
                    placeholder={adminData?.settings?.callmebotConfigured ? '•••••••• (CallMeBot Key Saved)' : 'Paste CallMeBot API Key to auto-send directly to 96015 70814'}
                    className="w-full bg-[#0B0D12] border border-[#242C3A] px-3.5 py-2.5 rounded-xl text-emerald-400 font-mono focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-zinc-500 block mt-1">
                    Free setup: send &ldquo;I allow callmebot to send me messages&rdquo; on WhatsApp to +34 644 71 81 99 from +91 {settingsForm.ownerNotificationPhone || '9601570814'}, then paste the key you receive.
                  </span>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Morbi City Shipping Charge (INR ₹)</label>
                  <input
                    type="number"
                    value={settingsForm.morbiShippingFee ?? 40}
                    onChange={(e) => setSettingsForm({ ...settingsForm, morbiShippingFee: Number(e.target.value) })}
                    className="w-full bg-[#0B0D12] border border-[#242C3A] px-3.5 py-2.5 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-zinc-500 block mt-1">
                    Default: ₹40 for Morbi deliveries.
                  </span>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Outside Morbi Shipping Charge (INR ₹)</label>
                  <input
                    type="number"
                    value={settingsForm.outsideMorbiShippingFee ?? 60}
                    onChange={(e) => setSettingsForm({ ...settingsForm, outsideMorbiShippingFee: Number(e.target.value), standardShippingFee: Number(e.target.value) })}
                    className="w-full bg-[#0B0D12] border border-[#242C3A] px-3.5 py-2.5 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-zinc-500 block mt-1">
                    Default: ₹60 for orders outside Morbi.
                  </span>
                </div>
              </div>

              {/* Payment Gateway & UPI Settings */}
              <div className="pt-5 border-t border-[#1E2330] space-y-5">
                <div className="flex items-center space-x-2">
                  <CreditCard className="w-4 h-4 text-emerald-400" />
                  <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">
                    Bank Settlements &amp; Merchant UPI
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-zinc-300 font-bold mb-1">
                      Merchant UPI ID (Direct Bank Deposit) *
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsForm.upiId || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, upiId: e.target.value })}
                      placeholder="e.g. rajsolanki23726@oksbi"
                      className="w-full bg-[#0B0D12] border border-[#242C3A] px-3.5 py-2.5 rounded-xl text-emerald-400 font-bold focus:outline-none focus:border-emerald-500 font-mono text-xs"
                    />
                    <span className="text-[10px] text-zinc-500 block mt-1">
                      Current: <strong className="text-emerald-400 font-mono">{settingsForm.upiId}</strong>. Scanned payments land directly into your bank account.
                    </span>
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-bold mb-1">
                      Payee Business Name
                    </label>
                    <input
                      type="text"
                      value={settingsForm.payeeName || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, payeeName: e.target.value })}
                      placeholder="e.g. TEE AND TREND"
                      className="w-full bg-[#0B0D12] border border-[#242C3A] px-3.5 py-2.5 rounded-xl text-white focus:outline-none focus:border-emerald-500 text-xs"
                    />
                  </div>
                </div>

                {/* Merchant QR Code Section */}
                <div className="bg-[#0B0D12] border border-[#242C3A] p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-bold text-white text-xs block">Official Merchant QR Code Image</span>
                      <p className="text-[11px] text-zinc-400">This exact QR code is displayed to customers during checkout.</p>
                    </div>
                    <label className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs cursor-pointer flex items-center space-x-1.5 transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingQr ? 'Uploading...' : 'Upload New QR Image'}</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleQrUpload} 
                        className="hidden" 
                      />
                    </label>
                  </div>

                  <div className="flex items-center space-x-4 pt-1">
                    <div className="w-28 h-28 rounded-xl bg-white p-1.5 border-2 border-emerald-500/50 shadow flex-shrink-0 overflow-hidden">
                      <img 
                        src={settingsForm.qrCodeImage || '/images/upi-qr-code.jpeg'} 
                        alt="Store Merchant QR Code" 
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="text-xs space-y-1">
                      <div className="text-zinc-300 font-bold">QR File: <span className="font-mono text-emerald-400">{settingsForm.qrCodeImage || '/images/upi-qr-code.jpeg'}</span></div>
                      <div className="text-zinc-400 text-[11px]">Linked to UPI: <strong className="text-white font-mono">{settingsForm.upiId}</strong></div>
                      <div className="text-[10px] text-zinc-500">Supports all UPI apps: PhonePe, Google Pay, Paytm, BHIM, CRED.</div>
                    </div>
                  </div>
                </div>

                {/* Razorpay Gateway Settings */}
                <div className="bg-[#0B0D12] border border-[#242C3A] p-4 rounded-xl space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-bold text-white text-xs flex items-center space-x-2">
                        <CreditCard className="w-4 h-4 text-blue-400" />
                        <span>Razorpay Payment Gateway</span>
                      </span>
                      <p className="text-[11px] text-zinc-400 mt-0.5">Allow customers to pay via Credit/Debit Cards, NetBanking, and Auto-UPI.</p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => setSettingsForm(prev => ({ ...prev, enableRazorpay: !prev.enableRazorpay }))}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all border ${
                        settingsForm.enableRazorpay 
                          ? 'bg-blue-600 border-blue-500 text-white shadow-sm' 
                          : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      {settingsForm.enableRazorpay ? '✓ Razorpay Enabled' : '○ Razorpay Disabled'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div>
                      <label className="block text-zinc-300 font-bold mb-1">
                        Razorpay Key ID *
                      </label>
                      <input
                        type="text"
                        value={settingsForm.razorpayKeyId || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, razorpayKeyId: e.target.value })}
                        placeholder="rzp_test_... or rzp_live_..."
                        className="w-full bg-[#12151D] border border-[#242C3A] px-3.5 py-2.5 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-blue-500"
                      />
                      <span className="text-[10px] text-zinc-500 block mt-1">
                        Found in your Razorpay Dashboard → Settings → API Keys.
                      </span>
                    </div>

                    <div>
                      <label className="block text-zinc-300 font-bold mb-1">
                        Razorpay Key Secret (Optional)
                      </label>
                      <input
                        type="password"
                        value={settingsForm.razorpayKeySecret || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, razorpayKeySecret: e.target.value })}
                        placeholder="••••••••••••••••"
                        className="w-full bg-[#12151D] border border-[#242C3A] px-3.5 py-2.5 rounded-xl text-white font-mono text-xs focus:outline-none focus:border-blue-500"
                      />
                      <span className="text-[10px] text-zinc-500 block mt-1">
                        Used for server-side webhook and payment verification.
                      </span>
                    </div>
                  </div>
                </div>

              </div>

              <div className="pt-4 border-t border-[#1E2330]">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all flex items-center space-x-2 shadow-md shadow-emerald-500/10"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Configuration</span>
                </button>
              </div>

            </div>
          </form>
        )}

      </main>

      {/* ==================== ADD / EDIT PRODUCT MODAL (CLEAN EDITORIAL STUDIO) ==================== */}
      {isAddProductOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm animate-fadeIn"
          onClick={() => setIsAddProductOpen(false)}
        >
          <form
            onSubmit={handleSaveNewProduct}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl bg-white text-zinc-900 shadow-2xl border border-zinc-200 overflow-hidden font-sans"
          >
            
            {/* FIXED TOP HEADER */}
            <div className="flex-shrink-0 px-5 sm:px-6 py-4 bg-zinc-950 text-white flex items-center justify-between border-b border-zinc-800">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500 text-black flex items-center justify-center font-black">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-black text-sm sm:text-base uppercase tracking-tight leading-none">
                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                  </h3>
                  <p className="text-[11px] font-mono text-zinc-400 mt-1">
                    {editingProduct ? `Editing ${editingProduct.name}` : 'Publish straight to your live TEE & TREND storefront'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsAddProductOpen(false)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* SCROLLABLE BODY (2-COLUMN SPLIT) */}
            <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
              
              {/* LEFT COLUMN: CLEAN FORM CONTROLS (7 Cols) */}
              <div className="lg:col-span-7 p-5 sm:p-6 space-y-5 bg-white">

                {/* Product Name */}
                <div>
                  <label className="block text-xs font-bold text-zinc-800 mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newProductForm.name}
                    onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                    placeholder="e.g. TEE&TREND Formula 1 Grand Prix Oversized Tee"
                    className="w-full bg-zinc-50 border border-zinc-200 px-3.5 py-2.5 rounded-xl text-zinc-950 font-medium focus:bg-white focus:outline-none focus:border-zinc-950 text-sm placeholder-zinc-400 transition-colors"
                  />
                </div>

                {/* Category, Fit & GSM */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-800 mb-1.5">Category *</label>
                    <select
                      value={newProductForm.category}
                      onChange={(e) => setNewProductForm({ ...newProductForm, category: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 px-3 py-2.5 rounded-xl text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-950 text-xs font-semibold cursor-pointer"
                    >
                      <option value="Oversized Tees">Oversized Tees</option>
                      <option value="Polo T-Shirts">Polo T-Shirts</option>
                      <option value="Sweatshirts">Sweatshirts</option>
                      <option value="Hoodies">Hoodies</option>
                      <option value="Custom">+ Custom Category</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-800 mb-1.5">Fit Style *</label>
                    <select
                      value={newProductForm.fit}
                      onChange={(e) => setNewProductForm({ ...newProductForm, fit: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 px-3 py-2.5 rounded-xl text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-950 text-xs font-semibold cursor-pointer"
                    >
                      <option value="Oversized Fit">Oversized Fit</option>
                      <option value="Regular Fit">Regular Fit</option>
                      <option value="Boxy Cut">Boxy Cut</option>
                      <option value="Relaxed Fit">Relaxed Fit</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-800 mb-1.5">Fabric GSM</label>
                    <input
                      type="text"
                      value={newProductForm.gsm}
                      onChange={(e) => setNewProductForm({ ...newProductForm, gsm: e.target.value })}
                      placeholder="240 GSM Combed Cotton"
                      className="w-full bg-zinc-50 border border-zinc-200 px-3 py-2.5 rounded-xl text-zinc-900 focus:bg-white focus:outline-none focus:border-zinc-950 text-xs font-medium"
                    />
                  </div>
                </div>

                {newProductForm.category === 'Custom' && (
                  <div>
                    <label className="block text-xs font-bold text-zinc-800 mb-1.5">Custom Category Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Cargo Joggers"
                      value={newProductForm.customCategory}
                      onChange={(e) => setNewProductForm({ ...newProductForm, customCategory: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-300 px-3.5 py-2 rounded-xl text-zinc-950 text-xs font-semibold focus:bg-white focus:outline-none focus:border-zinc-950"
                    />
                  </div>
                )}

                {/* DUAL PRICING + STOCK ROW */}
                <div className="pt-1">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-zinc-800">
                      Pricing &amp; Inventory
                    </label>
                    <span className="text-[11px] font-mono text-zinc-500">
                      Higher MRP shown struck-through · Lower price is actual selling price
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Cut-out MRP Price */}
                    <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-bold text-zinc-600">Cut-Out MRP (₹) *</span>
                        <span className="text-[10px] font-mono text-zinc-400 line-through">
                          ₹{Number(newProductForm.originalPrice || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                      <input
                        type="number"
                        required
                        min="1"
                        value={newProductForm.originalPrice}
                        onChange={(e) => handleOriginalPriceChange(e.target.value)}
                        className="w-full bg-white border border-zinc-200 px-3 py-2 rounded-lg text-zinc-700 font-mono font-bold text-sm focus:outline-none focus:border-zinc-950"
                      />
                    </div>

                    {/* Actual Selling Price */}
                    <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-300">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-bold text-emerald-900">Actual Price (₹) *</span>
                        {newProductForm.discount && (
                          <span className="text-[10px] font-mono font-bold bg-emerald-600 text-white px-1.5 py-0.5 rounded">
                            {newProductForm.discount}
                          </span>
                        )}
                      </div>
                      <input
                        type="number"
                        required
                        min="1"
                        value={newProductForm.price}
                        onChange={(e) => handlePriceChange(e.target.value)}
                        className="w-full bg-white border border-emerald-400 px-3 py-2 rounded-lg text-zinc-950 font-mono font-black text-sm focus:outline-none focus:border-emerald-700"
                      />
                    </div>

                    {/* Stock Units */}
                    <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[11px] font-bold text-zinc-600">Stock Qty *</span>
                        <span className="text-[10px] font-mono text-zinc-400">Units</span>
                      </div>
                      <input
                        type="number"
                        required
                        min="0"
                        value={newProductForm.stock}
                        onChange={(e) => setNewProductForm({ ...newProductForm, stock: Number(e.target.value) })}
                        className="w-full bg-white border border-zinc-200 px-3 py-2 rounded-lg text-zinc-900 font-mono font-bold text-sm focus:outline-none focus:border-zinc-950"
                      />
                    </div>
                  </div>

                  {Number(newProductForm.originalPrice) > 0 && Number(newProductForm.price) >= Number(newProductForm.originalPrice) && (
                    <div className="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center space-x-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                      <span>Actual price (₹{newProductForm.price}) must be lower than the cut-out MRP (₹{newProductForm.originalPrice}).</span>
                    </div>
                  )}
                </div>

                {/* SIZES & TAGS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-zinc-800 mb-2">Available Sizes *</label>
                    <div className="flex flex-wrap gap-1.5">
                      {allAvailableSizes.map((sz) => {
                        const isSelected = newProductForm.sizes?.includes(sz);
                        return (
                          <button
                            type="button"
                            key={sz}
                            onClick={() => toggleSize(sz)}
                            className={`h-8 min-w-[40px] px-2.5 rounded-lg font-mono font-bold text-xs transition-all border ${
                              isSelected
                                ? 'bg-zinc-950 text-white border-zinc-950 shadow-2xs'
                                : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-400 hover:text-zinc-900'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-800 mb-2">Storefront Tags</label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { key: 'isNewDrop', label: 'New Drop' },
                        { key: 'isTrending', label: 'Trending' },
                        { key: 'isBestSeller', label: 'Bestseller' }
                      ].map((tag) => {
                        const active = !!newProductForm[tag.key];
                        return (
                          <button
                            key={tag.key}
                            type="button"
                            onClick={() => setNewProductForm({ ...newProductForm, [tag.key]: !active })}
                            className={`h-8 px-3 rounded-lg text-xs font-bold transition-all border ${
                              active
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                                : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-400 hover:text-zinc-900'
                            }`}
                          >
                            {tag.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* COLORS & PER-COLOR PRODUCT PHOTOS */}
                <div className="pt-2 space-y-3 p-3.5 rounded-xl bg-zinc-50 border border-zinc-200">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <label className="text-xs font-bold text-zinc-900 flex items-center space-x-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Product Colors &amp; Per-Color Photos *</span>
                      </label>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        Add each color and upload its photo — customers click the color icons to swipe photos.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddColorVariant}
                      className="px-2.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-black text-white font-bold text-[11px] flex items-center space-x-1 whitespace-nowrap shadow-xs transition-all"
                    >
                      <Plus className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Add Color</span>
                    </button>
                  </div>

                  {/* Color Tabs / Swatches List */}
                  <div className="flex flex-wrap gap-2">
                    {(newProductForm.colors || []).map((clr, idx) => {
                      const isActive = idx === activeColorIndex;
                      return (
                        <div
                          key={idx}
                          onClick={() => setActiveColorIndex(idx)}
                          className={`group flex items-center space-x-2 pl-2 pr-2 py-1.5 rounded-xl border text-xs cursor-pointer transition-all ${
                            isActive
                              ? 'bg-white border-zinc-950 ring-2 ring-emerald-500/30 text-zinc-950 font-bold shadow-xs'
                              : 'bg-white/70 border-zinc-200 text-zinc-600 hover:border-zinc-400'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-zinc-300 flex-shrink-0 shadow-2xs"
                            style={{ backgroundColor: clr.hex || '#111111' }}
                          />
                          <span className="max-w-[100px] truncate">{clr.name || `Color ${idx + 1}`}</span>
                          {clr.image && (
                            <img
                              src={clr.image}
                              alt=""
                              className="w-5 h-6 rounded object-cover border border-zinc-200 flex-shrink-0"
                            />
                          )}
                          {(newProductForm.colors || []).length > 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveColorVariant(idx);
                              }}
                              className="text-zinc-400 hover:text-red-600 p-0.5 rounded transition-colors"
                              title="Remove color"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Active Color Editor: Swatch Presets + Custom Picker + Name */}
                  <div className="p-3 rounded-xl bg-white border border-zinc-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-zinc-700">
                        Editing Color #{activeColorIndex + 1} Swatch &amp; Name:
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {presetColorSwatches.map((sw) => (
                          <button
                            key={sw.name}
                            type="button"
                            onClick={() => {
                              setActiveColorField('hex', sw.hex);
                              setActiveColorField('name', sw.name);
                            }}
                            title={sw.name}
                            className={`w-5 h-5 rounded-full border transition-transform hover:scale-110 ${
                              activeColorVariant.hex?.toLowerCase() === sw.hex.toLowerCase()
                                ? 'border-zinc-950 ring-2 ring-emerald-500 scale-110'
                                : 'border-zinc-300'
                            }`}
                            style={{ backgroundColor: sw.hex }}
                          />
                        ))}
                        <label
                          className="w-6 h-5 rounded-md border border-zinc-300 bg-zinc-50 flex items-center justify-center cursor-pointer overflow-hidden text-[9px] font-mono font-bold text-zinc-600"
                          title="Pick any custom color"
                        >
                          <input
                            type="color"
                            value={activeColorVariant.hex || '#111111'}
                            onChange={(e) => setActiveColorField('hex', e.target.value)}
                            className="w-8 h-8 -m-2 cursor-pointer border-0"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                      <div className="sm:col-span-5">
                        <input
                          type="text"
                          value={activeColorVariant.name || ''}
                          onChange={(e) => setActiveColorField('name', e.target.value)}
                          placeholder="Color Name (e.g. Pitch Black)"
                          className="w-full bg-zinc-50 border border-zinc-200 px-3 py-2 rounded-lg text-zinc-900 font-semibold text-xs focus:bg-white focus:outline-none focus:border-zinc-950"
                        />
                      </div>

                      <div className="sm:col-span-7 flex items-center justify-end">
                        <div className="inline-flex bg-zinc-100 p-0.5 rounded-lg border border-zinc-200">
                          <button
                            type="button"
                            onClick={() => setImageInputMode('upload')}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                              imageInputMode === 'upload' ? 'bg-white text-zinc-950 shadow-2xs' : 'text-zinc-500 hover:text-zinc-900'
                            }`}
                          >
                            Upload Photo
                          </button>
                          <button
                            type="button"
                            onClick={() => setImageInputMode('library')}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                              imageInputMode === 'library' ? 'bg-white text-zinc-950 shadow-2xs' : 'text-zinc-500 hover:text-zinc-900'
                            }`}
                          >
                            Gallery
                          </button>
                          <button
                            type="button"
                            onClick={() => setImageInputMode('url')}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-all ${
                              imageInputMode === 'url' ? 'bg-white text-zinc-950 shadow-2xs' : 'text-zinc-500 hover:text-zinc-900'
                            }`}
                          >
                            URL
                          </button>
                        </div>
                      </div>
                    </div>

                    {imageInputMode === 'library' && (
                      <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 max-h-28 overflow-y-auto p-2 bg-zinc-50 rounded-xl border border-zinc-200">
                        {availableImageLibrary.map((imgItem, idx) => {
                          const isChosen = activeColorVariant.image === imgItem.path;
                          return (
                            <button
                              type="button"
                              key={idx}
                              onClick={() => setActiveColorField('image', imgItem.path)}
                              className={`aspect-[3/4] rounded-lg overflow-hidden border-2 transition-all ${
                                isChosen ? 'border-zinc-950 ring-2 ring-emerald-500/40' : 'border-transparent opacity-70 hover:opacity-100'
                              }`}
                              title={imgItem.label}
                            >
                              <img src={imgItem.path} alt={imgItem.label} className="w-full h-full object-cover" />
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {imageInputMode === 'upload' && (
                      <label className="flex items-center justify-center space-x-3 p-3.5 border-2 border-dashed border-zinc-300 hover:border-zinc-950 rounded-xl cursor-pointer bg-zinc-50 hover:bg-zinc-100/70 transition-colors">
                        <Upload className="w-5 h-5 text-zinc-600" />
                        <div className="text-left">
                          <div className="text-zinc-900 font-bold text-xs flex items-center space-x-1.5">
                            <span>{isUploadingImage ? 'Uploading & Optimizing...' : `Upload photo for`}</span>
                            <span
                              className="inline-block w-3 h-3 rounded-full border border-zinc-400"
                              style={{ backgroundColor: activeColorVariant.hex || '#111111' }}
                            />
                            <span className="text-emerald-700">{activeColorVariant.name || `Color #${activeColorIndex + 1}`}</span>
                          </div>
                          <div className="text-[11px] text-zinc-500">JPG, PNG, or WEBP from your device</div>
                        </div>
                        <input type="file" accept="image/*" onChange={handleImageFileUpload} className="hidden" />
                      </label>
                    )}

                    {imageInputMode === 'url' && (
                      <input
                        type="text"
                        placeholder={`Paste direct image link for ${activeColorVariant.name || 'this color'} (https://...)`}
                        value={activeColorVariant.image || ''}
                        onChange={(e) => setActiveColorField('image', e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 px-3.5 py-2.5 rounded-xl text-zinc-900 text-xs focus:bg-white focus:outline-none focus:border-zinc-950"
                      />
                    )}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-zinc-800 mb-1.5">Description</label>
                  <textarea
                    rows={2}
                    value={newProductForm.description}
                    onChange={(e) => setNewProductForm({ ...newProductForm, description: e.target.value })}
                    placeholder="High-density 240 GSM drop-shoulder silhouette..."
                    className="w-full bg-zinc-50 border border-zinc-200 px-3.5 py-2 rounded-xl text-zinc-900 text-xs placeholder-zinc-400 focus:bg-white focus:outline-none focus:border-zinc-950"
                  />
                </div>

              </div>

              {/* RIGHT COLUMN: LIVE STOREFRONT PREVIEW CANVAS (5 Cols) */}
              <div className="lg:col-span-5 bg-zinc-100/80 border-t lg:border-t-0 lg:border-l border-zinc-200 p-5 sm:p-6 flex flex-col items-center justify-center">
                <div className="w-full max-w-[270px] space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-500">
                    <span className="flex items-center space-x-1.5">
                      <Eye className="w-3.5 h-3.5 text-zinc-700" />
                      <span>Storefront Preview</span>
                    </span>
                    <span className="text-emerald-600">● Live</span>
                  </div>

                  <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-lg">
                    <div className="relative aspect-[3/4] w-full bg-zinc-100 overflow-hidden">
                      <div className="flex transition-transform duration-300 ease-out h-full w-full"
                        style={{ transform: `translateX(-${activeColorIndex * 100}%)` }}
                      >
                        {(newProductForm.colors || [{ image: newProductForm.imageUrl }]).map((clr, idx) => (
                          <img
                            key={idx}
                            src={clr.image || newProductForm.imageUrl || '/images/tee-f1-beige.jpeg'}
                            alt={clr.name || 'Live preview'}
                            className="w-full h-full object-cover flex-shrink-0"
                            onError={(e) => { e.target.src = '/images/tee-f1-beige.jpeg'; }}
                          />
                        ))}
                      </div>
                      <div className="absolute top-3 left-3 flex flex-col gap-1">
                        {newProductForm.discount && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white font-mono font-bold text-[10px]">
                            {newProductForm.discount}
                          </span>
                        )}
                        {newProductForm.isBestSeller && (
                          <span className="px-2 py-0.5 rounded-md bg-zinc-950 text-white font-bold text-[9px] uppercase">
                            BESTSELLER
                          </span>
                        )}
                        {newProductForm.isNewDrop && !newProductForm.isBestSeller && (
                          <span className="px-2 py-0.5 rounded-md bg-zinc-950 text-emerald-400 font-mono font-bold text-[9px] uppercase">
                            NEW DROP
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-3 left-3 flex items-center space-x-1">
                        <span className="px-2 py-0.5 rounded-md bg-black/80 text-white font-mono text-[10px] font-semibold">
                          {(newProductForm.gsm || '240 GSM').split(' ').slice(0, 2).join(' ')}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-md bg-white/90 text-zinc-900 font-mono text-[9px] font-bold uppercase">
                          {newProductForm.fit || 'Oversized Fit'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="text-[10px] font-mono uppercase text-zinc-400 font-bold">
                        {newProductForm.category === 'Custom' ? (newProductForm.customCategory || 'Custom') : newProductForm.category}
                      </div>
                      <div className="font-bold text-sm text-zinc-950 line-clamp-2 min-h-[2.5rem] leading-snug">
                        {newProductForm.name || 'Your New Product Title'}
                      </div>
                      <div className="flex items-baseline space-x-2">
                        <span className="text-lg font-black text-zinc-950 font-mono">
                          ₹{Number(newProductForm.price || 0).toLocaleString('en-IN')}
                        </span>
                        {Number(newProductForm.originalPrice) > Number(newProductForm.price) && (
                          <span className="text-xs text-zinc-400 line-through font-mono">
                            ₹{Number(newProductForm.originalPrice).toLocaleString('en-IN')}
                          </span>
                        )}
                        {newProductForm.discount && (
                          <span className="text-[11px] font-bold text-emerald-600 font-mono">
                            {newProductForm.discount}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-1.5">
                          {(newProductForm.colors || []).map((clr, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setActiveColorIndex(idx)}
                              title={clr.name}
                              className={`w-5 h-5 rounded-full border transition-all ${
                                idx === activeColorIndex
                                  ? 'border-zinc-950 ring-2 ring-offset-1 ring-zinc-950 scale-110'
                                  : 'border-zinc-300 opacity-80 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: clr.hex || '#111111' }}
                            />
                          ))}
                        </div>
                        <span className="text-[10px] font-mono text-zinc-500 truncate max-w-[110px]">
                          {activeColorVariant.name}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {(newProductForm.sizes || []).map((sz) => (
                          <span key={sz} className="px-2 py-0.5 rounded border border-zinc-200 bg-zinc-50 text-[10px] font-mono font-bold text-zinc-700">
                            {sz}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* FIXED BOTTOM FOOTER */}
            <div className="flex-shrink-0 px-5 sm:px-6 py-3.5 bg-zinc-50 border-t border-zinc-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs font-mono text-zinc-600">
                Cut-out: <span className="line-through text-zinc-400">₹{Number(newProductForm.originalPrice || 0).toLocaleString('en-IN')}</span>
                <span className="mx-1.5">→</span>
                Selling: <strong className="text-zinc-950">₹{Number(newProductForm.price || 0).toLocaleString('en-IN')}</strong>
                {Number(newProductForm.originalPrice) > Number(newProductForm.price) && (
                  <span className="ml-2 text-emerald-700 font-bold">
                    (Saves ₹{(Number(newProductForm.originalPrice) - Number(newProductForm.price)).toLocaleString('en-IN')})
                  </span>
                )}
              </div>

              <div className="flex items-center space-x-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 font-bold text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-zinc-950 hover:bg-black text-white font-bold text-xs uppercase tracking-wider shadow-md flex items-center justify-center space-x-2 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>{editingProduct ? 'Save Changes' : 'Publish Product'}</span>
                </button>
              </div>
            </div>

          </form>
        </div>
      )}

    </div>
  );
};
