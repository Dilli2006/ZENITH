import { api } from "./api";

export interface AIResult {
  success: boolean;
  data?: any;
  error?: string;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const aiService = {

  // COMPANY FEATURES

  // 1. Section 43B(h) Profit-Shield - MSME Tax Compliance
  async analyze43BH(vendorId: string, invoiceAmount: number, invoiceDate: string): Promise<AIResult> {
    try {
      const response = await api.ai.analyze43BH(vendorId, invoiceAmount, invoiceDate);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // 2. Anticipatory Sourcing Agent - Supply Chain Risk
  async analyzeSupplyChainRisk(materialName: string): Promise<AIResult> {
    try {
      const response = await api.ai.analyzeSupplyChainRisk(materialName);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // 3. BRSR Green Auditor - ESG Compliance
  async analyzeESG(vendorId: string): Promise<AIResult> {
    try {
      const response = await api.ai.analyzeESG(vendorId);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // 4. DPI/Startup India Bridge - Startup Verification
  async verifyStartupIndia(vendorName: string): Promise<AIResult> {
    try {
      const response = await api.ai.verifyStartupIndia(vendorName);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // VENDOR FEATURES

  // 5. Multi-Modal Vision AI - Bill Extraction
  async extractFromImage(imageData: string): Promise<AIResult> {
    try {
      const response = await api.ai.extractFromImage(imageData);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // 6. TReDS-Linked Cash - Invoice Discounting Guide
  async generateTReDSMessage(invoiceAmount: number, invoiceNumber: string, vendorName: string): Promise<AIResult> {
    try {
      const response = await api.ai.generateTReDSMessage(invoiceAmount, invoiceNumber, vendorName);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // 7. ONDC & e-Rupee Mesh - Smart Contract Logic
  async generateSmartContract(orderId: string, amount: number, vendorWallet: string): Promise<AIResult> {
    try {
      const response = await api.ai.generateSmartContract(orderId, amount, vendorWallet);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // 8. Autofill Registration - Scrape Company Info
  async extractCompanyInfo(url: string): Promise<AIResult> {
    try {
      const response = await api.ai.extractCompanyInfo(url);
      return { success: true, data: response.data };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
};