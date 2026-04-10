import { useState, useEffect } from "react";
import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { CheckCircle, XCircle, Eye, DollarSign, Clock, Star } from "lucide-react";
import { api, Quote, Vendor, RFQ } from "../../lib/api";
import { toast } from "sonner";

interface QuoteWithVendor extends Quote {
  vendor?: Vendor;
  rfq?: RFQ;
}

export function QuoteProcessing() {
  const [quotes, setQuotes] = useState<QuoteWithVendor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuotes();
  }, []);

  const loadQuotes = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/quotes`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('zenith_token')}`,
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Failed to load quotes');
      const data = await response.json();
      // Normalize vendor data — API returns vendor.user.companyName
      const normalized = data.map((q: any) => ({
        ...q,
        vendor: q.vendor ? {
          ...q.vendor,
          companyName: q.vendor.user?.companyName || q.vendor.companyName,
          contactPerson: q.vendor.contactPerson || '',
          phone: q.vendor.user?.phone || '',
        } : undefined
      }));
      setQuotes(normalized);
    } catch (error) {
      toast.error("Failed to load quotes");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptQuote = async (quoteId: string) => {
    try {
      await api.quotes.accept(quoteId);
      toast.success("Quote accepted! Purchase order created.");
      loadQuotes();
    } catch (error: any) {
      toast.error(error.message || "Failed to accept quote");
    }
  };

  const handleRejectQuote = async (quoteId: string) => {
    try {
      await api.quotes.reject(quoteId);
      toast.info("Quote rejected");
      loadQuotes();
    } catch (error: any) {
      toast.error(error.message || "Failed to reject quote");
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount.toLocaleString()}`;
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "accepted":
        return "success";
      case "rejected":
        return "danger";
      case "submitted":
        return "warning";
      case "under_review":
        return "warning";
      default:
        return "default";
    }
  };

  if (loading) {
    return (
      <Layout type="company" title="Quote Processing">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }

  const totalQuotes = quotes.length;
  const pendingQuotes = quotes.filter(q => q.status === "submitted").length;
  const acceptedQuotes = quotes.filter(q => q.status === "accepted").length;
  const rejectedQuotes = quotes.filter(q => q.status === "rejected").length;

  return (
    <Layout type="company" title="Quote Processing">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card hover>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Total Quotes</p>
              <h3 className="text-2xl font-semibold text-foreground">{totalQuotes}</h3>
            </CardContent>
          </Card>
          <Card hover>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Pending Review</p>
              <h3 className="text-2xl font-semibold text-warning">{pendingQuotes}</h3>
            </CardContent>
          </Card>
          <Card hover>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Accepted</p>
              <h3 className="text-2xl font-semibold text-success">{acceptedQuotes}</h3>
            </CardContent>
          </Card>
          <Card hover>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Rejected</p>
              <h3 className="text-2xl font-semibold text-destructive">{rejectedQuotes}</h3>
            </CardContent>
          </Card>
        </div>

        {quotes.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <DollarSign className="w-12 h-12 text-muted mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No Quotes Yet</h3>
              <p className="text-sm text-secondary">Create an RFQ to start receiving quotes from vendors</p>
              <Button className="mt-4" onClick={() => window.location.href = "/company/rfq"}>
                Create RFQ
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {quotes.map((quote) => (
              <Card key={quote.id} hover>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{quote.vendor?.companyName || "Unknown Vendor"}</CardTitle>
                      <p className="text-sm text-secondary mt-1">{quote.rfq?.title || "RFQ"}</p>
                    </div>
                    <Badge variant={getStatusVariant(quote.status)}>
                      {quote.status.replace("_", " ")}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-secondary mb-1">Quote ID</p>
                        <p className="text-sm font-medium text-foreground">{quote.id.toUpperCase().slice(-6)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-secondary mb-1">Delivery Days</p>
                        <p className="text-sm font-medium text-foreground">{quote.deliveryDays} days</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-secondary mb-1">Total Amount</p>
                      <p className="text-2xl font-semibold text-foreground">{formatCurrency(quote.amount)}</p>
                    </div>

                    <div>
                      <p className="text-xs text-secondary mb-1">Terms & Conditions</p>
                      <p className="text-sm text-foreground">{quote.terms}</p>
                    </div>

                    {quote.vendor && (
                      <div className="border-t border-border pt-4">
                        <p className="text-xs text-secondary mb-2">Vendor Details</p>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                            <Star className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{quote.vendor.contactPerson}</p>
                            <p className="text-xs text-secondary">{quote.vendor.phone}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {quote.status === "submitted" && (
                      <div className="flex gap-2 pt-2">
                        <Button size="sm" className="flex-1" onClick={() => handleAcceptQuote(quote.id)}>
                          <CheckCircle className="w-4 h-4" />
                          Accept
                        </Button>
                        <Button size="sm" variant="danger" className="flex-1" onClick={() => handleRejectQuote(quote.id)}>
                          <XCircle className="w-4 h-4" />
                          Reject
                        </Button>
                        <Button size="sm" variant="secondary">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    )}

                    {quote.status === "accepted" && (
                      <div className="bg-success/10 border border-success/20 rounded-lg p-3 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-success" />
                        <span className="text-sm font-medium text-success">Quote Accepted - PO Created</span>
                      </div>
                    )}

                    {quote.status === "rejected" && (
                      <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 flex items-center gap-2">
                        <XCircle className="w-5 h-5 text-destructive" />
                        <span className="text-sm font-medium text-destructive">Quote Rejected</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
