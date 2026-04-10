import { Layout } from "../../components/layout";
import { Card, CardContent } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";

const quotes = [
  { id: "QT-2024-156", rfq: "RFQ-2024-089", company: "Acme Manufacturing", item: "Steel Rods (20mm)", amount: "₹2,38,000", unitPrice: "₹476/kg", submitted: "2026-04-09", status: "Pending", validity: "30 days" },
  { id: "QT-2024-155", rfq: "RFQ-2024-088", company: "TechCorp Industries", item: "Copper Wire (5kg)", amount: "₹3,70,000", unitPrice: "₹74,000/kg", submitted: "2026-04-06", status: "Accepted", validity: "30 days" },
  { id: "QT-2024-154", rfq: "RFQ-2024-085", company: "BuildRight Ltd", item: "Steel Plates (10mm)", amount: "₹6,40,000", unitPrice: "₹3,200/unit", submitted: "2026-04-11", status: "Pending", validity: "15 days" },
  { id: "QT-2024-153", rfq: "RFQ-2024-082", company: "MegaBuild Corp", item: "Aluminum Sheets", amount: "₹4,25,000", unitPrice: "₹2,125/unit", submitted: "2026-04-02", status: "Rejected", validity: "30 days" },
];

export function VendorQuotes() {
  return (
    <Layout type="vendor" title="My Quotes">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Total Quotes</p>
              <h3 className="text-2xl font-semibold text-foreground">87</h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Pending</p>
              <h3 className="text-2xl font-semibold text-foreground">12</h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Accepted</p>
              <h3 className="text-2xl font-semibold text-foreground">58</h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Win Rate</p>
              <h3 className="text-2xl font-semibold text-foreground">66.7%</h3>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Quote ID</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">RFQ</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Company</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Item</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Amount</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Submitted</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Status</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {quotes.map((quote) => (
                    <tr key={quote.id} className="border-b border-border hover:bg-accent transition-colors">
                      <td className="py-3 px-4 text-sm font-medium text-[#059669]">{quote.id}</td>
                      <td className="py-3 px-4 text-sm text-secondary">{quote.rfq}</td>
                      <td className="py-3 px-4 text-sm text-foreground">{quote.company}</td>
                      <td className="py-3 px-4 text-sm text-secondary">{quote.item}</td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-sm font-medium text-foreground">{quote.amount}</p>
                          <p className="text-xs text-muted">{quote.unitPrice}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-secondary">{quote.submitted}</td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={
                            quote.status === "Accepted"
                              ? "success"
                              : quote.status === "Rejected"
                              ? "danger"
                              : "warning"
                          }
                        >
                          {quote.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                          <Button variant="ghost" size="sm" onClick={() => alert(`Quote Details:\n${quote.id}\nCompany: ${quote.company}\nAmount: ${quote.amount}\nStatus: ${quote.status}`)}>View</Button>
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
