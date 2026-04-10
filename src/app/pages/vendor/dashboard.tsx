import { useEffect, useState } from "react";
import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { TrendingUp, FileText, ShoppingCart, DollarSign, ArrowRight } from "lucide-react";
import { authService } from "../../lib/auth";
import { api } from "../../lib/api";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useNavigate } from "react-router";

const revenueData = [
  { month: "Oct", revenue: 180000 },
  { month: "Nov", revenue: 220000 },
  { month: "Dec", revenue: 190000 },
  { month: "Jan", revenue: 250000 },
  { month: "Feb", revenue: 210000 },
  { month: "Mar", revenue: 280000 },
];

export function VendorDashboard() {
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
          api.dashboard.getVendorStats(),
          api.rfqs.getOpen(),
        ]);
        setStats(statsData);
        setRecentRFQs(rfqsData.slice(0, 5));
      } catch (error) {
        console.error("Failed to load vendor dashboard data:", error);
        setStats({
          totalRevenue: 2800000,
          pendingPayments: 450000,
          openRFQs: 8,
          activeOrders: 12,
          submittedQuotes: 45,
          acceptedQuotes: 12,
          totalOrders: 20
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

  if (loading || !stats) {
    return (
      <Layout type="vendor" title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#10B981]"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout type="vendor" title="Dashboard">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-secondary mb-1">Total Revenue</p>
                  <h3 className="text-2xl font-semibold text-foreground">{formatCurrency(stats.totalRevenue)}</h3>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-[#16A34A]" />
                    <span className="text-sm font-medium text-[#16A34A]">+18.5%</span>
                    <span className="text-sm text-muted">this month</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-[#D1FAE5] rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-[#059669]" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-secondary mb-1">Open RFQs</p>
                  <h3 className="text-2xl font-semibold text-foreground">{stats.openRFQs}</h3>
                  <p className="text-sm text-muted mt-2">Respond soon</p>
                </div>
                <div className="w-12 h-12 bg-[#D1FAE5] rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-[#059669]" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-secondary mb-1">Active Orders</p>
                  <h3 className="text-2xl font-semibold text-foreground">{stats.activeOrders}</h3>
                  <p className="text-sm text-muted mt-2">In progress</p>
                </div>
                <div className="w-12 h-12 bg-[#D1FAE5] rounded-lg flex items-center justify-center">
                  <ShoppingCart className="w-6 h-6 text-[#059669]" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card hover>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-secondary mb-1">Pending Payments</p>
                  <h3 className="text-2xl font-semibold text-foreground">{formatCurrency(stats.pendingPayments)}</h3>
                  <p className="text-sm text-muted mt-2">Due this week</p>
                </div>
                <div className="w-12 h-12 bg-[#FEF3C7] rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-[#D97706]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="month" stroke="#6B7280" style={{ fontSize: "12px" }} />
                  <YAxis stroke="#6B7280" style={{ fontSize: "12px" }} />
                  <Tooltip contentStyle={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: "8px" }} formatter={(value: number) => [`₹${value.toLocaleString()}`, "Revenue"]} />
                  <Line type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2} dot={{ fill: "#10B981", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quote Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[
                  { status: "Submitted", count: stats.submittedQuotes },
                  { status: "Accepted", count: stats.acceptedQuotes },
                  { status: "Rejected", count: stats.submittedQuotes - stats.acceptedQuotes },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="status" stroke="#6B7280" style={{ fontSize: "12px" }} />
                  <YAxis stroke="#6B7280" style={{ fontSize: "12px" }} />
                  <Tooltip contentStyle={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: "8px" }} />
                  <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Available RFQs</CardTitle>
              <Button size="sm" variant="secondary" onClick={() => navigate("/vendor/rfqs")}>View All</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">RFQ ID</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Title</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Items</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Deadline</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Status</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRFQs.map((rfq) => (
                    <tr key={rfq.id} className="border-b border-border hover:bg-accent transition-colors">
                      <td className="py-3 px-4 text-sm font-medium text-[#059669]">{rfq.id.toUpperCase().slice(-8)}</td>
                      <td className="py-3 px-4 text-sm text-foreground">{rfq.title}</td>
                      <td className="py-3 px-4 text-sm text-secondary">{rfq.items?.length || 0} items</td>
                      <td className="py-3 px-4 text-sm text-secondary">{rfq.deadline}</td>
                      <td className="py-3 px-4">
                        <Badge variant="success">{rfq.status}</Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button size="sm" onClick={() => navigate("/vendor/rfqs")}>
                          Submit Quote
                        </Button>
                      </td>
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
