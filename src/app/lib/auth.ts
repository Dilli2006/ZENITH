const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export type UserRole = "company" | "vendor";
export type VerificationStatus = "pending" | "pending_bank" | "verified" | "rejected";

export interface User {
  id: string;
  email: string;
  role: UserRole;
  companyName: string;
  gstNumber: string;
  phone: string;
  verificationStatus: VerificationStatus;
  isBankVerified: boolean;
}

export interface VendorDetails extends User {
  contactPerson: string;
  category: string;
  address: string;
  bankAccountNumber: string;
  bankIfsc: string;
  bankName: string;
  beneficiaryName?: string;
}

export interface CompanyDetails extends User {
  cinNumber?: string;
  directorName?: string;
  address?: string;
  gstCertificate?: string;
  companyRegistration?: string;
}

function getStoredToken(): string | null {
  return localStorage.getItem("zenith_token");
}

function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem("zenith_token", token);
  } else {
    localStorage.removeItem("zenith_token");
  }
}

function getCurrentUser(): User | null {
  const data = localStorage.getItem("zenith_current_user");
  return data ? JSON.parse(data) : null;
}

function setCurrentUser(user: User | null): void {
  if (user) {
    localStorage.setItem("zenith_current_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("zenith_current_user");
  }
}

function getAuthHeaders(): HeadersInit {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const authService = {
  login: async (email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.needsVerification) {
          return { success: true, user: data.user, needsBankVerification: true };
        }
        return { success: false, error: data.error || "Login failed" };
      }

      setStoredToken(data.token);
      setCurrentUser(data.user);
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, error: "Network error. Make sure backend is running." };
    }
  },

  registerVendor: async (data: {
    companyName: string;
    gstNumber: string;
    contactPerson: string;
    phone: string;
    email: string;
    password: string;
    category: string;
    address: string;
    bankAccountNumber: string;
    bankIfsc: string;
    bankName: string;
  }): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/register/vendor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.error || "Registration failed" };
      }

      setStoredToken(result.token);
      setCurrentUser(result.user);
      return { success: true };
    } catch (error) {
      return { success: false, error: "Network error" };
    }
  },

  registerCompany: async (data: {
    companyName: string;
    gstNumber: string;
    cinNumber: string;
    directorName: string;
    email: string;
    password: string;
    phone: string;
    address: string;
  }): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/register/company`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.error || "Registration failed" };
      }

      setStoredToken(result.token);
      setCurrentUser(result.user);
      return { success: true };
    } catch (error) {
      return { success: false, error: "Network error" };
    }
  },

  verifyBankPennyDrop: async (utrNumber: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/verify-bank`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ utrNumber }),
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.error || "Verification failed" };
      }

      const currentUser = getCurrentUser();
      if (currentUser) {
        setCurrentUser({ ...currentUser, verificationStatus: "verified", isBankVerified: true });
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: "Network error" };
    }
  },

  verifyCompany: async (): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/verify-company`, {
        method: "POST",
        headers: { ...getAuthHeaders() },
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false, error: result.error || "Verification failed" };
      }

      const currentUser = getCurrentUser();
      if (currentUser) {
        setCurrentUser({ ...currentUser, verificationStatus: "verified" });
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: "Network error" };
    }
  },

  getCurrentUser: (): User | null => {
    return getCurrentUser();
  },

  logout: (): void => {
    setStoredToken(null);
    setCurrentUser(null);
  },

  isAuthenticated: (): boolean => {
    return getStoredToken() !== null;
  },

  requiresVerification: (): boolean => {
    const user = getCurrentUser();
    if (!user) return false;
    return user.verificationStatus === "pending" || 
           user.verificationStatus === "pending_bank" ||
           (user.role === "vendor" && !user.isBankVerified);
  },

  demoLogin: async (role: "company" | "vendor"): Promise<{ success: boolean; user?: User }> => {
    try {
      const response = await fetch(`${API_URL}/auth/demo/${role}`, {
        method: "POST",
      });

      const result = await response.json();

      if (!response.ok) {
        return { success: false };
      }

      setStoredToken(result.token);
      setCurrentUser(result.user);
      return { success: true, user: result.user };
    } catch (error) {
      return { success: false };
    }
  },
};