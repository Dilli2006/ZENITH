import { useState, useEffect } from "react";
import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Shield, AlertTriangle, DollarSign, TrendingUp, Clock, CheckCircle } from "lucide-react";
import { LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { toast } from "sonner";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const budgetData = [
  { month: "Oct", budget: 45, actual: 42 },
  { month: "Nov", budget: 45, actual: 48 },
  { month: "Dec", budget: 45, actual: 43 },
  { month: "Jan", budget: 45, actual: 52 },
  { month: "Feb", budget: 45, actual: 47 },
  { month: "Mar", budget: 45, actual: 45 },
];

const departmentSpend = [
  { name: "Production", value: 45, color: "#4F46E5" },
  { name: "R&D", value: 25, color: "#16A34A" },
  { name: "Maintenance", value: 20, color: "#D97706" },
  { name: "Others", value: 10, color: "#6B7280" },
];

interface PaymentRecord {
  id: string;
  orderId: string;
  amount: number;
  status: string;
  transactionId?: string;
  createdAt: string;
  order?: {
    rfq?: { title: string };
    vendor?: { user?: { companyName: string } };
  };
  vendor?: {
    user?: { companyName: string };
  };
}

export function Finance() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      const response = await fetch(`${API_URL}/payments`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('zenith_token')}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Failed to load payments');
      const data = await response.json();
      setPayments(data);
    } catch (error) {
      console.error('Failed to load payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalSpend = payments.reduce((sum, p) => sum + p.amount, 0);
  const paidAmount = payments.filter(p => p.status === 'completed' || p.status === 'processed').reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);

  const formatCurrency = (amount: number) => {
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
    return `₹${amount.toLocaleString()}`;
  };

  const formatAmount = (amount: number) => `₹${amount.toLocaleString()}`;

  const getVendorName = (payment: PaymentRecord): string => {
    return payment.vendor?.user?.companyName
      || payment.order?.vendor?.user?.companyName
      || 'N/A';
  };

  return (
    <Layout type="company" title="Finance">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#EEF2FF] rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-secondary">Total Procurement</p>
                  <h3 className="text-xl font-semibold text-foreground">{formatCurrency(totalSpend)}</h3>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#DCFCE7] rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-[#16A34A]" />
                </div>
                <div>
                  <p className="text-sm text-secondary">Paid</p>
                  <h3 className="text-xl font-semibold text-foreground">{formatCurrency(paidAmount)}</h3>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#FEF3C7] rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-[#D97706]" />
                </div>
                <div>
                  <p className="text-sm text-secondary">Pending Payments</p>
                  <h3 className="text-xl font-semibold text-foreground">{formatCurrency(pendingAmount)}</h3>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#EEF2FF] rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-secondary">Transactions</p>
                  <h3 className="text-xl font-semibold text-foreground">{payments.length}</h3>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {pendingAmount > 0 && (
          <Card className="bg-[#FEF3C7] border-[#FDE68A]">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-[#D97706] flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Sec 43B(h) Compliance</h3>
                  <p className="text-sm text-secondary mb-3">
                    {payments.filter(p => p.status === 'pending').length} pending MSME payment(s) totaling {formatAmount(pendingAmount)}. Payments must be processed within 45 days per Section 43B(h).
                  </p>
                  <div className="flex gap-2">
                    <Badge variant="warning">Requires Action</Badge>
                    <Badge variant="secondary">Auto-tracked by ZEROQ Agent</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Budget vs Actual Spend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={budgetData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="month" stroke="#6B7280" style={{ fontSize: "12px" }} />
                  <YAxis stroke="#6B7280" style={{ fontSize: "12px" }} />
                  <Tooltip contentStyle={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: "8px" }} />
                  <Line type="monotone" dataKey="budget" stroke="#6B7280" strokeWidth={2} strokeDasharray="5 5" />
                  <Line type="monotone" dataKey="actual" stroke="#4F46E5" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Spend by Department</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={departmentSpend}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {departmentSpend.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : payments.length === 0 ? (
                <div className="text-center py-8">
                  <DollarSign className="w-10 h-10 text-muted mx-auto mb-3" />
                  <p className="text-sm text-secondary">No transactions recorded yet</p>
                  <p className="text-xs text-muted mt-1">Transactions will appear here when the agent places orders</p>
                </div>
              ) : (
                payments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-accent transition-colors">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{getVendorName(payment)}</p>
                      <p className="text-xs text-secondary mt-0.5">
                        {payment.transactionId || `TXN-${payment.id.slice(-8).toUpperCase()}`} &bull; {new Date(payment.createdAt).toLocaleDateString()}
                      </p>
                      {payment.order?.rfq?.title && (
                        <p className="text-xs text-muted mt-0.5">{payment.order.rfq.title}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-sm font-semibold text-foreground">{formatAmount(payment.amount)}</p>
                      <Badge variant={
                        payment.status === "completed" || payment.status === "processed" ? "success" :
                        payment.status === "pending" ? "warning" : "secondary"
                      }>
                        {payment.status}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
