import React, { createContext, useContext, useState, useEffect } from 'react';
import { initialProducts } from '../data/productsData';
import { initialAdminData } from '../data/initialAdminData';
import { translations } from '../data/translations';
import { safeStorageSet, safeStorageGet } from '../utils/storageUtils';
import { calculateShippingCharge, isMorbiLocation } from '../data/indianLocations';

const StoreContext = createContext();

export const isDummyCustomer = (user) => {
  if (!user) return false;
  const name = (user.name || '').toLowerCase();
  const email = (user.email || '').toLowerCase();
  const dummyTerms = [
    'kabir', 'aarav', 'priya', 'mehta', 'singhania', 'siddharth', 'manish',
    'patel', 'test.patel', 'streetwear.in', 'customer@gmail.com', 'guest@customer.in',
    'demo', 'dummy', 'fake', 'sample', 'verified customer', 'customer user'
  ];
  return dummyTerms.some(term => name.includes(term) || email.includes(term));
};

export const isDummyOrder = (order) => {
  if (!order) return false;
  const cust = (order.customer || '').toLowerCase();
  const em = (order.email || '').toLowerCase();
  const dummyTerms = [
    'kabir', 'aarav', 'priya', 'mehta', 'singhania', 'siddharth', 'manish',
    'patel', 'test.patel', 'streetwear.in', 'customer@gmail.com', 'guest@customer.in',
    'demo', 'dummy', 'fake', 'sample', 'verified customer', 'customer user'
  ];
  return dummyTerms.some(term => cust.includes(term) || em.includes(term));
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};

export const StoreProvider = ({ children }) => {
  // Theme State - Default is LIGHT mode for modern Amazon/Flipkart/Myntra commercial style
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('tt_theme') || 'light';
  });

  // Language State - Default EN, additional HI, GU
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('tt_lang') || 'en';
  });

  // Navigation View State
  const [currentView, setCurrentView] = useState(() => {
    try {
      const saved = sessionStorage.getItem('tt_current_view');
      if (saved === 'admin') {
        const isAuthed = localStorage.getItem('tt_admin_authenticated') === 'true';
        if (isAuthed) return 'admin';
      }
      return 'home';
    } catch {
      return 'home';
    }
  }); // 'home' | 'shop' | 'collections' | 'new-arrivals' | 'about' | 'product-detail' | 'admin'
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Admin Authentication State - STRICTLY SECURED
  // Must authenticate through server bcrypt validation with rajsolanki3813@gmail.com
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    try {
      return localStorage.getItem('tt_admin_authenticated') === 'true';
    } catch {
      return false;
    }
  });
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);

  // Clear any legacy client-side admin flags & verify server sessions
  useEffect(() => {
    try {
      localStorage.removeItem('tt_admin_auth');
      const savedUser = localStorage.getItem('tt_google_user');
      if (savedUser && isDummyCustomer(JSON.parse(savedUser))) {
        localStorage.removeItem('tt_google_user');
        setCustomerUser(null);
      }
    } catch {}

    // Check server admin session
    fetch('/api/auth/admin/status', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data && data.isAuthenticated) {
          setIsAdminLoggedIn(true);
          try { localStorage.setItem('tt_admin_authenticated', 'true'); } catch {}
        } else {
          setIsAdminLoggedIn(false);
          try { localStorage.removeItem('tt_admin_authenticated'); } catch {}
        }
      })
      .catch(() => {});

    // Check server customer session
    fetch('/api/auth/customer/status', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data && data.isAuthenticated && data.customer) {
          if (isDummyCustomer(data.customer)) {
            setCustomerUser(null);
            localStorage.removeItem('tt_google_user');
            fetch('/api/auth/customer/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
          } else {
            setCustomerUser(data.customer);
            localStorage.setItem('tt_google_user', JSON.stringify(data.customer));
          }
        }
      })
      .catch(() => {});
  }, []);

  // Customer Google Authentication State
  // Customer MUST be logged in with Google account to place an order
  const [customerUser, setCustomerUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tt_google_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (isDummyCustomer(parsed)) {
          localStorage.removeItem('tt_google_user');
          return null;
        }
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });
  const [isGoogleLoginModalOpen, setIsGoogleLoginModalOpen] = useState(false);
  const [googleAuthCallback, setGoogleAuthCallback] = useState(null);

  // Products State (synced with localStorage & database)
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('tt_products');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const clean = parsed.filter(p => !p.images?.[0]?.includes('unsplash.com'));
          if (clean.length > 0) {
            return clean;
          }
        }
      }
    } catch (e) {
      console.warn('Error initializing products from storage:', e);
    }
    return initialProducts;
  });

  // Admin Data State (Clean real data, purging legacy mock orders)
  const [adminData, setAdminData] = useState(() => {
    try {
      const saved = localStorage.getItem('tt_admin');
      if (saved) {
        const parsed = JSON.parse(saved);
        const hasDummy = 
          (parsed.orders && parsed.orders.some(isDummyOrder)) ||
          (parsed.customers && parsed.customers.some(isDummyCustomer));
        if (!hasDummy) {
          return {
            ...initialAdminData,
            ...parsed,
            settings: {
              ...initialAdminData.settings,
              ...parsed.settings,
              email: parsed.settings?.email || 'rajsolanki3813@gmail.com',
              ownerName: 'Raj Solanki',
              upiId: parsed.settings?.upiId || 'rajsolanki23726@oksbi',
              qrCodeImage: parsed.settings?.qrCodeImage || '/images/upi-qr-code.jpeg'
            }
          };
        }
      }
    } catch {
      // ignore
    }
    return initialAdminData;
  });

  // Cart State - Clean, empty by default, persisting actual user additions
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('tt_cart');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(p => p && p.name && !p.image?.includes('unsplash.com'));
        }
      }
    } catch (e) {
      console.warn('Error initializing cart from storage:', e);
    }
    return [];
  });

  // Wishlist State (Array of product IDs)
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('tt_wishlist');
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  // Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isCustomiseOpen, setIsCustomiseOpen] = useState(false);
  const [customiseProduct, setCustomiseProduct] = useState(null);

  const openCustomiseModal = (product = null) => {
    setCustomiseProduct(product);
    setIsCustomiseOpen(true);
  };

  // Delivery destination state (determines Morbi ₹40 vs Outside Morbi ₹60 shipping)
  const [deliveryCity, setDeliveryCity] = useState('Outside Morbi');
  const [deliveryPincode, setDeliveryPincode] = useState('');

  // Shop Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFit, setSelectedFit] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  // Toast Notification
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3200);
  };

  // Ensure clean styling on document root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark');
    root.classList.add('light');
    try {
      localStorage.removeItem('tt_theme');
    } catch {}
  }, []);

  // Sync Language
  useEffect(() => {
    localStorage.setItem('tt_lang', language);
  }, [language]);

  // Sync Products & Admin
  useEffect(() => {
    safeStorageSet('tt_products', products);
  }, [products]);

  useEffect(() => {
    safeStorageSet('tt_admin', adminData);
  }, [adminData]);

  useEffect(() => {
    safeStorageSet('tt_cart', cart);
  }, [cart]);

  useEffect(() => {
    safeStorageSet('tt_wishlist', wishlist);
  }, [wishlist]);

  // Connect to Backend API if running (Resilient Two-Way Sync)
  useEffect(() => {
    let isMounted = true;

    fetch('/api/products')
      .then(res => res.json())
      .then(json => {
        if (!isMounted) return;
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          let deletedIds = [];
          try {
            deletedIds = JSON.parse(localStorage.getItem('tt_deleted_product_ids') || '[]');
          } catch {}

          const serverProducts = json.data.filter(p => !deletedIds.includes(p.id));
          setProducts(prevProducts => {
            const adminCached = localStorage.getItem('tt_admin_authenticated') === 'true';
            if (!adminCached) {
              safeStorageSet('tt_products', serverProducts);
              return serverProducts;
            }
            const localOnly = prevProducts.filter(
              lp => !deletedIds.includes(lp.id) && !serverProducts.some(sp => sp.id === lp.id)
            );
            if (localOnly.length > 0) {
              localOnly.forEach(prod => {
                fetch('/api/products', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify(prod)
                }).catch(() => {});
              });
            }
            if (deletedIds.length > 0) {
              deletedIds.forEach(delId => {
                if (json.data.some(sp => sp.id === delId)) {
                  fetch(`/api/products/${delId}`, { method: 'DELETE', credentials: 'include' }).catch(() => {});
                }
              });
            }
            const merged = [...localOnly, ...serverProducts];
            safeStorageSet('tt_products', merged);
            return merged;
          });
        }
      })
      .catch(() => {
        // Backend offline, seamlessly rely on localStorage
      });

    fetch('/api/orders')
      .then(res => res.json())
      .then(json => {
        if (!isMounted) return;
        if (json.success && json.data && json.data.length > 0) {
          setAdminData(prev => {
            const updated = { ...prev, orders: json.data };
            safeStorageSet('tt_admin', updated);
            return updated;
          });
        }
      })
      .catch(() => {});

    fetch('/api/settings')
      .then(res => res.json())
      .then(json => {
        if (!isMounted) return;
        if (json.success && json.data) {
          setAdminData(prev => {
            const updated = {
              ...prev,
              settings: { ...prev.settings, ...json.data }
            };
            safeStorageSet('tt_admin', updated);
            return updated;
          });
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  // Translation Helper
  const t = (key) => {
    const langDict = translations[language] || translations.en;
    return langDict[key] || translations.en[key] || key;
  };

  // Theme Toggle
  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Cart Functions
  const addToCart = (product, size = 'L', color = null, quantity = 1) => {
    const selectedColor = color || (product.colors && product.colors[0]?.name) || 'Black';
    const cartId = `${product.id}-${size}-${selectedColor}`;

    setCart(prevCart => {
      const existing = prevCart.find(item => item.cartId === cartId);
      let updatedCart;
      if (existing) {
        updatedCart = prevCart.map(item =>
          item.cartId === cartId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        const itemImage = (product.images && product.images[0]) || '/images/tee-f1-beige.jpeg';
        updatedCart = [
          ...prevCart,
          {
            cartId,
            productId: product.id,
            name: product.name,
            price: product.price,
            size,
            color: selectedColor,
            image: itemImage,
            quantity
          }
        ];
      }
      safeStorageSet('tt_cart', updatedCart);
      return updatedCart;
    });

    showToast(`Added ${product.name} (${size}) to your bag!`);
  };

  const removeFromCart = (cartId) => {
    setCart(prev => {
      const updated = prev.filter(item => item.cartId !== cartId);
      safeStorageSet('tt_cart', updated);
      return updated;
    });
    showToast('Item removed from bag', 'info');
  };

  const updateCartQuantity = (cartId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(cartId);
      return;
    }
    setCart(prev => {
      const updated = prev.map(item => (item.cartId === cartId ? { ...item, quantity } : item));
      safeStorageSet('tt_cart', updated);
      return updated;
    });
  };

  const clearCart = () => {
    setCart([]);
    safeStorageSet('tt_cart', []);
  };

  // Wishlist Functions
  const toggleWishlist = (productId) => {
    setWishlist(prev => {
      if (prev.includes(productId)) {
        showToast('Removed from Wishlist', 'info');
        return prev.filter(id => id !== productId);
      } else {
        showToast('Saved to Wishlist!', 'success');
        return [...prev, productId];
      }
    });
  };

  const isInWishlist = (productId) => wishlist.includes(productId);

  // Cart Totals (Morbi = ₹40, Outside Morbi = ₹60)
  const cartSubtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const morbiShippingFee = Number(adminData?.settings?.morbiShippingFee ?? 40);
  const outsideMorbiShippingFee = Number(adminData?.settings?.outsideMorbiShippingFee ?? 60);
  const isMorbiOrder = isMorbiLocation(deliveryCity, deliveryPincode);
  const shippingFee = calculateShippingCharge(cartSubtotal, deliveryCity, deliveryPincode, morbiShippingFee, outsideMorbiShippingFee);
  const isFreeShipping = false;
  const freeShippingThreshold = 0;
  const cartTotal = cartSubtotal + shippingFee;
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Navigation Helper with Admin Protection
  const navigateTo = (view, product = null, force = false) => {
    const isAuthed = isAdminLoggedIn || (typeof window !== 'undefined' && localStorage.getItem('tt_admin_authenticated') === 'true');
    if (view === 'admin' && !force && !isAuthed) {
      setIsAdminLoginModalOpen(true);
      showToast('Admin verification required for store management', 'info');
      return;
    }
    setIsCartOpen(false);
    setIsWishlistOpen(false);
    setIsSearchOpen(false);
    setIsAccountOpen(false);
    setIsSizeGuideOpen(false);
    setIsCheckoutOpen(false);
    setQuickViewProduct(null);
    if (product) {
      setSelectedProduct(product);
    }
    setCurrentView(view);
    try { sessionStorage.setItem('tt_current_view', view); } catch {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Refresh Admin Real Data from Server
  const refreshAdminData = async () => {
    if (!isAdminLoggedIn && localStorage.getItem('tt_admin_authenticated') !== 'true') return;
    try {
      const [ordersRes, paymentsRes, customersRes] = await Promise.all([
        fetch('/api/orders', { credentials: 'include' }),
        fetch('/api/payments', { credentials: 'include' }),
        fetch('/api/customers', { credentials: 'include' })
      ]);
      const [ordersJson, paymentsJson, customersJson] = await Promise.all([
        ordersRes.ok ? ordersRes.json() : null,
        paymentsRes.ok ? paymentsRes.json() : null,
        customersRes.ok ? customersRes.json() : null
      ]);

      setAdminData(prev => {
        const updated = {
          ...prev,
          orders: ordersJson?.success && Array.isArray(ordersJson.data) ? ordersJson.data : prev.orders,
          payments: paymentsJson?.success && Array.isArray(paymentsJson.data) ? paymentsJson.data : prev.payments,
          customers: customersJson?.success && Array.isArray(customersJson.data) ? customersJson.data : prev.customers
        };
        safeStorageSet('tt_admin', updated);
        return updated;
      });
    } catch (e) {
      console.warn('Error syncing admin records:', e);
    }
  };

  useEffect(() => {
    if (isAdminLoggedIn) {
      refreshAdminData();
    }
  }, [isAdminLoggedIn]);

  // Admin Authentication
  const adminLogin = async (email, password) => {
    try {
      const res = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        try { 
          localStorage.setItem('tt_admin_authenticated', 'true'); 
          sessionStorage.setItem('tt_current_view', 'admin');
        } catch {}
        setIsAdminLoggedIn(true);
        setIsAdminLoginModalOpen(false);
        setIsAccountOpen(false);
        navigateTo('admin', null, true);
        showToast('Authenticated! Welcome back, Raj Solanki.', 'success');
        refreshAdminData();
        return { success: true };
      } else {
        showToast(data.message || 'Access Denied: Invalid credentials.', 'error');
        return { success: false, message: data.message };
      }
    } catch {
      showToast('Server connection failed.', 'error');
      return { success: false, message: 'Connection error' };
    }
  };

  // Keyboard shortcut listener: Ctrl+Shift+A or Alt+A opens Admin modal safely
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) || (e.altKey && (e.key === 'A' || e.key === 'a'))) {
        e.preventDefault();
        const isAuthed = isAdminLoggedIn || localStorage.getItem('tt_admin_authenticated') === 'true';
        if (isAuthed) {
          setCurrentView('admin');
        } else {
          setIsAdminLoginModalOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdminLoggedIn]);

  const adminLogout = async () => {
    try {
      await fetch('/api/auth/admin/logout', { 
        method: 'POST', 
        credentials: 'include' 
      });
    } catch {}
    try {
      localStorage.removeItem('tt_admin_auth');
      localStorage.removeItem('tt_admin_authenticated');
    } catch {}
    setIsAdminLoggedIn(false);
    setCurrentView('home');
    showToast('Admin session closed. Switched to Customer Store.', 'info');
  };

  // Customer Google Authentication
  const loginWithGoogle = async (userData) => {
    if (isDummyCustomer(userData)) {
      showToast('Dummy or test accounts are strictly forbidden. Please use your authentic Google account.', 'error');
      return;
    }

    const userPayload = {
      credential: userData?.credential || null,
      email: userData?.email ? userData.email.trim().toLowerCase() : '',
      name: userData?.name ? userData.name.trim() : 'Customer',
      avatar: userData?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData?.name || 'Customer')}&background=09090b&color=fff`
    };

    if (!userPayload.email || isDummyCustomer(userPayload)) {
      showToast('Valid customer Google account is required.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/auth/customer/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(userPayload)
      });
      const data = await res.json();
      if (data.success && data.customer) {
        setCustomerUser(data.customer);
        localStorage.setItem('tt_google_user', JSON.stringify(data.customer));
        setIsGoogleLoginModalOpen(false);
        showToast(`Signed in as ${data.customer.name} via Google!`, 'success');
        if (googleAuthCallback && typeof googleAuthCallback === 'function') {
          googleAuthCallback();
          setGoogleAuthCallback(null);
        }
      } else {
        showToast(data.message || 'Could not authenticate customer account.', 'error');
      }
    } catch {
      showToast('Authentication server connection error.', 'error');
    }
  };

  const logoutCustomer = async () => {
    try {
      await fetch('/api/auth/customer/logout', { 
        method: 'POST', 
        credentials: 'include' 
      });
    } catch {}
    setCustomerUser(null);
    localStorage.removeItem('tt_google_user');
    showToast('Signed out of Google account.', 'info');
  };

  const requireCustomerGoogleAuth = (callback) => {
    if (customerUser) {
      if (callback && typeof callback === 'function') callback();
      return true;
    }
    setGoogleAuthCallback(() => callback);
    setIsGoogleLoginModalOpen(true);
    return false;
  };

  // Admin Actions
  const addProduct = async (newProd) => {
    const id = newProd.id || `tt-${Date.now().toString().slice(-4)}`;
    const fullProd = {
      ...newProd,
      id,
      rating: 5.0,
      reviewsCount: 1,
      isTrending: !!newProd.isTrending,
      isNewDrop: newProd.isNewDrop !== undefined ? !!newProd.isNewDrop : true
    };

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(fullProd)
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        showToast(json?.message || 'Failed to publish product to server — please sign in to Admin again.', 'error');
        return { success: false };
      }
      const savedProd = json.data;
      setProducts(prev => {
        const updated = [savedProd, ...prev.filter(p => p.id !== savedProd.id)];
        safeStorageSet('tt_products', updated);
        return updated;
      });
      showToast(`Published live drop: ${savedProd.name}`, 'success');
      return { success: true, data: savedProd };
    } catch {
      showToast('Server connection failed — product was not published.', 'error');
      return { success: false };
    }
  };

  const updateProduct = async (id, updatedFields) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(updatedFields)
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json?.message || 'Failed to update product on server — please sign in to Admin again.', 'error');
        return { success: false };
      }
      setProducts(prev => {
        const updated = prev.map(p => (p.id === id ? { ...p, ...(json.data || updatedFields) } : p));
        safeStorageSet('tt_products', updated);
        return updated;
      });
      showToast('Product specifications updated live!', 'success');
      return { success: true };
    } catch {
      showToast('Server connection failed — product changes not saved.', 'error');
      return { success: false };
    }
  };

  const deleteProduct = async (id) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json?.message || 'Failed to delete product — please sign in to Admin again.', 'error');
        return { success: false };
      }
      setProducts(prev => {
        const filtered = prev.filter(p => p.id !== id);
        safeStorageSet('tt_products', filtered);
        return filtered;
      });
      try {
        const deletedIds = JSON.parse(localStorage.getItem('tt_deleted_product_ids') || '[]');
        if (!deletedIds.includes(id)) {
          deletedIds.push(id);
          localStorage.setItem('tt_deleted_product_ids', JSON.stringify(deletedIds));
        }
      } catch {}
      showToast('Product removed from live catalog', 'info');
      return { success: true };
    } catch {
      showToast('Server connection failed — could not delete product.', 'error');
      return { success: false };
    }
  };

  const restockProduct = async (id, amount = 20) => {
    try {
      const res = await fetch(`/api/products/${id}/restock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ amount })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json?.message || 'Restock failed — please check Admin login.', 'error');
        return { success: false };
      }
      setProducts(prev => {
        const updated = prev.map(p => (p.id === id ? { ...p, stock: json.data?.stock ?? ((p.stock || 0) + amount) } : p));
        safeStorageSet('tt_products', updated);
        return updated;
      });
      showToast(`Restocked +${amount} units on live store!`, 'success');
      return { success: true };
    } catch {
      showToast('Server connection failed — restock not saved.', 'error');
      return { success: false };
    }
  };

  const buildCustomerConfirmedWhatsAppUrl = (order) => {
    if (!order || !order.phone) return '';
    const cleanPhone = String(order.phone).replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10) return '';
    const totalQty = order.totalQty || (order.items || []).reduce((s, i) => s + (Number(i.qty) || 1), 0);
    const itemsLines = (order.items || [])
      .map((i, idx) => `${idx + 1}. ${i.name} (Size: ${i.size || 'L'}, Qty: ${i.qty || 1}) - ₹${((Number(i.price) || 0) * (Number(i.qty) || 1)).toLocaleString('en-IN')}`)
      .join('\n');
    const fullAddress = [order.address, order.city, order.pincode].filter(Boolean).join(', ');
    const awb = order.trackingNumber || `DELHIVERY-${String(order.id || '').slice(-4)}`;

    const messageText = `*TEE & TREND — ORDER CONFIRMED!* ✅
Hi ${order.customer},
Your order *#${order.id}* has been *CONFIRMED*! 🎉

*Items Ordered (${totalQty} pcs):*
${itemsLines}

*Total Amount Paid:* ₹${Number(order.total || 0).toLocaleString('en-IN')}
*Payment Mode:* ${order.paymentMethod || 'Prepaid'}
*Delivery Address:* ${fullAddress || 'India'}
*Tracking AWB:* ${awb}

We are preparing your garments at our atelier and will dispatch shortly.
For support or customisation, reply or WhatsApp +91 96015 70814.
_TEE & TREND — Wear Your Vibe._`;

    return `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(messageText)}`;
  };

  const updateOrderStatus = (orderId, newStatus, trackingNumber = null, courier = null, options = {}) => {
    const targetOrder = (adminData.orders || []).find(o => o.id === orderId);
    const wasConfirmed = targetOrder?.orderStatus === 'Confirmed';

    if (newStatus === 'Confirmed' && !wasConfirmed && options.openWhatsAppDirect && targetOrder?.phone) {
      const waUrl = buildCustomerConfirmedWhatsAppUrl({
        ...targetOrder,
        ...(trackingNumber ? { trackingNumber } : {}),
        ...(courier ? { courier } : {})
      });
      if (waUrl) {
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
    }

    setAdminData(prev => ({
      ...prev,
      orders: prev.orders.map(order =>
        order.id === orderId 
          ? { 
              ...order, 
              orderStatus: newStatus,
              ...(trackingNumber ? { trackingNumber } : {}),
              ...(courier ? { courier } : {})
            } 
          : order
      )
    }));
    showToast(`Order ${orderId} marked as ${newStatus}`, 'success');

    fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status: newStatus, trackingNumber, courier })
    })
      .then(res => res.json())
      .then((json) => {
        if (json?.whatsappResult?.autoSent) {
          showToast(`Order Confirmed message automatically sent to customer WhatsApp (+91 ${json.whatsappResult.phone})!`, 'success');
        }
        refreshAdminData();
      })
      .catch(() => {});
  };

  const verifyPayment = async (refId, options = {}) => {
    try {
      const res = await fetch(`/api/payments/${refId}/verify`, { 
        method: 'PATCH',
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Payment ${refId} verified against SBI Bank account!`, 'success');
        if (data?.whatsappResult?.autoSent) {
          showToast(`Order Confirmed WhatsApp sent automatically to +91 ${data.whatsappResult.phone}!`, 'success');
        } else if (data?.whatsappResult?.whatsappUrl && options.onWhatsAppReady) {
          options.onWhatsAppReady(data.whatsappResult.whatsappUrl);
        }
        refreshAdminData();
      } else {
        showToast(data.message || 'Verification failed', 'error');
      }
    } catch {
      showToast('Payment verification connection failed', 'error');
    }
  };

  const refundPayment = async (refId, reason = 'Store Owner Approved Refund') => {
    try {
      const res = await fetch(`/api/payments/${refId}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason })
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Refund processed for ${refId}. Inventory restored!`, 'success');
        refreshAdminData();
        return { success: true };
      } else {
        showToast(data.message || 'Refund failed', 'error');
        return { success: false, message: data.message };
      }
    } catch {
      showToast('Refund server connection failed', 'error');
      return { success: false, message: 'Connection error' };
    }
  };

  const updateSettings = async (newSettings) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(newSettings)
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.data) {
        showToast(json?.message || 'Failed to save settings — please sign in to Admin again.', 'error');
        return { success: false, message: json?.message || 'Save rejected by server' };
      }
      setAdminData(prev => {
        const updated = { ...prev, settings: json.data };
        safeStorageSet('tt_admin', updated);
        return updated;
      });
      showToast('UPI ID, QR & Store Settings saved and live on storefront!', 'success');
      return { success: true, data: json.data };
    } catch {
      showToast('Server connection error — could not save settings.', 'error');
      return { success: false, message: 'Network error' };
    }
  };

  const placeOrder = async (orderInfo) => {
    const newOrderId = `TT-ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const orderSubtotal = orderInfo.subtotal !== undefined ? Number(orderInfo.subtotal) : cartSubtotal;
    const computedShipping = orderInfo.shippingFee !== undefined
      ? Number(orderInfo.shippingFee)
      : calculateShippingCharge(orderSubtotal, orderInfo.city, orderInfo.pincode, morbiShippingFee, outsideMorbiShippingFee);
    const orderTotal = orderInfo.total !== undefined ? Number(orderInfo.total) : (orderSubtotal + computedShipping);
    const orderItems = (orderInfo.items && orderInfo.items.length > 0)
      ? orderInfo.items
      : cart.map(i => ({ name: i.name, size: i.size, qty: i.quantity, price: i.price }));
    const totalQuantity = orderItems.reduce((sum, item) => sum + (Number(item.qty) || 1), 0);

    const newOrder = {
      id: newOrderId,
      customer: orderInfo.fullName || orderInfo.customer,
      email: orderInfo.email || customerUser?.email || '',
      phone: orderInfo.phone,
      address: orderInfo.address || '',
      pincode: orderInfo.pincode || '',
      city: orderInfo.state ? `${orderInfo.city}, ${orderInfo.state}` : orderInfo.city,
      items: orderItems,
      totalQty: totalQuantity,
      subtotal: orderSubtotal,
      shippingFee: computedShipping,
      total: orderTotal,
      paymentMethod: orderInfo.paymentMethod,
      paymentStatus: orderInfo.paymentStatus || 'Pending Verification',
      paymentProofToken: orderInfo.paymentProofToken || '',
      paymentScreenshotUrl: orderInfo.paymentScreenshotUrl || '',
      orderStatus: orderInfo.orderStatus || (orderInfo.paymentStatus === 'Verified' ? 'Confirmed' : 'Pending'),
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        showToast(json.message || 'Payment verification required before placing order.', 'error');
        return { success: false, message: json.message };
      }

      const savedOrder = json.data || newOrder;
      setAdminData(prev => ({
        ...prev,
        stats: {
          ...prev.stats,
          totalRevenue: prev.stats.totalRevenue + (Number(savedOrder.total) || orderTotal),
          totalOrders: prev.stats.totalOrders + 1
        },
        orders: [savedOrder, ...prev.orders]
      }));

      clearCart();
      return {
        success: true,
        orderId: json.orderId || savedOrder.id || newOrderId,
        data: savedOrder
      };
    } catch {
      showToast('Could not connect to order verification server. Please try again.', 'error');
      return { success: false, message: 'Server connection failed' };
    }
  };

  return (
    <StoreContext.Provider
      value={{
        // Theme & Lang
        theme,
        toggleTheme,
        language,
        setLanguage,
        t,

        // Navigation
        currentView,
        setCurrentView,
        navigateTo,
        selectedProduct,
        setSelectedProduct,

        // Products
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        restockProduct,

        // Cart
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartSubtotal,
        cartTotal,
        shippingFee,
        morbiShippingFee,
        outsideMorbiShippingFee,
        isMorbiOrder,
        deliveryCity,
        setDeliveryCity,
        deliveryPincode,
        setDeliveryPincode,
        isFreeShipping,
        freeShippingThreshold,
        cartCount,

        // Wishlist
        wishlist,
        toggleWishlist,
        isInWishlist,

        // Admin Auth & Management
        isAdminLoggedIn,
        setIsAdminLoggedIn,
        adminLogin,
        adminLogout,
        refreshAdminData,
        isAdminLoginModalOpen,
        setIsAdminLoginModalOpen,
        adminData,
        updateOrderStatus,
        buildCustomerConfirmedWhatsAppUrl,
        verifyPayment,
        refundPayment,
        updateSettings,
        placeOrder,

        // Customer Google Auth
        customerUser,
        loginWithGoogle,
        logoutCustomer,
        isGoogleLoginModalOpen,
        setIsGoogleLoginModalOpen,
        requireCustomerGoogleAuth,

        // Modals
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isSearchOpen,
        setIsSearchOpen,
        isAccountOpen,
        setIsAccountOpen,
        isSizeGuideOpen,
        setIsSizeGuideOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        quickViewProduct,
        setQuickViewProduct,
        isCustomiseOpen,
        setIsCustomiseOpen,
        customiseProduct,
        setCustomiseProduct,
        openCustomiseModal,

        // Filter / Search
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        selectedFit,
        setSelectedFit,
        sortBy,
        setSortBy,

        // Toast
        toast,
        showToast
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};
