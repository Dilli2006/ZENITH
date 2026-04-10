import { useState } from "react";
import { useNavigate } from "react-router";
import { Building2, ArrowLeft, Sparkles, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { authService } from "../lib/auth";

export function CompanyVerificationPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [autoVerified, setAutoVerified] = useState(false);

  const user = authService.getCurrentUser();

  const handleAutoVerify = async () => {
    setLoading(true);
    const result = await authService.verifyCompany();
    setLoading(false);

    if (result.success) {
      setAutoVerified(true);
      setSuccess(true);
      setTimeout(() => {
        navigate("/company/dashboard");
      }, 2000);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-background">
        <Card className="w-full max-w-md p-8 text-center">
          <div className="w-16 h-16 bg-[#EEF2FF] rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-semibold text-foreground mb-2">Company Verified!</h2>
          <p className="text-secondary mb-6">
            Your company has been successfully verified. Redirecting to dashboard...
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-8">
            <button onClick={() => navigate("/login")} className="flex items-center gap-2 text-indigo-200 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
          
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-2xl font-semibold text-white">ZENITH</h1>
          </div>
          
          <div className="max-w-md">
            <h2 className="text-4xl font-semibold text-white mb-4">
              Company Verification
            </h2>
            <p className="text-indigo-100 text-lg leading-relaxed">
              Your company details are being verified. This usually takes 24-48 hours.
            </p>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1">GST Verification</h3>
              <p className="text-indigo-100 text-sm">
                Your GST number is verified against government records
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1">Document Verification</h3>
              <p className="text-indigo-100 text-sm">
                Company documents are verified for authenticity
              </p>
            </div>
          </div>
        </div>

        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-400 rounded-full opacity-10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600 rounded-full opacity-10 blur-3xl"></div>
      </div>

      {/* Right Panel - Verification Status */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-2">Verification Status</h2>
            <p className="text-secondary">Your company is being verified</p>
          </div>

          <Card className="p-6 mb-6">
            <h3 className="text-sm font-medium text-foreground mb-4">Company Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-secondary">Company Name</span>
                <span className="text-foreground font-medium">{user?.companyName || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">GST Number</span>
                <span className="text-foreground font-medium">{user?.gstNumber || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-secondary">CIN Number</span>
                <span className="text-foreground font-medium">U29100MH2023PTC******</span>
              </div>
            </div>
          </Card>

          <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <Loader2 className="w-5 h-5 text-[#D97706] flex-shrink-0 mt-0.5 animate-spin" />
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-foreground mb-1">
                  Verification In Progress
                </h3>
                <p className="text-xs text-secondary">
                  Your documents are being reviewed. This typically takes 24-48 hours.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-6">
            <p className="text-sm text-secondary mb-4">
              For demo purposes, you can auto-verify your company account:
            </p>
            <Button 
              onClick={handleAutoVerify} 
              className="w-full" 
              size="lg" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                "Auto-Verify (Demo)"
              )}
            </Button>
          </div>

          <p className="mt-6 text-center text-xs text-muted">
            In production, verification would be processed within 24-48 hours
          </p>
        </div>
      </div>
    </div>
  );
}
