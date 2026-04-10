import { useState, useEffect } from "react";
import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Calendar, Building2, Send } from "lucide-react";
import { api, RFQ } from "../../lib/api";
import { authService } from "../../lib/auth";
import { toast } from "sonner";

export function VendorRFQs() {
  const [rfqs, setRFQs] = useState<RFQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [selectedRFQ, setSelectedRFQ] = useState<RFQ | null>(null);
  const [quoteForm, setQuoteForm] = useState({
    amount: 0,
    deliveryDays: 7,
    terms: "30 days net",
  });

  useEffect(() => {
    loadRFQs();
  }, []);

  const loadRFQs = async () => {
    try {
      const data = await api.rfqs.getOpen();
      setRFQs(data);
    } catch (error) {
      toast.error("Failed to load RFQs");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRFQ) return;

    try {
      await api.quotes.submit({
        rfqId: selectedRFQ.id,
        amount: quoteForm.amount,
        terms: quoteForm.terms,
        deliveryDays: quoteForm.deliveryDays,
      });

      toast.success("Quote submitted successfully!");
      setShowQuoteModal(false);
      setQuoteForm({ amount: 0, deliveryDays: 7, terms: "30 days net" });
      loadRFQs();
    } catch (error: any) {
      toast.error(error.message || "Failed to submit quote");
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString()}`;
  };

  if (loading) {
    return (
      <Layout type="vendor" title="RFQs">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#10B981]"></div>
        </div>
      </Layout>
    );
  }

  const totalRFQs = rfqs.length;
  const openRFQs = rfqs.filter(r => r.status === "open").length;

  return (
    <Layout type="vendor" title="RFQs">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hover>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Total RFQs</p>
              <h3 className="text-2xl font-semibold text-foreground">{totalRFQs}</h3>
            </CardContent>
          </Card>
          <Card hover>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Open</p>
              <h3 className="text-2xl font-semibold text-foreground">{openRFQs}</h3>
            </CardContent>
          </Card>
          <Card hover>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">My Quotes</p>
              <h3 className="text-2xl font-semibold text-foreground">
                {rfqs.length}
              </h3>
            </CardContent>
          </Card>
        </div>

        {rfqs.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Building2 className="w-12 h-12 text-muted mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No Open RFQs</h3>
              <p className="text-sm text-secondary">Check back later for new opportunities</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {rfqs.map((rfq) => (
              <Card key={rfq.id} hover>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-foreground">{rfq.id.toUpperCase().slice(-8)}</h3>
                        <Badge variant={rfq.status === "open" ? "warning" : "success"}>
                          {rfq.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-secondary mb-1">
                        <Building2 className="w-4 h-4" />
                        Company Portal
                      </div>
                    </div>
                    {rfq.status === "open" && (
                      <Button onClick={() => { setSelectedRFQ(rfq); setShowQuoteModal(true); }}>
                        <Send className="w-4 h-4" />
                        Submit Quote
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-background rounded-lg border border-border">
                    <div>
                      <p className="text-xs text-secondary mb-1">Title</p>
                      <p className="text-sm font-medium text-foreground">{rfq.title}</p>
                    </div>
                    <div>
                      <p className="text-xs text-secondary mb-1">Description</p>
                      <p className="text-sm font-medium text-foreground">{rfq.description || "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-secondary mb-1">Response Deadline</p>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-secondary" />
                        <p className="text-sm font-medium text-foreground">{rfq.deadline}</p>
                      </div>
                    </div>
                  </div>

                  {rfq.items && rfq.items.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs text-secondary mb-2">Items Requested</p>
                      <div className="border border-border rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-accent">
                            <tr>
                              <th className="text-left py-2 px-3 text-xs font-medium">Item</th>
                              <th className="text-left py-2 px-3 text-xs font-medium">Quantity</th>
                              <th className="text-left py-2 px-3 text-xs font-medium">Unit</th>
                              <th className="text-left py-2 px-3 text-xs font-medium">Specifications</th>
                            </tr>
                          </thead>
                          <tbody>
                            {rfq.items.map((item, idx) => (
                              <tr key={idx} className="border-t border-border">
                                <td className="py-2 px-3">{item.itemName}</td>
                                <td className="py-2 px-3">{item.quantity}</td>
                                <td className="py-2 px-3">{item.unit}</td>
                                <td className="py-2 px-3 text-secondary">{item.specifications}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Quote Modal */}
      {showQuoteModal && selectedRFQ && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowQuoteModal(false)}>
          <Card className="w-full max-w-2xl bg-card" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-foreground">Submit Quote</h2>
                <p className="text-sm text-secondary mt-1">{selectedRFQ.title}</p>
              </div>
              <button onClick={() => setShowQuoteModal(false)} className="text-secondary hover:text-foreground">✕</button>
            </div>

            <form onSubmit={handleSubmitQuote} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Total Amount (₹) *</label>
                <Input 
                  type="number" 
                  placeholder="Enter total amount"
                  value={quoteForm.amount || ""}
                  onChange={(e) => setQuoteForm({...quoteForm, amount: parseInt(e.target.value)})}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Delivery Days *</label>
                  <Input 
                    type="number" 
                    placeholder="7"
                    value={quoteForm.deliveryDays}
                    onChange={(e) => setQuoteForm({...quoteForm, deliveryDays: parseInt(e.target.value)})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Payment Terms</label>
                  <select 
                    className="flex h-10 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
                    value={quoteForm.terms}
                    onChange={(e) => setQuoteForm({...quoteForm, terms: e.target.value})}
                  >
                    <option>30 days net</option>
                    <option>15 days net</option>
                    <option>Advance payment</option>
                    <option>Upon delivery</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Terms & Conditions</label>
                <textarea 
                  className="flex min-h-[80px] w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
                  placeholder="Additional notes, warranties, certifications..."
                  value={quoteForm.terms}
                  onChange={(e) => setQuoteForm({...quoteForm, terms: e.target.value})}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1 bg-[#10B981] hover:bg-[#059669] border-[#10B981]">
                  Submit Quote
                </Button>
                <Button type="button" variant="secondary" onClick={() => setShowQuoteModal(false)}>Cancel</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </Layout>
  );
}
