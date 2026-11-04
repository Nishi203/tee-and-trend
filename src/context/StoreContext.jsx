import React, { createContext, useContext, useState, useEffect } from 'react';
import { initialProducts } from '../data/productsData';
import { initialAdminData } from '../data/initialAdminData';
import { translations } from '../data/translations';

const StoreContext = createContext();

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
  const [currentView, setCurrentView] = useState('home'); // 'home' | 'shop' | 'collections' | 'new-arrivals' | 'about' | 'product-detail' | 'admin'
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Admin Authentication State
  // Strictly requires: Email rajsolanki23726@gmail.com and Password Raj@23726
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return localStorage.getItem('tt_admin_auth') === 'true';
  });
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);

  // Customer Google Authentication State
  // Customer MUST be logged in with Google account to place an order
  const [customerUser, setCustomerUser] = useState(() => {
    try {
      const saved = localStorage.getItem('tt_google_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isGoogleLoginModalOpen, setIsGoogleLoginModalOpen] = useState(false);
  const [googleAuthCallback, setGoogleAuthCallback] = useState(null);

  // Products State (synced with localStorage)
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('tt_products');
    return saved ? JSON.parse(saved) : initialProducts;
  });

  // Admin Data State
  const [adminData, setAdminData] = useState(() => {
    const saved = localStorage.getItem('tt_admin');
    return saved ? JSON.parse(saved) : initialAdminData;
  });

  // Cart State
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('tt_cart');
    return saved ? JSON.parse(saved) : [
      {
        cartId: 'item-1',
        productId: 'tt-01',
        name: 'CYBER DISTORTION OVERSIZED TEE',
        price: 950,
        size: 'L',
        color: 'Washed Carbon',
        image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=600&q=80',
        quantity: 1
      }
    ];
  });

  // Wishlist State (Array of product IDs)
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('tt_wishlist');
    return saved ? JSON.parse(saved) : ['tt-02', 'tt-05'];
  });

  // Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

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

  // Sync Theme to HTML class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
    localStorage.setItem('tt_theme', theme);
  }, [theme]);

  // Sync Language
  useEffect(() => {
    localStorage.setItem('tt_lang', language);
  }, [language]);

  // Sync Products & Admin
  useEffect(() => {
    localStorage.setItem('tt_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('tt_admin', JSON.stringify(adminData));
  }, [adminData]);

  useEffect(() => {
    localStorage.setItem('tt_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('tt_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Connect to Backend API if running
  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data && json.data.length > 0) {
          setProducts(json.data);
        }
      })
      .catch(() => {
        // Backend offline, seamlessly uses localStorage
      });

    fetch('/api/orders')
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data && json.data.length > 0) {
          setAdminData(prev => ({ ...prev, orders: json.data }));
        }
      })
      .catch(() => {});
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
      if (existing) {
        return prevCart.map(item =>
          item.cartId === cartId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prevCart,
        {
          cartId,
          productId: product.id,
          name: product.name,
          price: product.price,
          size,
          color: selectedColor,
          image: product.images[0],
          quantity
        }
      ];
    });

    showToast(`Added ${product.name} (${size}) to your bag!`);
  };

  const removeFromCart = (cartId) => {
    setCart(prev => prev.filter(item => item.cartId !== cartId));
    showToast('Item removed from bag', 'info');
  };

  const updateCartQuantity = (cartId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(cartId);
      return;
    }
    setCart(prev =>
      prev.map(item => (item.cartId === cartId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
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

  // Cart Totals
  const cartSubtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const freeShippingThreshold = adminData.settings.freeShippingThreshold || 999;
  const isFreeShipping = cartSubtotal >= freeShippingThreshold || cartSubtotal === 0;
  const shippingFee = cartSubtotal > 0 && !isFreeShipping ? adminData.settings.standardShippingFee || 99 : 0;
  const cartTotal = cartSubtotal + shippingFee;
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Navigation Helper with Admin Protection
  const navigateTo = (view, product = null) => {
    if (view === 'admin' && !isAdminLoggedIn) {
      setIsAdminLoginModalOpen(true);
      showToast('Admin verification required for store management', 'info');
      return;
    }
    if (product) {
      setSelectedProduct(product);
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Admin Authentication
  // Exactly matching: rajsolanki23726@gmail.com and Raj@23726
  const adminLogin = (email, password) => {
    const cleanEmail = email ? email.trim().toLowerCase() : '';
    if (cleanEmail === 'rajsolanki23726@gmail.com' && password === 'Raj@23726') {
      setIsAdminLoggedIn(true);
      localStorage.setItem('tt_admin_auth', 'true');
      setIsAdminLoginModalOpen(false);
      setCurrentView('admin');
      showToast('Access Granted! Welcome to Admin Portal, Raj Solanki.', 'success');
      return { success: true };
    } else {
      showToast('Access Denied: Invalid Admin Email or Password!', 'error');
      return { 
        success: false, 
        message: 'Invalid credentials. Only authorized administrator (rajsolanki23726@gmail.com) can access.' 
      };
    }
  };

  const adminLogout = () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem('tt_admin_auth');
    setCurrentView('home');
    showToast('Admin session closed. Switched to Customer Store.', 'info');
  };

  // Customer Google Authentication
  const loginWithGoogle = (userData) => {
    const user = {
      name: userData?.name || 'Customer User',
      email: userData?.email || 'customer@gmail.com',
      avatar: userData?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData?.name || 'Customer')}&background=2874F0&color=fff`,
      googleId: userData?.googleId || `g_${Date.now()}`
    };
    setCustomerUser(user);
    localStorage.setItem('tt_google_user', JSON.stringify(user));
    setIsGoogleLoginModalOpen(false);
    showToast(`Signed in as ${user.name} via Google!`, 'success');
    if (googleAuthCallback && typeof googleAuthCallback === 'function') {
      googleAuthCallback();
      setGoogleAuthCallback(null);
    }
  };

  const logoutCustomer = () => {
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
  const addProduct = (newProd) => {
    const id = `tt-${Date.now().toString().slice(-4)}`;
    const fullProd = {
      ...newProd,
      id,
      rating: 5.0,
      reviewsCount: 1,
      isTrending: false,
      isNewDrop: true
    };
    setProducts(prev => [fullProd, ...prev]);
    showToast(`Created drop: ${newProd.name}`, 'success');

    fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fullProd)
    }).catch(() => {});
  };

  const updateProduct = (id, updatedFields) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, ...updatedFields } : p))
    );
    showToast('Product specifications updated', 'success');

    fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedFields)
    }).catch(() => {});
  };

  const deleteProduct = (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast('Product removed from catalog', 'info');

    fetch(`/api/products/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  const restockProduct = (id, amount = 20) => {
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, stock: (p.stock || 0) + amount } : p))
    );
    showToast(`Restocked +${amount} units successfully!`, 'success');

    fetch(`/api/products/${id}/restock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount })
    }).catch(() => {});
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setAdminData(prev => ({
      ...prev,
      orders: prev.orders.map(order =>
        order.id === orderId ? { ...order, orderStatus: newStatus } : order
      )
    }));
    showToast(`Order ${orderId} marked as ${newStatus}`, 'success');

    fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    }).catch(() => {});
  };

  const verifyPayment = (refId) => {
    setAdminData(prev => ({
      ...prev,
      payments: prev.payments.map(pay =>
        pay.refId === refId ? { ...pay, status: 'Verified' } : pay
      )
    }));
    showToast(`Payment ${refId} verified successfully!`, 'success');

    fetch(`/api/payments/${refId}/verify`, { method: 'PATCH' }).catch(() => {});
  };

  const updateSettings = (newSettings) => {
    setAdminData(prev => ({
      ...prev,
      settings: { ...prev.settings, ...newSettings }
    }));
    showToast('Store settings saved successfully!', 'success');

    fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSettings)
    }).catch(() => {});
  };

  const placeOrder = (orderInfo) => {
    const newOrderId = `TT-ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: newOrderId,
      customer: orderInfo.fullName,
      email: orderInfo.email || 'customer@streetwear.in',
      phone: orderInfo.phone,
      city: `${orderInfo.city}, ${orderInfo.state}`,
      items: cart.map(i => ({ name: i.name, size: i.size, qty: i.quantity, price: i.price })),
      total: cartTotal,
      paymentMethod: orderInfo.paymentMethod,
      paymentStatus: orderInfo.paymentStatus || 'Verified',
      orderStatus: 'Processing',
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    };

    setAdminData(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        totalRevenue: prev.stats.totalRevenue + cartTotal,
        totalOrders: prev.stats.totalOrders + 1
      },
      orders: [newOrder, ...prev.orders]
    }));

    fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOrder)
    }).catch(() => {});

    clearCart();
    return newOrderId;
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
        isFreeShipping,
        freeShippingThreshold,
        cartCount,

        // Wishlist
        wishlist,
        toggleWishlist,
        isInWishlist,

        // Admin Auth & Management
        isAdminLoggedIn,
        adminLogin,
        adminLogout,
        isAdminLoginModalOpen,
        setIsAdminLoginModalOpen,
        adminData,
        updateOrderStatus,
        verifyPayment,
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
