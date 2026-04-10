import { authService, User } from "./auth";

const API_URL = import.meta.env.VITE_API_URL || "https://zenith-procurement-erp.vercel.app/api";

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("zenith_token");
  return token ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
}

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
  bankAccountNumber?: string;
  bankIfsc?: string;
  bankName?: string;
  beneficiaryName?: string;
  isBankVerified: boolean;
  verificationStatus: string;
  createdAt: string;
}

export interface RFQItem {
  id: string;
  itemName: string;
  quantity: number;
  unit: string;
  specifications?: string;
}

export interface RFQ {
  id: string;
  companyId: string;
  title: string;
  description?: string;
  deadline: string;
  status: string;
  items: RFQItem[];
  createdAt: string;
}

export interface Quote {
  id: string;
  rfqId: string;
  vendorId: string;
  amount: number;
  terms?: string;
  deliveryDays: number;
  status: string;
  createdAt: string;
}

export interface PurchaseOrder {
  id: string;
  quoteId: string;
  rfqId: string;
  companyId: string;
  vendorId: string;
  amount: number;
  status: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  companyId: string;
  vendorId: string;
  amount: number;
  status: string;
  transactionId?: string;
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
  supplierId?: string;
  lastUpdated: string;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || "Request failed");
  }
  return response.json();
}

export const api = {
  vendors: {
    getAll: async (): Promise<Vendor[]> => {
      const response = await fetch(`${API_URL}/vendors`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    getById: async (id: string): Promise<Vendor> => {
      const response = await fetch(`${API_URL}/vendors/${id}`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    create: async (data: Partial<Vendor>): Promise<Vendor> => {
      const response = await fetch(`${API_URL}/vendors`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    update: async (id: string, data: Partial<Vendor>): Promise<Vendor> => {
      const response = await fetch(`${API_URL}/vendors/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    verify: async (id: string): Promise<Vendor> => {
      const response = await fetch(`${API_URL}/vendors/${id}/verify`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },
  },

  rfqs: {
    getAll: async (): Promise<RFQ[]> => {
      const response = await fetch(`${API_URL}/rfqs`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    getById: async (id: string): Promise<RFQ> => {
      const response = await fetch(`${API_URL}/rfqs/${id}`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    create: async (data: { title: string; description?: string; deadline: string; items: Omit<RFQItem, "id">[] }): Promise<RFQ> => {
      const response = await fetch(`${API_URL}/rfqs`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    update: async (id: string, data: Partial<RFQ>): Promise<RFQ> => {
      const response = await fetch(`${API_URL}/rfqs/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    delete: async (id: string): Promise<void> => {
      const response = await fetch(`${API_URL}/rfqs/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Delete failed");
    },
    getOpen: async (): Promise<RFQ[]> => {
      const response = await fetch(`${API_URL}/rfqs/open`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
  },

  quotes: {
    getForRFQ: async (rfqId: string): Promise<Quote[]> => {
      const response = await fetch(`${API_URL}/quotes/rfq/${rfqId}`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    getForVendor: async (): Promise<Quote[]> => {
      const response = await fetch(`${API_URL}/quotes/vendor`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    submit: async (data: { rfqId: string; amount: number; terms?: string; deliveryDays: number }): Promise<Quote> => {
      const response = await fetch(`${API_URL}/quotes`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    accept: async (id: string): Promise<PurchaseOrder> => {
      const response = await fetch(`${API_URL}/quotes/${id}/accept`, {
        method: "PUT",
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },
    reject: async (id: string): Promise<Quote> => {
      const response = await fetch(`${API_URL}/quotes/${id}/reject`, {
        method: "PUT",
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },
  },

  orders: {
    getAll: async (): Promise<PurchaseOrder[]> => {
      const response = await fetch(`${API_URL}/orders`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    getById: async (id: string): Promise<PurchaseOrder> => {
      const response = await fetch(`${API_URL}/orders/${id}`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    updateStatus: async (id: string, status: string): Promise<PurchaseOrder> => {
      const response = await fetch(`${API_URL}/orders/${id}/status`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });
      return handleResponse(response);
    },
  },

  payments: {
    getAll: async (): Promise<Payment[]> => {
      const response = await fetch(`${API_URL}/payments`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    create: async (data: { orderId: string; amount: number }): Promise<Payment> => {
      const response = await fetch(`${API_URL}/payments`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    process: async (id: string, status: string, transactionId?: string): Promise<Payment> => {
      const response = await fetch(`${API_URL}/payments/${id}/process`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status, transactionId }),
      });
      return handleResponse(response);
    },
  },

  inventory: {
    getAll: async (): Promise<InventoryItem[]> => {
      const response = await fetch(`${API_URL}/inventory`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    create: async (data: Omit<InventoryItem, "id" | "lastUpdated">): Promise<InventoryItem> => {
      const response = await fetch(`${API_URL}/inventory`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    update: async (id: string, data: Partial<InventoryItem>): Promise<InventoryItem> => {
      const response = await fetch(`${API_URL}/inventory/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return handleResponse(response);
    },
    delete: async (id: string): Promise<void> => {
      const response = await fetch(`${API_URL}/inventory/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Delete failed");
    },
  },

  dashboard: {
    getCompanyStats: async () => {
      const response = await fetch(`${API_URL}/dashboard/company`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    getVendorStats: async () => {
      const response = await fetch(`${API_URL}/dashboard/vendor`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
  },

  ai: {
    analyze43BH: async (vendorId: string, invoiceAmount: number, invoiceDate: string) => {
      const response = await fetch(`${API_URL}/ai/43bh`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ vendorId, invoiceAmount, invoiceDate }),
      });
      return handleResponse(response);
    },
    analyzeSupplyChainRisk: async (materialName: string) => {
      const response = await fetch(`${API_URL}/ai/supply-chain`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ materialName }),
      });
      return handleResponse(response);
    },
    analyzeESG: async (vendorId: string) => {
      const response = await fetch(`${API_URL}/ai/esg`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ vendorId }),
      });
      return handleResponse(response);
    },
    verifyStartupIndia: async (vendorName: string) => {
      const response = await fetch(`${API_URL}/ai/startup-verify`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ vendorName }),
      });
      return handleResponse(response);
    },
    extractFromImage: async (imageData: string) => {
      const response = await fetch(`${API_URL}/ai/extract-bill`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ imageData }),
      });
      return handleResponse(response);
    },
    generateTReDSMessage: async (invoiceAmount: number, invoiceNumber: string, vendorName: string) => {
      const response = await fetch(`${API_URL}/ai/treds`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ invoiceAmount, invoiceNumber, vendorName }),
      });
      return handleResponse(response);
    },
    generateSmartContract: async (orderId: string, amount: number, vendorWallet: string) => {
      const response = await fetch(`${API_URL}/ai/smart-contract`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ orderId, amount, vendorWallet }),
      });
      return handleResponse(response);
    },
    extractCompanyInfo: async (url: string) => {
      const response = await fetch(`${API_URL}/ai/extract-company`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({ url }),
      });
      return handleResponse(response);
    },
  },

  agent: {
    getStatus: async () => {
      const response = await fetch(`${API_URL}/agent/status`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    updateConfig: async (config: Record<string, any>) => {
      const response = await fetch(`${API_URL}/agent/config`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(config),
      });
      return handleResponse(response);
    },
    trigger: async () => {
      const response = await fetch(`${API_URL}/agent/trigger`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },
    getLogs: async (limit = 50) => {
      const response = await fetch(`${API_URL}/agent/logs?limit=${limit}`, { headers: getAuthHeaders() });
      return handleResponse(response);
    },
    simulate: async () => {
      const response = await fetch(`${API_URL}/agent/simulate`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      return handleResponse(response);
    },
    getStreamUrl: () => `${API_URL}/agent/stream`,
  },
};