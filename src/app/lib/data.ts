import { authService, User } from "./auth";

const STORAGE_KEY = "zenith_data";

export type VerificationStatus = "pending" | "verified" | "rejected";

export interface Vendor {
  id: string;
  userId: string;
  companyName: string;
  gstNumber: string;
  contactPerson: string;
  phone: string;
  email: string;
  category: string;
  address: string;
  bankAccountNumber: string;
  bankIfsc: string;
  bankName: string;
  beneficiaryName: string;
  isBankVerified: boolean;
  verificationStatus: VerificationStatus;
  createdAt: string;
}

export interface RFQItem {
  id: string;
  itemName: string;
  quantity: number;
  unit: string;
  specifications: string;
}

export interface RFQ {
  id: string;
  companyId: string;
  title: string;
  description: string;
  deadline: string;
  status: "draft" | "open" | "quoted" | "awarded" | "closed";
  items: RFQItem[];
  createdAt: string;
}

export interface Quote {
  id: string;
  rfqId: string;
  vendorId: string;
  amount: number;
  terms: string;
  deliveryDays: number;
  status: "submitted" | "under_review" | "accepted" | "rejected";
  createdAt: string;
}

export interface PurchaseOrder {
  id: string;
  quoteId: string;
  rfqId: string;
  companyId: string;
  vendorId: string;
  amount: number;
  status: "created" | "confirmed" | "shipped" | "delivered" | "completed";
  createdAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  companyId: string;
  vendorId: string;
  amount: number;
  status: "pending" | "processed" | "completed";
  transactionId: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  companyId: string;
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
  minQuantity: number;
  unitPrice: number;
  supplierId: string;
  lastUpdated: string;
}

interface DataStore {
  vendors: Vendor[];
  rfqs: RFQ[];
  quotes: Quote[];
  orders: PurchaseOrder[];
  payments: Payment[];
  inventory: InventoryItem[];
}

function generateId(): string {
  return "id_" + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

function getData(): DataStore {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    return JSON.parse(data);
  }
  return initializeDefaultData();
}

function saveData(data: DataStore): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function initializeDefaultData(): DataStore {
  const defaultData: DataStore = {
    vendors: [
      {
        id: "vendor_001",
        userId: "demo_vendor_001",
        companyName: "AlloyIndia Pvt Ltd",
        gstNumber: "29ABCDE1234F1Z5",
        contactPerson: "Rajesh Kumar",
        phone: "+91 98765 43210",
        email: "vendor@alloy.com",
        category: "Raw Materials",
        address: "123 Industrial Area, Chennai, Tamil Nadu",
        bankAccountNumber: "1234567890",
        bankIfsc: "HDFC0001234",
        bankName: "HDFC Bank",
        beneficiaryName: "AlloyIndia Pvt Ltd",
        isBankVerified: true,
        verificationStatus: "verified",
        createdAt: new Date().toISOString(),
      },
      {
        id: "vendor_002",
        userId: "vendor_user_002",
        companyName: "MetalWorks Chennai",
        gstNumber: "33AABCU9603R1ZM",
        contactPerson: "Suresh Babu",
        phone: "+91 87654 32109",
        email: "contact@metalworks.com",
        category: "Machinery",
        address: "456 Industrial Estate, Chennai, Tamil Nadu",
        bankAccountNumber: "9876543210",
        bankIfsc: "SBIN0001234",
        bankName: "State Bank of India",
        beneficiaryName: "MetalWorks Chennai",
        isBankVerified: true,
        verificationStatus: "verified",
        createdAt: new Date().toISOString(),
      },
      {
        id: "vendor_003",
        userId: "vendor_user_003",
        companyName: "SteelPro Industries",
        gstNumber: "27AABCU9603R1ZM",
        contactPerson: "Mahesh Patel",
        phone: "+91 76543 21098",
        email: "info@steelpro.com",
        category: "Raw Materials",
        address: "789 Steel Nagar, Mumbai, Maharashtra",
        bankAccountNumber: "5678901234",
        bankIfsc: "ICICI0001234",
        bankName: "ICICI Bank",
        beneficiaryName: "SteelPro Industries",
        isBankVerified: true,
        verificationStatus: "verified",
        createdAt: new Date().toISOString(),
      },
      {
        id: "vendor_004",
        userId: "vendor_user_004",
        companyName: "TechCircuit Solutions",
        gstNumber: "29TECHN1234F1Z5",
        contactPerson: "Arun Sharma",
        phone: "+91 65432 10987",
        email: "arun@techcircuit.com",
        category: "Electronics",
        address: "321 Tech Park, Bangalore, Karnataka",
        bankAccountNumber: "3456789012",
        bankIfsc: "KOTAK0001234",
        bankName: "Kotak Mahindra Bank",
        beneficiaryName: "TechCircuit Solutions",
        isBankVerified: false,
        verificationStatus: "pending",
        createdAt: new Date().toISOString(),
      },
    ],
    rfqs: [
      {
        id: "rfq_001",
        companyId: "demo_company_001",
        title: "Steel Rods (20mm)",
        description: "High-grade steel rods for manufacturing",
        deadline: "2026-04-20",
        status: "open",
        items: [
          { id: "item_001", itemName: "Steel Rods 20mm", quantity: 500, unit: "kg", specifications: "TMT Grade" },
        ],
        createdAt: "2026-04-05",
      },
      {
        id: "rfq_002",
        companyId: "demo_company_001",
        title: "Copper Wire (5kg)",
        description: "Pure copper wire for electrical applications",
        deadline: "2026-04-18",
        status: "quoted",
        items: [
          { id: "item_002", itemName: "Copper Wire 5kg", quantity: 100, unit: "kg", specifications: "99.9% pure" },
        ],
        createdAt: "2026-04-03",
      },
      {
        id: "rfq_003",
        companyId: "demo_company_001",
        title: "Circuit Boards",
        description: "PCB for electronic control units",
        deadline: "2026-04-25",
        status: "awarded",
        items: [
          { id: "item_003", itemName: "PCB Assembly", quantity: 200, unit: "pcs", specifications: "4-layer" },
        ],
        createdAt: "2026-04-01",
      },
      {
        id: "rfq_004",
        companyId: "demo_company_001",
        title: "Hydraulic Pumps",
        description: "Industrial hydraulic pumps for machinery",
        deadline: "2026-04-22",
        status: "open",
        items: [
          { id: "item_004", itemName: "Hydraulic Pump", quantity: 10, unit: "pcs", specifications: "50HP" },
        ],
        createdAt: "2026-04-06",
      },
    ],
    quotes: [
      {
        id: "quote_001",
        rfqId: "rfq_001",
        vendorId: "vendor_001",
        amount: 245000,
        terms: "Delivery within 7 days",
        deliveryDays: 7,
        status: "submitted",
        createdAt: "2026-04-07",
      },
      {
        id: "quote_002",
        rfqId: "rfq_001",
        vendorId: "vendor_002",
        amount: 260000,
        terms: "Delivery within 5 days",
        deliveryDays: 5,
        status: "submitted",
        createdAt: "2026-04-08",
      },
      {
        id: "quote_003",
        rfqId: "rfq_002",
        vendorId: "vendor_001",
        amount: 185000,
        terms: "Ex-works Chennai",
        deliveryDays: 10,
        status: "submitted",
        createdAt: "2026-04-06",
      },
      {
        id: "quote_004",
        rfqId: "rfq_003",
        vendorId: "vendor_003",
        amount: 320000,
        terms: "Including taxes",
        deliveryDays: 14,
        status: "accepted",
        createdAt: "2026-04-04",
      },
    ],
    orders: [
      {
        id: "po_001",
        quoteId: "quote_004",
        rfqId: "rfq_003",
        companyId: "demo_company_001",
        vendorId: "vendor_003",
        amount: 320000,
        status: "shipped",
        createdAt: "2026-04-05",
      },
      {
        id: "po_002",
        quoteId: "quote_004",
        rfqId: "rfq_003",
        companyId: "demo_company_001",
        vendorId: "vendor_003",
        amount: 320000,
        status: "delivered",
        createdAt: "2026-04-01",
      },
    ],
    payments: [
      {
        id: "payment_001",
        orderId: "po_002",
        companyId: "demo_company_001",
        vendorId: "vendor_003",
        amount: 320000,
        status: "completed",
        transactionId: "TXN123456789",
        createdAt: "2026-04-08",
      },
    ],
    inventory: [
      {
        id: "inv_001",
        companyId: "demo_company_001",
        itemName: "Steel Rods 20mm",
        category: "Raw Materials",
        quantity: 1500,
        unit: "kg",
        minQuantity: 500,
        unitPrice: 45,
        supplierId: "vendor_001",
        lastUpdated: "2026-04-09",
      },
      {
        id: "inv_002",
        companyId: "demo_company_001",
        itemName: "Copper Wire",
        category: "Electronics",
        quantity: 200,
        unit: "kg",
        minQuantity: 100,
        unitPrice: 380,
        supplierId: "vendor_001",
        lastUpdated: "2026-04-09",
      },
      {
        id: "inv_003",
        companyId: "demo_company_001",
        itemName: "Circuit Boards",
        category: "Electronics",
        quantity: 50,
        unit: "pcs",
        minQuantity: 100,
        unitPrice: 1200,
        supplierId: "vendor_003",
        lastUpdated: "2026-04-08",
      },
    ],
  };

  saveData(defaultData);
  return defaultData;
}

export const dataService = {
  initialize: () => {
    getData();
  },

  getAllVendors: (): Vendor[] => {
    return getData().vendors;
  },

  getVendorById: (id: string): Vendor | undefined => {
    return getData().vendors.find(v => v.id === id);
  },

  addVendor: (vendor: Omit<Vendor, "id" | "createdAt">): Vendor => {
    const data = getData();
    const newVendor: Vendor = {
      ...vendor,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    data.vendors.push(newVendor);
    saveData(data);
    return newVendor;
  },

  updateVendor: (id: string, updates: Partial<Vendor>): Vendor | undefined => {
    const data = getData();
    const index = data.vendors.findIndex(v => v.id === id);
    if (index === -1) return undefined;
    data.vendors[index] = { ...data.vendors[index], ...updates };
    saveData(data);
    return data.vendors[index];
  },

  verifyVendor: (id: string): Vendor | undefined => {
    return dataService.updateVendor(id, { 
      verificationStatus: "verified",
      isBankVerified: true 
    });
  },

  getAllRFQs: (companyId?: string): RFQ[] => {
    const data = getData();
    if (companyId) {
      return data.rfqs.filter(r => r.companyId === companyId);
    }
    return data.rfqs;
  },

  getRFQById: (id: string): RFQ | undefined => {
    return getData().rfqs.find(r => r.id === id);
  },

  createRFQ: (rfq: Omit<RFQ, "id" | "createdAt">): RFQ => {
    const data = getData();
    const newRFQ: RFQ = {
      ...rfq,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    data.rfqs.push(newRFQ);
    saveData(data);
    return newRFQ;
  },

  updateRFQ: (id: string, updates: Partial<RFQ>): RFQ | undefined => {
    const data = getData();
    const index = data.rfqs.findIndex(r => r.id === id);
    if (index === -1) return undefined;
    data.rfqs[index] = { ...data.rfqs[index], ...updates };
    saveData(data);
    return data.rfqs[index];
  },

  getQuotesForRFQ: (rfqId: string): Quote[] => {
    return getData().quotes.filter(q => q.rfqId === rfqId);
  },

  getQuotesForVendor: (vendorId: string): Quote[] => {
    return getData().quotes.filter(q => q.vendorId === vendorId);
  },

  submitQuote: (quote: Omit<Quote, "id" | "createdAt">): Quote => {
    const data = getData();
    const newQuote: Quote = {
      ...quote,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    data.quotes.push(newQuote);
    saveData(data);
    return newQuote;
  },

  updateQuoteStatus: (id: string, status: Quote["status"]): Quote | undefined => {
    const data = getData();
    const index = data.quotes.findIndex(q => q.id === id);
    if (index === -1) return undefined;
    data.quotes[index] = { ...data.quotes[index], status };
    saveData(data);
    return data.quotes[index];
  },

  acceptQuote: (quoteId: string): PurchaseOrder | undefined => {
    const data = getData();
    const quote = data.quotes.find(q => q.id === quoteId);
    if (!quote) return undefined;

    const rfq = data.rfqs.find(r => r.id === quote.rfqId);
    if (!rfq) return undefined;

    quote.status = "accepted";
    rfq.status = "awarded";

    const newOrder: PurchaseOrder = {
      id: generateId(),
      quoteId: quote.id,
      rfqId: quote.rfqId,
      companyId: quote.rfqId.includes("demo") ? "demo_company_001" : rfq.companyId,
      vendorId: quote.vendorId,
      amount: quote.amount,
      status: "created",
      createdAt: new Date().toISOString(),
    };

    data.orders.push(newOrder);
    saveData(data);
    return newOrder;
  },

  getOrdersForCompany: (companyId: string): PurchaseOrder[] => {
    return getData().orders.filter(o => o.companyId === companyId);
  },

  getOrdersForVendor: (vendorId: string): PurchaseOrder[] => {
    return getData().orders.filter(o => o.vendorId === vendorId);
  },

  updateOrderStatus: (id: string, status: PurchaseOrder["status"]): PurchaseOrder | undefined => {
    const data = getData();
    const index = data.orders.findIndex(o => o.id === id);
    if (index === -1) return undefined;
    data.orders[index] = { ...data.orders[index], status };
    saveData(data);
    return data.orders[index];
  },

  getPaymentsForVendor: (vendorId: string): Payment[] => {
    return getData().payments.filter(p => p.vendorId === vendorId);
  },

  getPaymentsForCompany: (companyId: string): Payment[] => {
    return getData().payments.filter(p => p.companyId === companyId);
  },

  createPayment: (payment: Omit<Payment, "id" | "createdAt">): Payment => {
    const data = getData();
    const newPayment: Payment = {
      ...payment,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    data.payments.push(newPayment);
    saveData(data);
    return newPayment;
  },

  getInventory: (companyId: string): InventoryItem[] => {
    return getData().inventory.filter(i => i.companyId === companyId);
  },

  addInventoryItem: (item: Omit<InventoryItem, "id" | "lastUpdated">): InventoryItem => {
    const data = getData();
    const newItem: InventoryItem = {
      ...item,
      id: generateId(),
      lastUpdated: new Date().toISOString(),
    };
    data.inventory.push(newItem);
    saveData(data);
    return newItem;
  },

  updateInventoryItem: (id: string, updates: Partial<InventoryItem>): InventoryItem | undefined => {
    const data = getData();
    const index = data.inventory.findIndex(i => i.id === id);
    if (index === -1) return undefined;
    data.inventory[index] = { 
      ...data.inventory[index], 
      ...updates,
      lastUpdated: new Date().toISOString()
    };
    saveData(data);
    return data.inventory[index];
  },

  getDashboardStats: (companyId: string) => {
    const data = getData();
    const orders = data.orders.filter(o => o.companyId === companyId);
    const payments = data.payments.filter(p => p.companyId === companyId);
    const rfqs = data.rfqs.filter(r => r.companyId === companyId);
    const quotes = data.quotes.filter(q => {
      const rfq = data.rfqs.find(r => r.id === q.rfqId);
      return rfq && rfq.companyId === companyId;
    });

    const totalSpend = orders.reduce((sum, o) => sum + o.amount, 0);
    const pendingPayments = payments.filter(p => p.status === "pending").reduce((sum, p) => sum + p.amount, 0);
    const activeRFQs = rfqs.filter(r => r.status === "open" || r.status === "quoted").length;
    const verifiedVendors = data.vendors.filter(v => v.verificationStatus === "verified").length;
    const pendingQuotes = quotes.filter(q => q.status === "submitted").length;

    return {
      totalSpend,
      pendingPayments,
      activeRFQs,
      verifiedVendors,
      pendingQuotes,
      totalOrders: orders.length,
      completedOrders: orders.filter(o => o.status === "completed").length,
    };
  },

  getVendorDashboardStats: (vendorId: string) => {
    const data = getData();
    const orders = data.orders.filter(o => o.vendorId === vendorId);
    const payments = data.payments.filter(p => p.vendorId === vendorId);
    const quotes = data.quotes.filter(q => q.vendorId === vendorId);
    const rfqs = data.rfqs.filter(r => r.status === "open");

    const totalRevenue = payments.filter(p => p.status === "completed").reduce((sum, p) => sum + p.amount, 0);
    const pendingPayments = payments.filter(p => p.status === "pending").reduce((sum, p) => sum + p.amount, 0);
    const activeOrders = orders.filter(o => o.status !== "completed" && o.status !== "delivered").length;
    const openRFQs = rfqs.length;
    const submittedQuotes = quotes.filter(q => q.status === "submitted").length;
    const acceptedQuotes = quotes.filter(q => q.status === "accepted").length;

    return {
      totalRevenue,
      pendingPayments,
      activeOrders,
      openRFQs,
      submittedQuotes,
      acceptedQuotes,
      totalOrders: orders.length,
    };
  },

  getVendorRFQs: (): RFQ[] => {
    return getData().rfqs.filter(r => r.status === "open");
  },

  getRFQWithQuotes: (rfqId: string) => {
    const data = getData();
    const rfq = data.rfqs.find(r => r.id === rfqId);
    if (!rfq) return null;
    
    const quotes = data.quotes.filter(q => q.rfqId === rfqId).map(quote => {
      const vendor = data.vendors.find(v => v.id === quote.vendorId);
      return { ...quote, vendor };
    });
    
    return { rfq, quotes };
  },

  clearAllData: () => {
    localStorage.removeItem(STORAGE_KEY);
    initializeDefaultData();
  },
};
