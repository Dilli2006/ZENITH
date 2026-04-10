import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Sparkles, TrendingDown, Award, Clock } from "lucide-react";

const comparison = {
  rfq: "RFQ-2024-089",
  item: "Steel Rods (20mm, 500kg)",
  quotes: [
    {
      vendor: "MetalWorks Chennai",
      amount: 238000,
      unitPrice: 476,
      delivery: "5 days",
      rating: 4.6,
      performance: 92,
      savings: 12,
      aiScore: 95,
      recommended: true,
    },
    {
      vendor: "AlloyIndia Pvt Ltd",
      amount: 245000,
      unitPrice: 490,
      delivery: "7 days",
      rating: 4.8,
      performance: 95,
      savings: 8,
      aiScore: 88,
      recommended: false,
    },
    {
      vendor: "SteelPro Industries",
      amount: 265000,
      unitPrice: 530,
      delivery: "4 days",
      rating: 4.9,
      performance: 98,
      savings: 0,
      aiScore: 75,
      recommended: false,
    },
  ],
};

export function ComparisonEngine() {
  return (
    <Layout type="company" title="Comparison Engine">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Quote Comparison - {comparison.rfq}</CardTitle>
                <p className="text-sm text-secondary mt-1">{comparison.item}</p>
              </div>
              <Badge variant="success">3 Quotes Received</Badge>
            </div>
          </CardHeader>
        </Card>

        <Card className="bg-[#EEF2FF] border-[#C7D2FE]">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground mb-2">AI Recommendation</h3>
                <p className="text-sm text-secondary mb-4">
                  Based on price, vendor performance, delivery time, and historical data, we recommend <strong className="text-foreground">MetalWorks Chennai</strong>
                </p>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-[#16A34A]" />
                    <div>
                      <p className="text-xs text-secondary">Best Price</p>
                      <p className="text-sm font-semibold text-foreground">₹2,38,000</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    <div>
                      <p className="text-xs text-secondary">Fast Delivery</p>
                      <p className="text-sm font-semibold text-foreground">5 days</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#D97706]" />
                    <div>
                      <p className="text-xs text-secondary">Reliability</p>
                      <p className="text-sm font-semibold text-foreground">92% score</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {comparison.quotes.map((quote, index) => (
            <Card key={quote.vendor} hover className={quote.recommended ? "ring-2 ring-primary" : ""}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{quote.vendor}</CardTitle>
                  {quote.recommended && (
                    <Badge variant="success">
                      <Sparkles className="w-3 h-3 mr-1" />
                      Recommended
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-background p-4 rounded-lg">
                  <p className="text-xs text-secondary mb-1">Total Quote</p>
                  <p className="text-2xl font-semibold text-foreground">₹{quote.amount.toLocaleString()}</p>
                  <p className="text-xs text-secondary mt-1">₹{quote.unitPrice}/kg</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-secondary">AI Score</span>
                    <span className="text-sm font-semibold text-foreground">{quote.aiScore}/100</span>
                  </div>
                  <div className="w-full bg-accent rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{ width: `${quote.aiScore}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-secondary mb-1">Delivery</p>
                    <p className="text-sm font-medium text-foreground">{quote.delivery}</p>
                  </div>
                  <div>
                    <p className="text-xs text-secondary mb-1">Rating</p>
                    <p className="text-sm font-medium text-foreground">{quote.rating}/5.0</p>
                  </div>
                  <div>
                    <p className="text-xs text-secondary mb-1">Performance</p>
                    <p className="text-sm font-medium text-foreground">{quote.performance}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-secondary mb-1">Savings</p>
                    <p className="text-sm font-medium text-[#16A34A]">{quote.savings}%</p>
                  </div>
                </div>

                <Button className="w-full" variant={quote.recommended ? "primary" : "secondary"}>
                  {quote.recommended ? "Award Contract" : "Select Vendor"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}
