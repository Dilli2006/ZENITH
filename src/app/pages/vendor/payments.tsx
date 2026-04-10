import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { DollarSign, Clock, CheckCircle } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

const payments = [
  { id: "INV-2024-156", po: "PO-2024-045", company: "Acme Manufacturing", amount: "₹2,38,000", invoiceDate: "2026-04-10", dueDate: "2026-05-10", status: "Pending" },
  { id: "INV-2024-155", po: "PO-2024-042", company: "TechCorp Industries", amount: "₹3,70,000", invoiceDate: "2026-04-07", dueDate: "2026-05-07", status: "Paid" },
  { id: "INV-2024-154", po: "PO-2024-038", company: "BuildRight Ltd", amount: "₹6,40,000", invoiceDate: "2026-04-04", dueDate: "2026-05-04", status: "Paid" },
  { id: "INV-2024-153", po: "PO-2024-035", company: "MegaBuild Corp", amount: "₹4,25,000", invoiceDate: "2026-03-29", dueDate: "2026-04-28", status: "Overdue" },
];

const revenueData = [
  { month: "Oct", amount: 18 },
  { month: "Nov", amount: 22 },
  { month: "Dec", amount: 19 },
  { month: "Jan", amount: 25 },
  { month: "Feb", amount: 21 },
  { month: "Mar", amount: 28 },
];

export function VendorPayments() {
  return (
    <Layout type="vendor" title="Payments">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#D1FAE5] rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-[#059669]" />
                </div>
                <div>
                  <p className="text-sm text-secondary">Total Revenue</p>
                  <h3 className="text-xl font-semibold text-foreground">₹28.5L</h3>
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
                  <p className="text-sm text-secondary">Pending</p>
                  <h3 className="text-xl font-semibold text-foreground">₹5.2L</h3>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#D1FAE5] rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-[#059669]" />
                </div>
                <div>
                  <p className="text-sm text-secondary">Received</p>
                  <h3 className="text-xl font-semibold text-foreground">₹23.3L</h3>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#FEE2E2] rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-[#DC2626]" />
                </div>
                <div>
                  <p className="text-sm text-secondary">Overdue</p>
                  <h3 className="text-xl font-semibold text-foreground">₹4.2L</h3>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" stroke="#6B7280" style={{ fontSize: "12px" }} />
                <YAxis stroke="#6B7280" style={{ fontSize: "12px" }} />
                <Tooltip contentStyle={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: "8px" }} />
                <Bar dataKey="amount" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Invoice ID</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">PO Number</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Company</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Amount</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Invoice Date</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Due Date</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id} className="border-b border-border hover:bg-accent transition-colors">
                      <td className="py-3 px-4 text-sm font-medium text-[#059669]">{payment.id}</td>
                      <td className="py-3 px-4 text-sm text-secondary">{payment.po}</td>
                      <td className="py-3 px-4 text-sm text-foreground">{payment.company}</td>
                      <td className="py-3 px-4 text-sm font-medium text-foreground">{payment.amount}</td>
                      <td className="py-3 px-4 text-sm text-secondary">{payment.invoiceDate}</td>
                      <td className="py-3 px-4 text-sm text-secondary">{payment.dueDate}</td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            payment.status === "Paid"
                              ? "success"
                              : payment.status === "Overdue"
                              ? "danger"
                              : "warning"
                          }
                        >
                          {payment.status}
                        </Badge>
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
