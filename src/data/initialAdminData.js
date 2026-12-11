export const initialAdminData = {
  stats: {
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
    liveShoppers: 1,
    revenueGrowth: "Live",
    ordersGrowth: "Live"
  },
  
  weeklySales: [],
  categorySales: [
    { name: "Oversized Tees", percentage: 35, color: "#10B981" },
    { name: "Polo T-Shirts", percentage: 30, color: "#3B82F6" },
    { name: "Sweatshirts", percentage: 20, color: "#F59E0B" },
    { name: "Hoodies", percentage: 15, color: "#EC4899" }
  ],

  orders: [],
  payments: [],
  customers: [],

  settings: {
    storeName: "TEE AND TREND",
    tagline: "WEAR YOUR VIBE.",
    ownerName: "Raj Solanki",
    email: "rajsolanki3813@gmail.com",
    phone: "+91 96015 70814",
    ownerNotificationPhone: "9601570814",
    currency: "INR (₹)",
    morbiShippingFee: 40,
    outsideMorbiShippingFee: 60,
    standardShippingFee: 60,
    brandBio: "Original 240+ GSM heavyweight streetwear designed and produced by Raj Solanki.",
    maintenanceMode: false,
    autoApproveUPI: true,
    upiId: "rajsolanki23726@oksbi",
    qrCodeImage: "/images/upi-qr-code.jpeg",
    payeeName: "TEE AND TREND - Raj Solanki",
    razorpayKeyId: "rzp_test_1DP5mmOlF5G5ag",
    razorpayKeySecret: "",
    enableUpiQr: true,
    enableRazorpay: true
  },

  notifications: []
};
