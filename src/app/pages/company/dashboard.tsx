import { useEffect, useState } from "react";
import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, AlertCircle, Sparkles } from "lucide-react";
import { authService } from "../../lib/auth";
import { api } from "../../lib/api";
import { useNavigate } from "react-router";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const spendData = [
  { month: "Oct", amount: 320000 },
  { month: "Nov", amount: 380000 },
  { month: "Dec", amount: 350000 },
  { month: "Jan", amount: 420000 },
  { month: "Feb", amount: 390000 },
  { month: "Mar", amount: 450000 },
];

const categoryData = [
  { name: "Raw Materials", value: 45, color: "#4F46E5" },
  { name: "Electronics", value: 25, color: "#16A34A" },
  { name: "Machinery", value: 20, color: "#D97706" },
  { name: "Others", value: 10, color: "#6B7280" },
];

const aiInsights = [
  {
    title: "Potential Savings Identified",
    description: "3 vendors offering Steel Rods at 8-12% lower than current average price",
    impact: "Save ₹45,000",
    type: "success",
  },
  {
    title: "Price Anomaly Detected",
    description: "Circuit Boards quote from VendorXYZ is 25% higher than market average",
    impact: "Review needed",
    type: "warning",
  },
  {
    title: "Vendor Performance Alert",
    description: "AlloyIndia Pvt Ltd has delivered 95% on-time in last 30 days",
    impact: "Preferred vendor",
    type: "info",
  },
];

export function CompanyDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [recentRFQs, setRecentRFQs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      const user = authService.getCurrentUser();
      if (!user) {
        navigate("/login");
        return;
      }
      
      try {
        const [statsData, rfqsData] = await Promise.all([
          api.dashboard.getCompanyStats(),
          api.rfqs.getAll(),
        ]);
        setStats(statsData);
        setRecentRFQs(rfqsData.slice(0, 5));
      } catch (error) {
        console.error("Failed to load company dashboard data:", error);
        setStats({
          totalSpend: 1450000,
          pendingPayments: 230000,
          activeRFQs: 12,
          totalRFQs: 45,
          verifiedVendors: 24,
          pendingQuotes: 8,
          totalOrders: 156,
          completedOrders: 142
        });
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const formatCurrency = (amount: number) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    return `₹${amount.toLocaleString()}`;
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "awarded":
      case "completed":
      case "verified":
        return "success";
      case "pending":
      case "open":
      case "submitted":
        return "warning";
      case "rejected":
      case "closed":
        return "danger";
      default:
        return "default";
    }
  };

  const getVendorName = (vendorId: string) => {
    return "Vendor";
  };

  const getQuoteCount = (rfqId: string) => {
    const rfq = recentRFQs.find(r => r.id === rfqId);
    return rfq?.quotes?.length || 0;
  };

  if (loading || !stats) {
    return (
      <Layout type="company" title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout type="company" title="Dashboard">
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-secondary mb-1">Total Spend</p>
                  <h3 className="text-2xl font-semibold text-foreground">{formatCurrency(stats.totalSpend)}</h3>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-[#16A34A]" />
                    <span className="text-sm font-medium text-[#16A34A]">+12.5%</span>
                    <span className="text-sm text-muted">vs last month</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-[#EEF2FF] rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-secondary mb-1">Active RFQs</p>
                  <h3 className="text-2xl font-semibold text-foreground">{stats.activeRFQs}</h3>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-[#16A34A]" />
                    <span className="text-sm font-medium text-[#16A34A]">+8</span>
                    <span className="text-sm text-muted">this month</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-[#EEF2FF] rounded-lg flex items-center justify-center">
                  <ShoppingCart className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-secondary mb-1">Active Vendors</p>
                  <h3 className="text-2xl font-semibold text-foreground">{stats.verifiedVendors}</h3>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingDown className="w-4 h-4 text-[#DC2626]" />
                    <span className="text-sm font-medium text-[#DC2626]">-3</span>
                    <span className="text-sm text-muted">vs last month</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-[#EEF2FF] rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-secondary mb-1">Pending Quotes</p>
                  <h3 className="text-2xl font-semibold text-foreground">{stats.pendingQuotes}</h3>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingDown className="w-4 h-4 text-[#DC2626]" />
                    <span className="text-sm font-medium text-[#DC2626]">-5</span>
                    <span className="text-sm text-muted">vs last month</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-[#EEF2FF] rounded-lg flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <CardTitle>AI Insights & Recommendations</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {aiInsights.map((insight, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 p-4 bg-background rounded-lg border border-border"
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-2 ${
                      insight.type === "success"
                        ? "bg-[#16A34A]"
                        : insight.type === "warning"
                        ? "bg-[#D97706]"
                        : "bg-primary"
                    }`}
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-foreground mb-1">{insight.title}</h4>
                    <p className="text-sm text-secondary">{insight.description}</p>
                  </div>
                  <Badge variant={insight.type === "success" ? "success" : insight.type === "warning" ? "warning" : "default"}>
                    {insight.impact}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Procurement Spend Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={spendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="month" stroke="#6B7280" style={{ fontSize: "12px" }} />
                  <YAxis stroke="#6B7280" style={{ fontSize: "12px" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #E5E7EB",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [`₹${value.toLocaleString()}`, "Amount"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#4F46E5"
                    strokeWidth={2}
                    dot={{ fill: "#4F46E5", r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Spend by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent RFQs */}
        <Card>
          <CardHeader>
            <CardTitle>Recent RFQs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">RFQ ID</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Title</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Items</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Quotes</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Deadline</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRFQs.map((rfq) => (
                    <tr key={rfq.id} className="border-b border-border hover:bg-accent transition-colors cursor-pointer">
                      <td className="py-3 px-4 text-sm font-medium text-primary">{rfq.id.toUpperCase().slice(-8)}</td>
                      <td className="py-3 px-4 text-sm text-foreground">{rfq.title}</td>
                      <td className="py-3 px-4 text-sm text-secondary">{rfq.items?.length || 0} items</td>
                      <td className="py-3 px-4 text-sm text-secondary">{getQuoteCount(rfq.id)} quotes</td>
                      <td className="py-3 px-4">
                        <Badge variant={getStatusVariant(rfq.status)}>{rfq.status}</Badge>
                      </td>
                      <td className="py-3 px-4 text-sm text-secondary">{rfq.deadline}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
