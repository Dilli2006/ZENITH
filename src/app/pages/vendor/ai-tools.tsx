import { useState } from "react";
import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { 
  Camera, 
  Wallet, 
  Link, 
  Loader2, 
  CheckCircle,
  FileText,
  MessageSquare,
  ArrowRight
} from "lucide-react";
import { aiService } from "../../lib/ai";

export function VendorAITools() {
  const [loading, setLoading] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, any>>({});
  
  const [invoiceAmount, setInvoiceAmount] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-");
  const [imageUpload, setImageUpload] = useState(false);

  const handleImageExtraction = async () => {
    setLoading("image");
    setImageUpload(true);
    await new Promise(r => setTimeout(r, 500));
    const result = await aiService.extractFromImage("mock_image_data");
    setResults({ ...results, "image": result.data });
    setLoading(null);
  };

  const handleTReDS = async () => {
    if (!invoiceAmount) return;
    setLoading("treds");
    const result = await aiService.generateTReDSMessage(
      parseInt(invoiceAmount), 
      invoiceNumber, 
      "AlloyIndia Pvt Ltd"
    );
    setResults({ ...results, "treds": result.data });
    setLoading(null);
  };

  const handleSmartContract = async () => {
    setLoading("smart");
    const result = await aiService.generateSmartContract(
      "PO-2026-001", 
      parseInt(invoiceAmount) || 250000, 
      "0x1234...abcd"
    );
    setResults({ ...results, "smart": result.data });
    setLoading(null);
  };

  return (
    <Layout type="vendor" title="AI Business Tools">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Multi-Modal Vision AI */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#D1FAE5] rounded-lg flex items-center justify-center">
                  <Camera className="w-5 h-5 text-[#059669]" />
                </div>
                <div>
                  <CardTitle>Multi-Modal Vision AI</CardTitle>
                  <p className="text-xs text-secondary">Zero Data Entry</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-secondary">
                Click a photo of a handwritten bill and be done. No more typing!
              </p>
              <div className="space-y-2">
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:bg-accent transition-colors"
                     onClick={handleImageExtraction}
                >
                  {imageUpload ? (
                    <div className="flex flex-col items-center">
                      <FileText className="w-10 h-10 text-[#059669] mb-2" />
                      <p className="text-sm font-medium">Bill image detected</p>
                      <p className="text-xs text-secondary">Extracting data...</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <Camera className="w-10 h-10 text-muted mb-2" />
                      <p className="text-sm font-medium">Tap to capture bill photo</p>
                      <p className="text-xs text-secondary">or upload from gallery</p>
                    </div>
                  )}
                </div>
                <Button onClick={handleImageExtraction} disabled={loading === "image"} className="w-full">
                  {loading === "image" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Camera className="w-4 h-4 mr-2" />}
                  Extract Data
                </Button>
              </div>
              {results["image"] && (
                <div className="p-4 bg-[#D1FAE5] border border-[#6EE7B7] rounded-lg space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#059669]" />
                    <span className="text-sm font-medium text-[#059669]">Extraction Complete ({results["image"].confidence_score}% confidence)</span>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium mb-2">Extracted Items:</p>
                    {results["image"].extracted_items?.map((item: any, i: number) => (
                      <div key={i} className="flex justify-between text-xs">
                        <span>{item.name} x{item.qty}</span>
                        <span>₹{item.rate}</span>
                      </div>
                    ))}
                    <div className="flex justify-between font-medium mt-2 pt-2 border-t border-[#6EE7B7]">
                      <span>Total</span>
                      <span>₹{results["image"].total?.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    {results["image"].export_options?.map((opt: string, i: number) => (
                      <Button key={i} size="sm" variant="secondary" className="text-xs">
                        {opt}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* TReDS-Linked Cash */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#FEF3C7] rounded-lg flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-[#D97706]" />
                </div>
                <div>
                  <CardTitle>TReDS-Linked Cash</CardTitle>
                  <p className="text-xs text-secondary">Instant Liquidity</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-secondary">
                Get 98% of your invoice cash within 24 hours via invoice discounting.
              </p>
              <div className="space-y-2">
                <Input 
                  placeholder="Invoice Amount (₹)" 
                  type="number"
                  value={invoiceAmount}
                  onChange={(e) => setInvoiceAmount(e.target.value)}
                />
                <Input 
                  placeholder="Invoice Number" 
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                />
                <Button onClick={handleTReDS} disabled={!invoiceAmount || loading === "treds"} className="w-full">
                  {loading === "treds" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wallet className="w-4 h-4 mr-2" />}
                  Get Instant Cash Offer
                </Button>
              </div>
              {results["treds"] && (
                <div className="p-4 bg-[#FEF3C7] border border-[#FDE68A] rounded-lg space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-[#D97706]" />
                    <span className="text-sm font-medium text-[#D97706]">Cash Offer Available!</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-xs text-secondary">Original Amount</p>
                      <p className="font-medium">₹{results["treds"].original_invoice?.amount?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-secondary">Discount</p>
                      <p className="font-medium text-red-600">-₹{results["treds"].treds_offer?.discount_amount?.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="bg-white rounded p-2 text-center">
                    <p className="text-xs text-secondary">You Receive (24 hrs)</p>
                    <p className="text-lg font-bold text-[#059669]">₹{results["treds"].treds_offer?.net_payable?.toLocaleString()}</p>
                  </div>
                  <Button size="sm" className="w-full" variant="secondary">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Send WhatsApp Message
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* ONDC & e-Rupee Mesh */}
          <Card className="md:col-span-2">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#EEF2FF] rounded-lg flex items-center justify-center">
                  <Link className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <CardTitle>ONDC & e-Rupee Mesh</CardTitle>
                  <p className="text-xs text-secondary">Programmable Payment Automation</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-secondary">
                Get paid the second you deliver using programmable digital money (e-Rupee).
              </p>
              <div className="flex gap-2">
                <Button onClick={handleSmartContract} disabled={loading === "smart"} className="flex-1">
                  {loading === "smart" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Link className="w-4 h-4 mr-2" />}
                  Generate Smart Contract
                </Button>
              </div>
              {results["smart"] && (
                <div className="p-4 bg-[#EEF2FF] border border-[#C7D2FE] rounded-lg space-y-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-primary">Smart Contract Deployed</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-secondary">Contract ID</p>
                      <p className="font-mono text-xs">{results["smart"].contract_id}</p>
                    </div>
                    <div>
                      <p className="text-xs text-secondary">Amount Locked</p>
                      <p className="font-medium">₹{results["smart"].amount_locked?.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="border-t border-border pt-4">
                    <p className="text-xs font-medium mb-2">Trigger Logic:</p>
                    <div className="bg-white rounded p-3 font-mono text-xs overflow-x-auto">
                      <pre className="whitespace-pre-wrap">{results["smart"].pseudocode}</pre>
                    </div>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    {results["smart"].benefits?.map((benefit: string, i: number) => (
                      <Badge key={i} variant="success" className="text-xs">
                        ✓ {benefit}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </Layout>
  );
}
