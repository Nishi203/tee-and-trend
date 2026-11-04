import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingBag, 
  Archive, 
  CreditCard, 
  Users, 
  Settings, 
  ArrowLeft,
  Plus,
  Trash2,
  Edit2,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Eye,
  RefreshCw,
  Search,
  Filter,
  Save,
  Check,
  X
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
    verifyPayment, 
    updateSettings,
    navigateTo,
    adminLogout,
    showToast,
    theme 
  } = useStore();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'products' | 'orders' | 'inventory' | 'payments' | 'customers' | 'settings'

  // Product Add/Edit Modal
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProductForm, setNewProductForm] = useState({
    name: '',
    category: 'Oversized',
    fit: 'Oversized Fit',
    price: 1799,
    originalPrice: 2599,
    discount: '30% OFF',
    gsm: '280 GSM French Terry',
    stock: 25,
    description: '',
    imageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80',
    sizes: ['S', 'M', 'L', 'XL'],
    isLimitedEdition: false,
    isTrending: true,
    isNewDrop: true
  });

  // Settings form state
  const [settingsForm, setSettingsForm] = useState(adminData.settings);

  // Filter & Search in Admin
  const [adminSearch, setAdminSearch] = useState('');

  // Handle Add Product
  const handleSaveNewProduct = (e) => {
    e.preventDefault();
    if (!newProductForm.name) {
      alert("Product name is required.");
      return;
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        name: newProductForm.name,
        category: newProductForm.category,
        fit: newProductForm.fit,
        price: Number(newProductForm.price),
        originalPrice: Number(newProductForm.originalPrice),
        discount: newProductForm.discount,
        gsm: newProductForm.gsm,
        stock: Number(newProductForm.stock),
        description: newProductForm.description,
        images: [newProductForm.imageUrl, newProductForm.imageUrl],
        isLimitedEdition: newProductForm.isLimitedEdition
      });
      setEditingProduct(null);
    } else {
      addProduct({
        name: newProductForm.name,
        category: newProductForm.category,
        fit: newProductForm.fit,
        price: Number(newProductForm.price),
        originalPrice: Number(newProductForm.originalPrice),
        discount: newProductForm.discount,
        gsm: newProductForm.gsm,
        stock: Number(newProductForm.stock),
        description: newProductForm.description || "Heavyweight streetwear silhouette.",
        images: [newProductForm.imageUrl, newProductForm.imageUrl],
        sizes: newProductForm.sizes,
        colors: [{ name: 'Black', hex: '#111111' }],
        isLimitedEdition: newProductForm.isLimitedEdition,
        isTrending: newProductForm.isTrending,
        isNewDrop: newProductForm.isNewDrop
      });
    }

    setIsAddProductOpen(false);
    setNewProductForm({
      name: '',
      category: 'Oversized',
      fit: 'Oversized Fit',
      price: 1799,
      originalPrice: 2599,
      discount: '30% OFF',
      gsm: '280 GSM French Terry',
      stock: 25,
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80',
      sizes: ['S', 'M', 'L', 'XL'],
      isLimitedEdition: false,
      isTrending: true,
      isNewDrop: true
    });
  };

  const handleEditClick = (p) => {
    setEditingProduct(p);
    setNewProductForm({
      name: p.name,
      category: p.category,
      fit: p.fit,
      price: p.price,
      originalPrice: p.originalPrice || 2500,
      discount: p.discount || '',
      gsm: p.gsm,
      stock: p.stock || 20,
      description: p.description,
      imageUrl: p.images[0],
      sizes: p.sizes,
      isLimitedEdition: !!p.isLimitedEdition,
      isTrending: !!p.isTrending,
      isNewDrop: !!p.isNewDrop
    });
    setIsAddProductOpen(true);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    updateSettings(settingsForm);
  };

  const menuItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Product Catalog', icon: ShoppingBag, badge: products.length },
    { id: 'orders', label: 'Order Management', icon: Package, badge: adminData.orders.length },
    { id: 'inventory', label: 'Inventory & Stock', icon: Archive },
    { id: 'payments', label: 'Payment Verification', icon: CreditCard, badge: adminData.payments.filter(p => p.status !== 'Verified').length || null },
    { id: 'customers', label: 'Customer Management', icon: Users, badge: adminData.customers.length },
    { id: 'settings', label: 'Store Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#090909] text-[#F5F5F5] flex flex-col lg:flex-row">
      
      {/* 1. DARK CHARCOAL SIDEBAR */}
      <aside className="w-full lg:w-72 bg-[#151515] border-r border-[#262626] flex flex-col justify-between p-5 flex-shrink-0">
        <div>
          {/* Admin Header */}
          <div className="flex items-center justify-between pb-6 mb-6 border-b border-zinc-800">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-[#090909] border border-[#C6FF00] flex items-center justify-center font-display font-black text-lg text-[#C6FF00]">
                T&amp;T
              </div>
              <div>
                <h2 className="font-display font-black text-sm uppercase tracking-wider text-white">
                  TEE AND TREND
                </h2>
                <div className="text-[10px] font-mono text-[#C6FF00] tracking-widest uppercase font-bold">
                  ADMIN OS // ATELIER
                </div>
              </div>
            </div>
          </div>

          {/* Founder Identity Pill */}
          <div className="mb-6 p-3 rounded-lg bg-[#1D1D1D] border border-zinc-800 flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-[#C6FF00] text-black font-extrabold flex items-center justify-center text-xs font-mono">
              RS
            </div>
            <div className="text-xs font-mono">
              <div className="font-bold text-white">Raj Solanki</div>
              <div className="text-[10px] text-zinc-400">Founder &amp; Creative Dir.</div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1 text-xs font-mono">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-[#C6FF00] text-black font-bold shadow-md shadow-[#C6FF00]/20'
                      : 'text-zinc-300 hover:bg-[#1D1D1D] hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      isActive ? 'bg-black text-[#C6FF00]' : 'bg-zinc-800 text-zinc-300'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Admin Identity & Actions */}
        <div className="pt-6 border-t border-zinc-800 mt-6 space-y-2">
          <div className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono">
            <span className="text-zinc-500 block text-[9px] uppercase tracking-wider">Logged In Admin</span>
            <span className="text-white font-bold truncate block">rajsolanki23726@gmail.com</span>
          </div>

          <button
            onClick={() => navigateTo('home')}
            className="w-full py-2 px-3 rounded-lg bg-[#1D1D1D] hover:bg-[#252525] border border-zinc-800 text-xs font-mono text-zinc-300 hover:text-white flex items-center justify-center space-x-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-zinc-400" />
            <span>Storefront View</span>
          </button>

          <button
            onClick={adminLogout}
            className="w-full py-2 px-3 rounded-lg bg-red-950/40 hover:bg-red-900/50 border border-red-800/40 text-xs font-mono text-red-400 hover:text-red-300 flex items-center justify-center space-x-1.5 transition-colors font-bold"
          >
            <span>Lock &amp; Logout Admin</span>
          </button>
        </div>
      </aside>


      {/* 2. MAIN DASHBOARD CONTENT AREA */}
      <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
        
        {/* TOP BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-zinc-800 gap-4">
          <div>
            <div className="text-[10px] font-mono font-bold text-[#C6FF00] uppercase tracking-widest">
              ATELIER MANAGEMENT SYSTEM
            </div>
            <h1 className="font-display font-black text-2xl sm:text-3xl uppercase tracking-tight text-white mt-1">
              {menuItems.find(m => m.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Store Live &amp; Operational</span>
            </span>

            {activeTab === 'products' && (
              <button
                onClick={() => {
                  setEditingProduct(null);
                  setIsAddProductOpen(true);
                }}
                className="px-4 py-2 bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold text-xs uppercase font-mono tracking-wider rounded transition-colors flex items-center space-x-1.5 shadow-lg shadow-[#C6FF00]/20"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Grail</span>
              </button>
            )}
          </div>
        </div>


        {/* ==================== TAB: OVERVIEW ==================== */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            
            {/* 4 STATS CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              
              <div className="p-5 rounded-xl bg-[#151515] border border-zinc-800">
                <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
                  <span>TOTAL REVENUE</span>
                  <span className="text-emerald-400 font-bold">{adminData.stats.revenueGrowth}</span>
                </div>
                <div className="font-mono font-black text-2xl sm:text-3xl text-white">
                  ₹{adminData.stats.totalRevenue.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] font-mono text-zinc-500 mt-1">From 482 online streetwear orders</div>
              </div>

              <div className="p-5 rounded-xl bg-[#151515] border border-zinc-800">
                <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
                  <span>TOTAL ORDERS</span>
                  <span className="text-emerald-400 font-bold">{adminData.stats.ordersGrowth}</span>
                </div>
                <div className="font-mono font-black text-2xl sm:text-3xl text-[#C6FF00]">
                  {adminData.stats.totalOrders}
                </div>
                <div className="text-[11px] font-mono text-zinc-500 mt-1">98.4% fulfillment success rate</div>
              </div>

              <div className="p-5 rounded-xl bg-[#151515] border border-zinc-800">
                <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
                  <span>AVG. ORDER VALUE</span>
                  <span className="text-zinc-500">AOV</span>
                </div>
                <div className="font-mono font-black text-2xl sm:text-3xl text-white">
                  ₹{adminData.stats.avgOrderValue.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] font-mono text-zinc-500 mt-1">~1.4 tees per checkout bag</div>
              </div>

              <div className="p-5 rounded-xl bg-[#151515] border border-zinc-800">
                <div className="flex items-center justify-between text-xs font-mono text-zinc-400 mb-2">
                  <span>LIVE SHOPPERS</span>
                  <span className="w-2 h-2 rounded-full bg-[#C6FF00] animate-ping"></span>
                </div>
                <div className="font-mono font-black text-2xl sm:text-3xl text-[#C6FF00]">
                  {adminData.stats.liveVisitors}
                </div>
                <div className="text-[11px] font-mono text-zinc-500 mt-1">Active on store right now</div>
              </div>

            </div>

            {/* CHARTS ROW (SVG REVENUE CHART + CATEGORY SALES) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* WEEKLY REVENUE SVG BAR CHART (8 COLS) */}
              <div className="lg:col-span-8 p-6 rounded-xl bg-[#151515] border border-zinc-800 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-extrabold text-base text-white uppercase tracking-wider">
                      Weekly Revenue Performance
                    </h3>
                    <p className="text-xs font-mono text-zinc-400">Past 7 days performance across India</p>
                  </div>
                  <div className="flex items-center space-x-2 text-xs font-mono">
                    <span className="w-3 h-3 rounded bg-[#C6FF00]"></span>
                    <span className="text-zinc-300">Revenue (INR)</span>
                  </div>
                </div>

                {/* Pure Interactive SVG Bar Chart */}
                <div className="pt-4">
                  <div className="h-64 flex items-end justify-between gap-3 sm:gap-6 px-2 border-b border-zinc-800 pb-2">
                    {adminData.weeklySales.map((item, idx) => {
                      const maxSale = 220000;
                      const heightPercent = Math.round((item.sales / maxSale) * 100);
                      const isPeak = item.sales > 190000;

                      return (
                        <div key={item.day} className="flex-1 flex flex-col items-center group relative">
                          {/* Tooltip on hover */}
                          <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-opacity bg-black border border-zinc-700 text-white text-[10px] font-mono px-2 py-1 rounded shadow-lg pointer-events-none whitespace-nowrap z-20">
                            ₹{item.sales.toLocaleString('en-IN')} ({item.orders} ord)
                          </div>

                          {/* Bar */}
                          <div 
                            className={`w-full rounded-t transition-all duration-500 group-hover:brightness-125 ${
                              isPeak ? 'bg-[#C6FF00]' : 'bg-zinc-700 hover:bg-[#C6FF00]'
                            }`}
                            style={{ height: `${heightPercent}%` }}
                          />

                          {/* Day Label */}
                          <span className="text-[11px] font-mono text-zinc-400 mt-2 font-bold group-hover:text-white">
                            {item.day}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-zinc-500 pt-2">
                    <span>Mon: ₹84.2K</span>
                    <span>Peak Sat: ₹210.4K</span>
                    <span>Sun: ₹165K</span>
                  </div>
                </div>
              </div>

              {/* CATEGORY SALES DISTRIBUTION (4 COLS) */}
              <div className="lg:col-span-4 p-6 rounded-xl bg-[#151515] border border-zinc-800 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-extrabold text-base text-white uppercase tracking-wider mb-1">
                    Category Breakdown
                  </h3>
                  <p className="text-xs font-mono text-zinc-400 mb-6">Revenue share by streetwear silhouette</p>

                  <div className="space-y-4 text-xs font-mono">
                    {adminData.categorySales.map((cat) => (
                      <div key={cat.name} className="space-y-1.5">
                        <div className="flex justify-between text-zinc-300">
                          <span>{cat.name}</span>
                          <strong className="text-white">{cat.percentage}%</strong>
                        </div>
                        <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full transition-all duration-700"
                            style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[#1D1D1D] border border-zinc-800 text-[11px] font-mono text-zinc-400 mt-6">
                  💡 <strong className="text-white">Trend Insight:</strong> Graphic Back-Prints account for 42% of revenue. Restock Drop 04 to prevent stockouts.
                </div>
              </div>

            </div>

            {/* RECENT ORDERS SNIPPET */}
            <div className="p-6 rounded-xl bg-[#151515] border border-zinc-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-extrabold text-base text-white uppercase tracking-wider">
                  Recent Customer Orders
                </h3>
                <button
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-mono text-[#C6FF00] hover:underline"
                >
                  View All Orders →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400">
                      <th className="py-2.5 px-3">ORDER ID</th>
                      <th className="py-2.5 px-3">CUSTOMER</th>
                      <th className="py-2.5 px-3">TOTAL</th>
                      <th className="py-2.5 px-3">PAYMENT</th>
                      <th className="py-2.5 px-3">STATUS</th>
                      <th className="py-2.5 px-3">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {adminData.orders.slice(0, 4).map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#1D1D1D]">
                        <td className="py-3 px-3 font-bold text-[#C6FF00]">{ord.id}</td>
                        <td className="py-3 px-3 text-white">{ord.customer}</td>
                        <td className="py-3 px-3 font-bold text-white">₹{ord.total.toLocaleString('en-IN')}</td>
                        <td className="py-3 px-3 text-zinc-300">{ord.paymentMethod}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            ord.orderStatus === 'Delivered'
                              ? 'bg-emerald-950 text-emerald-400'
                              : ord.orderStatus === 'Shipped'
                                ? 'bg-blue-950 text-blue-400'
                                : 'bg-yellow-950 text-yellow-400'
                          }`}>
                            ● {ord.orderStatus}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => setActiveTab('orders')}
                            className="text-[#C6FF00] hover:underline"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}


        {/* ==================== TAB: PRODUCTS CATALOG ==================== */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            
            {/* Search & Actions Bar */}
            <div className="p-4 rounded-xl bg-[#151515] border border-zinc-800 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center space-x-2 w-full sm:w-80 bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded">
                <Search className="w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Filter products..."
                  value={adminSearch}
                  onChange={(e) => setAdminSearch(e.target.value)}
                  className="bg-transparent border-none text-xs font-mono text-white focus:outline-none w-full"
                />
              </div>

              <div className="flex items-center space-x-3 text-xs font-mono text-zinc-400">
                <span>{products.length} Active Catalog Grails</span>
              </div>
            </div>

            {/* Products Table */}
            <div className="rounded-xl bg-[#151515] border border-zinc-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 bg-[#1A1A1A] text-zinc-400">
                      <th className="py-3 px-4">ITEM</th>
                      <th className="py-3 px-4">CATEGORY / FIT</th>
                      <th className="py-3 px-4">GSM</th>
                      <th className="py-3 px-4">PRICE</th>
                      <th className="py-3 px-4">STOCK</th>
                      <th className="py-3 px-4">STATUS</th>
                      <th className="py-3 px-4 text-right">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {products
                      .filter(p => p.name.toLowerCase().includes(adminSearch.toLowerCase()))
                      .map((p) => {
                        const isLowStock = (p.stock || 0) <= 10;
                        return (
                          <tr key={p.id} className="hover:bg-[#1D1D1D] transition-colors">
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-3">
                                <img src={p.images[0]} alt={p.name} className="w-10 h-12 object-cover rounded bg-black" />
                                <div>
                                  <div className="font-bold text-white max-w-xs truncate">{p.name}</div>
                                  <div className="text-[10px] text-zinc-500">ID: {p.id}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-zinc-200">{p.category}</div>
                              <div className="text-[10px] text-zinc-500">{p.fit}</div>
                            </td>
                            <td className="py-3 px-4 text-[#C6FF00] font-bold">
                              {p.gsm.split(' ')[0]} GSM
                            </td>
                            <td className="py-3 px-4 font-bold text-white">
                              ₹{p.price.toLocaleString('en-IN')}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center space-x-2">
                                <span className={isLowStock ? 'text-red-400 font-bold' : 'text-zinc-200'}>
                                  {p.stock || 20} units
                                </span>
                                {isLowStock && (
                                  <button
                                    onClick={() => restockProduct(p.id, 20)}
                                    className="px-2 py-0.5 text-[9px] bg-[#C6FF00] text-black font-extrabold rounded"
                                    title="Add 20 units"
                                  >
                                    +20
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                isLowStock
                                  ? 'bg-red-950 text-red-400 border border-red-500/30'
                                  : 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                              }`}>
                                {isLowStock ? 'Low Stock' : 'Active'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <button
                                  onClick={() => handleEditClick(p)}
                                  className="p-1.5 text-zinc-400 hover:text-[#C6FF00] transition-colors"
                                  title="Edit Product"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(`Remove ${p.name} from catalog?`)) {
                                      deleteProduct(p.id);
                                    }
                                  }}
                                  className="p-1.5 text-zinc-400 hover:text-red-400 transition-colors"
                                  title="Delete Product"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}


        {/* ==================== TAB: ORDERS MANAGEMENT ==================== */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="p-6 rounded-xl bg-[#151515] border border-zinc-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 bg-[#1A1A1A] text-zinc-400">
                      <th className="py-3 px-4">ORDER ID &amp; DATE</th>
                      <th className="py-3 px-4">CUSTOMER &amp; CITY</th>
                      <th className="py-3 px-4">ITEMS</th>
                      <th className="py-3 px-4">AMOUNT</th>
                      <th className="py-3 px-4">PAYMENT</th>
                      <th className="py-3 px-4">FULFILLMENT STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {adminData.orders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#1D1D1D] transition-colors">
                        <td className="py-3.5 px-4">
                          <strong className="text-[#C6FF00] block">{ord.id}</strong>
                          <span className="text-[10px] text-zinc-500">{ord.date}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{ord.customer}</div>
                          <div className="text-[10px] text-zinc-400">{ord.city} • {ord.phone}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="max-w-xs space-y-1">
                            {ord.items.map((item, idx) => (
                              <div key={idx} className="text-zinc-300 text-[11px]">
                                {item.qty}x {item.name} ({item.size})
                              </div>
                            ))}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-black text-white text-sm">
                          ₹{ord.total.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-zinc-200">{ord.paymentMethod}</div>
                          <span className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            ord.paymentStatus === 'Verified' ? 'text-emerald-400' : 'text-yellow-400'
                          }`}>
                            ● {ord.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={ord.orderStatus}
                            onChange={(e) => updateOrderStatus(ord.id, e.target.value)}
                            className="bg-[#1D1D1D] border border-zinc-700 text-xs font-mono font-bold text-white px-2 py-1 rounded focus:outline-none focus:border-[#C6FF00]"
                          >
                            <option value="Processing">🟡 Processing</option>
                            <option value="Shipped">🔵 Shipped</option>
                            <option value="Delivered">🟢 Delivered</option>
                            <option value="Cancelled">🔴 Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}


        {/* ==================== TAB: INVENTORY CONTROLS ==================== */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-xl bg-[#151515] border border-zinc-800">
                <span className="text-xs font-mono text-zinc-400">TOTAL UNITS IN WAREHOUSE</span>
                <div className="text-3xl font-black font-mono text-white mt-1">194 Units</div>
                <div className="text-[11px] font-mono text-zinc-500 mt-1">Central Atelier, Ahmedabad</div>
              </div>
              <div className="p-5 rounded-xl bg-[#151515] border border-red-900/40">
                <span className="text-xs font-mono text-red-400">LOW-STOCK SILHOUETTES (&lt; 10)</span>
                <div className="text-3xl font-black font-mono text-red-400 mt-1">3 Grails</div>
                <div className="text-[11px] font-mono text-zinc-500 mt-1">Restock recommended</div>
              </div>
              <div className="p-5 rounded-xl bg-[#151515] border border-zinc-800">
                <span className="text-xs font-mono text-zinc-400">RESTOCK ACTION</span>
                <button
                  onClick={() => {
                    products.forEach(p => {
                      if ((p.stock || 0) < 10) restockProduct(p.id, 20);
                    });
                    showToast("Restocked all low stock silhouettes (+20 units)", "success");
                  }}
                  className="mt-2 w-full py-2 px-3 rounded bg-[#C6FF00] text-black font-bold text-xs uppercase font-mono tracking-wider transition-colors"
                >
                  Bulk Restock Low Items
                </button>
              </div>
            </div>

            {/* Inventory Table */}
            <div className="rounded-xl bg-[#151515] border border-zinc-800 overflow-hidden">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 bg-[#1A1A1A] text-zinc-400">
                    <th className="py-3 px-4">PRODUCT SILHOUETTE</th>
                    <th className="py-3 px-4">CURRENT UNITS</th>
                    <th className="py-3 px-4">STOCK METER</th>
                    <th className="py-3 px-4">STATUS</th>
                    <th className="py-3 px-4 text-right">ONE-CLICK RESTOCK</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {products.map((p) => {
                    const stock = p.stock || 15;
                    const stockPercent = Math.min(100, Math.round((stock / 50) * 100));
                    return (
                      <tr key={p.id} className="hover:bg-[#1D1D1D]">
                        <td className="py-3 px-4 font-bold text-white">{p.name}</td>
                        <td className="py-3 px-4 font-mono font-bold text-base">{stock}</td>
                        <td className="py-3 px-4 w-48">
                          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${stock <= 10 ? 'bg-red-500' : 'bg-[#C6FF00]'}`}
                              style={{ width: `${stockPercent}%` }}
                            />
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {stock <= 10 ? (
                            <span className="text-red-400 font-bold">⚠️ Low Stock Alert</span>
                          ) : (
                            <span className="text-emerald-400">● Healthy Level</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => restockProduct(p.id, 20)}
                            className="px-3 py-1 rounded bg-[#1D1D1D] hover:bg-[#C6FF00] hover:text-black border border-zinc-700 text-zinc-300 font-bold text-xs transition-colors"
                          >
                            +20 Units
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


        {/* ==================== TAB: PAYMENT VERIFICATION ==================== */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-[#151515] border border-zinc-800 flex justify-between items-center text-xs font-mono">
              <div>
                <span className="font-bold text-white">Direct UPI &amp; Bank Reconciliation Portal</span>
                <p className="text-zinc-400">Verify customer UTR reference numbers directly with NPCI &amp; Razorpay/HDFC nodes.</p>
              </div>
              <span className="text-[#C6FF00] font-bold">Auto-Verification Active</span>
            </div>

            <div className="rounded-xl bg-[#151515] border border-zinc-800 overflow-hidden">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 bg-[#1A1A1A] text-zinc-400">
                    <th className="py-3 px-4">REF ID &amp; TIME</th>
                    <th className="py-3 px-4">ORDER ID</th>
                    <th className="py-3 px-4">CUSTOMER</th>
                    <th className="py-3 px-4">UTR / AUTH NUMBER</th>
                    <th className="py-3 px-4">AMOUNT</th>
                    <th className="py-3 px-4">STATUS</th>
                    <th className="py-3 px-4 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {adminData.payments.map((pay) => (
                    <tr key={pay.refId} className="hover:bg-[#1D1D1D]">
                      <td className="py-3.5 px-4">
                        <strong className="text-white block">{pay.refId}</strong>
                        <span className="text-[10px] text-zinc-500">{pay.time}</span>
                      </td>
                      <td className="py-3.5 px-4 text-[#C6FF00] font-bold">{pay.orderId}</td>
                      <td className="py-3.5 px-4 text-white">{pay.customer}</td>
                      <td className="py-3.5 px-4 font-mono text-zinc-300">{pay.utr}</td>
                      <td className="py-3.5 px-4 font-bold text-white">₹{pay.amount.toLocaleString('en-IN')}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          pay.status === 'Verified'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                            : 'bg-yellow-950 text-yellow-400 border border-yellow-500/30'
                        }`}>
                          ● {pay.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {pay.status !== 'Verified' ? (
                          <button
                            onClick={() => verifyPayment(pay.refId)}
                            className="px-3 py-1 rounded bg-[#C6FF00] text-black font-extrabold text-xs"
                          >
                            Verify
                          </button>
                        ) : (
                          <span className="text-emerald-400 font-bold flex items-center justify-end space-x-1">
                            <Check className="w-3.5 h-3.5" />
                            <span>Reconciled</span>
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


        {/* ==================== TAB: CUSTOMER MANAGEMENT ==================== */}
        {activeTab === 'customers' && (
          <div className="space-y-6">
            <div className="rounded-xl bg-[#151515] border border-zinc-800 overflow-hidden">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800 bg-[#1A1A1A] text-zinc-400">
                    <th className="py-3 px-4">CUSTOMER ID &amp; NAME</th>
                    <th className="py-3 px-4">EMAIL &amp; CITY</th>
                    <th className="py-3 px-4">TOTAL ORDERS</th>
                    <th className="py-3 px-4">LIFETIME SPEND</th>
                    <th className="py-3 px-4">MEMBERSHIP TIER</th>
                    <th className="py-3 px-4 text-right">LAST PURCHASE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800">
                  {adminData.customers.map((c) => (
                    <tr key={c.id} className="hover:bg-[#1D1D1D]">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white">{c.name}</div>
                        <div className="text-[10px] text-zinc-500">{c.id}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="text-zinc-300">{c.email}</div>
                        <div className="text-[10px] text-zinc-500">{c.city}</div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-white">{c.ordersCount} drops</td>
                      <td className="py-3.5 px-4 font-black text-[#C6FF00]">
                        ₹{c.totalSpent.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#1D1D1D] text-[#C6FF00] border border-[#C6FF00]/40">
                          {c.tier}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-zinc-400">
                        {c.lastOrder}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}


        {/* ==================== TAB: STORE SETTINGS ==================== */}
        {activeTab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="max-w-3xl space-y-6">
            <div className="p-6 rounded-xl bg-[#151515] border border-zinc-800 space-y-4 text-xs font-mono">
              <h3 className="font-display font-extrabold text-base text-white uppercase tracking-wider mb-2">
                Brand &amp; Legal Identity
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-400 mb-1">Store Brand Name</label>
                  <input
                    type="text"
                    value={settingsForm.storeName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Founder / Owner</label>
                  <input
                    type="text"
                    value={settingsForm.ownerName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, ownerName: e.target.value })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Tagline</label>
                  <input
                    type="text"
                    value={settingsForm.tagline}
                    onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Support Email</label>
                  <input
                    type="email"
                    value={settingsForm.email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Free Shipping Threshold (INR ₹)</label>
                  <input
                    type="number"
                    value={settingsForm.freeShippingThreshold}
                    onChange={(e) => setSettingsForm({ ...settingsForm, freeShippingThreshold: Number(e.target.value) })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Standard Shipping Fee (INR ₹)</label>
                  <input
                    type="number"
                    value={settingsForm.standardShippingFee}
                    onChange={(e) => setSettingsForm({ ...settingsForm, standardShippingFee: Number(e.target.value) })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>
              </div>

              {/* PAYMENT GATEWAY & DIRECT BANK UPI SETTINGS */}
              <div className="pt-6 border-t border-zinc-800 space-y-4">
                <div className="flex items-center space-x-2">
                  <CreditCard className="w-4 h-4 text-[#C6FF00]" />
                  <h3 className="font-display font-extrabold text-sm text-white uppercase tracking-wider">
                    Bank Settlements &amp; Gateway Configuration
                  </h3>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Configure where customer payments are deposited. When customers scan the dynamic UPI QR, their UPI app automatically opens with the exact cart total prefilled.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-zinc-300 font-bold mb-1">
                      Merchant UPI ID (Direct Bank Deposit) *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. rajsolanki@okaxis or your-upi@ybl"
                      value={settingsForm.upiId || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, upiId: e.target.value })}
                      className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-[#C6FF00] font-bold focus:outline-none focus:border-[#C6FF00]"
                    />
                    <span className="text-[10px] text-zinc-500 block mt-1">
                      Scanned payments land directly into your bank linked to this UPI ID with 0% fee.
                    </span>
                  </div>

                  <div>
                    <label className="block text-zinc-300 font-bold mb-1">
                      Payee Business Name (Shown on GPay/PhonePe)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. TEE AND TREND - Raj Solanki"
                      value={settingsForm.payeeName || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, payeeName: e.target.value })}
                      className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                    />
                    <span className="text-[10px] text-zinc-500 block mt-1">
                      Displayed on customer's screen when making the UPI transfer.
                    </span>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-zinc-300 font-bold mb-1">
                      Razorpay Key ID (For Automated Cards &amp; NetBanking)
                    </label>
                    <input
                      type="text"
                      placeholder="rzp_live_... or rzp_test_..."
                      value={settingsForm.razorpayKeyId || ''}
                      onChange={(e) => setSettingsForm({ ...settingsForm, razorpayKeyId: e.target.value })}
                      className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white font-mono focus:outline-none focus:border-[#C6FF00]"
                    />
                    <span className="text-[10px] text-zinc-500 block mt-1">
                      Obtained from your Razorpay Dashboard &gt; Settings &gt; API Keys.
                    </span>
                  </div>
                </div>

                {/* PAYMENT METHOD TOGGLES */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
                  <label className="flex items-center space-x-2 p-3 rounded-lg bg-[#1D1D1D] border border-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsForm.enableUpiQr !== false}
                      onChange={(e) => setSettingsForm({ ...settingsForm, enableUpiQr: e.target.checked })}
                      className="rounded text-[#C6FF00] focus:ring-[#C6FF00]"
                    />
                    <span className="text-xs text-white font-bold">Dynamic UPI QR (Pre-filled Amount)</span>
                  </label>

                  <label className="flex items-center space-x-2 p-3 rounded-lg bg-[#1D1D1D] border border-zinc-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsForm.enableRazorpay !== false}
                      onChange={(e) => setSettingsForm({ ...settingsForm, enableRazorpay: e.target.checked })}
                      className="rounded text-[#C6FF00] focus:ring-[#C6FF00]"
                    />
                    <span className="text-xs text-white font-bold">Razorpay Automated Gateway</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800">
                <button
                  type="submit"
                  className="px-6 py-3 rounded bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold text-xs uppercase font-mono tracking-wider transition-colors flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Store Configuration</span>
                </button>
              </div>

            </div>
          </form>
        )}

      </main>

      {/* ==================== ADD / EDIT PRODUCT MODAL ==================== */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-xl rounded-xl bg-[#151515] border border-zinc-700 p-6 text-white text-xs font-mono space-y-4">
            
            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <h3 className="font-display font-black text-base uppercase text-white">
                {editingProduct ? 'Edit Street Grail' : 'Add New Streetwear Silhouette'}
              </h3>
              <button onClick={() => setIsAddProductOpen(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewProduct} className="space-y-4">
              <div>
                <label className="block text-zinc-400 mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={newProductForm.name}
                  onChange={(e) => setNewProductForm({ ...newProductForm, name: e.target.value })}
                  placeholder="e.g. TOKYO NEON OVERSIZED HEAVYWEIGHT"
                  className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Category</label>
                  <select
                    value={newProductForm.category}
                    onChange={(e) => setNewProductForm({ ...newProductForm, category: e.target.value })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  >
                    <option value="Oversized">Oversized</option>
                    <option value="Acid Wash">Acid Wash</option>
                    <option value="Graphic Back-Print">Graphic Back-Print</option>
                    <option value="Boxy Cut">Boxy Cut</option>
                    <option value="Heavyweight Basics">Heavyweight Basics</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1">Fit Silhouette</label>
                  <select
                    value={newProductForm.fit}
                    onChange={(e) => setNewProductForm({ ...newProductForm, fit: e.target.value })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  >
                    <option value="Oversized Fit">Oversized Fit</option>
                    <option value="Boxy Cut">Boxy Cut</option>
                    <option value="Relaxed Fit">Relaxed Fit</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={newProductForm.price}
                    onChange={(e) => setNewProductForm({ ...newProductForm, price: e.target.value })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">MRP Price (₹)</label>
                  <input
                    type="number"
                    value={newProductForm.originalPrice}
                    onChange={(e) => setNewProductForm({ ...newProductForm, originalPrice: e.target.value })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Stock Units *</label>
                  <input
                    type="number"
                    required
                    value={newProductForm.stock}
                    onChange={(e) => setNewProductForm({ ...newProductForm, stock: e.target.value })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Fabric GSM</label>
                  <input
                    type="text"
                    value={newProductForm.gsm}
                    onChange={(e) => setNewProductForm({ ...newProductForm, gsm: e.target.value })}
                    placeholder="280 GSM French Terry"
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Image URL</label>
                  <input
                    type="url"
                    value={newProductForm.imageUrl}
                    onChange={(e) => setNewProductForm({ ...newProductForm, imageUrl: e.target.value })}
                    className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Streetwear Description</label>
                <textarea
                  rows={3}
                  value={newProductForm.description}
                  onChange={(e) => setNewProductForm({ ...newProductForm, description: e.target.value })}
                  placeholder="Drop-shoulder silhouette with heavy screenprint..."
                  className="w-full bg-[#1D1D1D] border border-zinc-700 px-3 py-2 rounded text-white focus:outline-none focus:border-[#C6FF00]"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#C6FF00] hover:bg-[#b0ea00] text-black font-extrabold uppercase rounded shadow-lg"
                >
                  {editingProduct ? 'Save Updates' : 'Publish Drop'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
