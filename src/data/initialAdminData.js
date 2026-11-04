export const initialAdminData = {
  stats: {
    totalRevenue: 842650,
    totalOrders: 482,
    avgOrderValue: 1748,
    liveShoppers: 34,
    revenueGrowth: "+24.6%",
    ordersGrowth: "+18.2%"
  },
  
  weeklySales: [
    { day: "Mon", sales: 84200, orders: 48 },
    { day: "Tue", sales: 112500, orders: 64 },
    { day: "Wed", sales: 98400, orders: 56 },
    { day: "Thu", sales: 145000, orders: 82 },
    { day: "Fri", sales: 182300, orders: 104 },
    { day: "Sat", sales: 210400, orders: 120 },
    { day: "Sun", sales: 165000, orders: 94 }
  ],

  categorySales: [
    { name: "Graphic Back-Print", percentage: 42, color: "#C6FF00" },
    { name: "Acid Wash & Vintage", percentage: 28, color: "#9E9E9E" },
    { name: "Oversized Silhouettes", percentage: 18, color: "#616161" },
    { name: "Heavyweight Basics", percentage: 12, color: "#333333" }
  ],

  orders: [
    {
      id: "TT-ORD-9021",
      customer: "Arjun Singhania",
      email: "arjun.s@outlook.com",
      phone: "+91 98201 44512",
      city: "Mumbai, MH",
      items: [
        { name: "Cyber Distortion Oversized Tee", size: "L", qty: 1, price: 1699 }
      ],
      total: 1699,
      paymentMethod: "UPI (Google Pay)",
      paymentStatus: "Verified",
      orderStatus: "Processing",
      date: "04 Nov 2026, 09:30 AM"
    },
    {
      id: "TT-ORD-9020",
      customer: "Siddharth Rao",
      email: "sid.rao99@gmail.com",
      phone: "+91 97410 88319",
      city: "Bengaluru, KA",
      items: [
        { name: "Raw Concrete Acid Wash Heavyweight", size: "XL", qty: 1, price: 1899 },
        { name: "Core Monogram Minimalist Tee", size: "L", qty: 1, price: 1399 }
      ],
      total: 3298,
      paymentMethod: "UPI (PhonePe)",
      paymentStatus: "Verified",
      orderStatus: "Shipped",
      date: "03 Nov 2026, 06:15 PM"
    },
    {
      id: "TT-ORD-9019",
      customer: "Priya Nair",
      email: "priya.nair@icloud.com",
      phone: "+91 98112 30941",
      city: "New Delhi, DL",
      items: [
        { name: "Lime Voltage Kinetic Oversized", size: "M", qty: 1, price: 1999 }
      ],
      total: 1999,
      paymentMethod: "Credit Card (HDFC)",
      paymentStatus: "Verified",
      orderStatus: "Delivered",
      date: "03 Nov 2026, 02:45 PM"
    },
    {
      id: "TT-ORD-9018",
      customer: "Manish Solanki",
      email: "manish.s@gmail.com",
      phone: "+91 94260 77119",
      city: "Ahmedabad, GJ",
      items: [
        { name: "Tokyo Noir Underground Tee", size: "L", qty: 2, price: 3598 }
      ],
      total: 3598,
      paymentMethod: "Cash on Delivery",
      paymentStatus: "Pending COD",
      orderStatus: "Processing",
      date: "03 Nov 2026, 11:10 AM"
    },
    {
      id: "TT-ORD-9017",
      customer: "Vikramaditya Bose",
      email: "vikram.bose@yahoo.com",
      phone: "+91 99033 12908",
      city: "Kolkata, WB",
      items: [
        { name: "Gothic Sub-Level Heavyweight", size: "XL", qty: 1, price: 1849 }
      ],
      total: 1849,
      paymentMethod: "UPI (Paytm)",
      paymentStatus: "Verified",
      orderStatus: "Shipped",
      date: "02 Nov 2026, 08:20 PM"
    }
  ],

  payments: [
    {
      refId: "UPI-IND-881920",
      orderId: "TT-ORD-9021",
      customer: "Arjun Singhania",
      amount: 1699,
      gateway: "UPI - GPay",
      utr: "928374619283",
      status: "Verified",
      time: "10 mins ago"
    },
    {
      refId: "UPI-IND-881919",
      orderId: "TT-ORD-9020",
      customer: "Siddharth Rao",
      amount: 3298,
      gateway: "UPI - PhonePe",
      utr: "549281749281",
      status: "Verified",
      time: "15 hours ago"
    },
    {
      refId: "CARD-AUTH-33019",
      orderId: "TT-ORD-9019",
      customer: "Priya Nair",
      amount: 1999,
      gateway: "Visa Card",
      utr: "AUTH-88271049",
      status: "Verified",
      time: "19 hours ago"
    },
    {
      refId: "COD-PEND-0091",
      orderId: "TT-ORD-9018",
      customer: "Manish Solanki",
      amount: 3598,
      gateway: "COD Cash",
      utr: "PENDING_DELIVERY",
      status: "Pending Delivery",
      time: "22 hours ago"
    }
  ],

  customers: [
    {
      id: "CUST-101",
      name: "Arjun Singhania",
      email: "arjun.s@outlook.com",
      city: "Mumbai",
      ordersCount: 7,
      totalSpent: 12450,
      tier: "Grail Collector (VIP)",
      lastOrder: "Today"
    },
    {
      id: "CUST-102",
      name: "Siddharth Rao",
      email: "sid.rao99@gmail.com",
      city: "Bengaluru",
      ordersCount: 4,
      totalSpent: 7890,
      tier: "Street Enthusiast",
      lastOrder: "Yesterday"
    },
    {
      id: "CUST-103",
      name: "Priya Nair",
      email: "priya.nair@icloud.com",
      city: "New Delhi",
      ordersCount: 5,
      totalSpent: 9940,
      tier: "Grail Collector (VIP)",
      lastOrder: "Yesterday"
    },
    {
      id: "CUST-104",
      name: "Manish Solanki",
      email: "manish.s@gmail.com",
      city: "Ahmedabad",
      ordersCount: 3,
      totalSpent: 5290,
      tier: "Street Member",
      lastOrder: "2 days ago"
    }
  ],

  settings: {
    storeName: "TEE AND TREND",
    tagline: "WEAR YOUR VIBE.",
    ownerName: "Raj Solanki",
    email: "concierge@teeandtrend.com",
    phone: "+91 98765 43210",
    currency: "INR (₹)",
    freeShippingThreshold: 999,
    standardShippingFee: 99,
    brandBio: "High-density heavyweight streetwear engineered for the contemporary Indian youth culture.",
    maintenanceMode: false,
    autoApproveUPI: true,
    upiId: "rajsolanki@okaxis",
    payeeName: "TEE AND TREND - Raj Solanki",
    razorpayKeyId: "rzp_test_1DP5mmOlF5G5ag",
    enableCod: true,
    enableUpiQr: true,
    enableRazorpay: true
  }
};
