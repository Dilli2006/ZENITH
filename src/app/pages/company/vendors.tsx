import { useState, useEffect } from "react";
import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Plus, Filter, Star, MapPin, Phone, Mail, Check, X, AlertCircle } from "lucide-react";
import { api, Vendor } from "../../lib/api";
import { toast } from "sonner";

const categories = [
  "Raw Materials",
  "Electronics",
  "Machinery",
  "Office Supplies",
  "Packaging",
  "Chemicals",
  "IT Services",
  "Logistics",
  "Other",
];

export function VendorDirectory() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newVendor, setNewVendor] = useState({
    companyName: "",
    gstNumber: "",
    contactPerson: "",
    phone: "",
    email: "",
    category: "",
    address: "",
    bankAccountNumber: "",
    bankIfsc: "",
    bankName: "",
  });

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    try {
      const data = await api.vendors.getAll();
      setVendors(data);
    } catch (error) {
      toast.error("Failed to load vendors");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredVendors = vendors.filter(v => 
    v.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.gstNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.vendors.create({
        companyName: newVendor.companyName,
        gstNumber: newVendor.gstNumber,
        contactPerson: newVendor.contactPerson,
        phone: newVendor.phone,
        email: newVendor.email,
        category: newVendor.category,
        address: newVendor.address,
        bankAccountNumber: newVendor.bankAccountNumber,
        bankIfsc: newVendor.bankIfsc,
        bankName: newVendor.bankName,
      });
      toast.success("Vendor added successfully");
      setShowAddModal(false);
      setNewVendor({
        companyName: "",
        gstNumber: "",
        contactPerson: "",
        phone: "",
        email: "",
        category: "",
        address: "",
        bankAccountNumber: "",
        bankIfsc: "",
        bankName: "",
      });
      loadVendors();
    } catch (error: any) {
      toast.error(error.message || "Failed to add vendor");
    }
  };

  const handleVerifyVendor = async (vendorId: string) => {
    try {
      await api.vendors.verify(vendorId);
      toast.success("Vendor verified successfully");
      setSelectedVendor(null);
      loadVendors();
    } catch (error: any) {
      toast.error(error.message || "Failed to verify vendor");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge variant="success">Verified</Badge>;
      case "pending":
        return <Badge variant="warning">Pending</Badge>;
      case "rejected":
        return <Badge variant="danger">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    return `₹${amount.toLocaleString()}`;
  };

  if (loading) {
    return (
      <Layout type="company" title="Vendor Directory">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }

  const activeVendors = vendors.filter(v => v.verificationStatus === "verified").length;
  const pendingVendors = vendors.filter(v => v.verificationStatus === "pending").length;

  return (
    <Layout type="company" title="Vendor Directory">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Input 
              placeholder="Search vendors..." 
              className="w-80" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Button variant="secondary">
              <Filter className="w-4 h-4" />
              Filter
            </Button>
          </div>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4" />
            Add Vendor
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card hover>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Total Vendors</p>
              <h3 className="text-2xl font-semibold text-foreground">{vendors.length}</h3>
            </CardContent>
          </Card>
          <Card hover>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Active Vendors</p>
              <h3 className="text-2xl font-semibold text-foreground">{activeVendors}</h3>
            </CardContent>
          </Card>
          <Card hover>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Pending Verification</p>
              <h3 className="text-2xl font-semibold text-warning">{pendingVendors}</h3>
            </CardContent>
          </Card>
          <Card hover>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Avg Rating</p>
              <h3 className="text-2xl font-semibold text-foreground">4.6</h3>
            </CardContent>
          </Card>
        </div>

        {/* Vendor List */}
        <Card>
          <CardContent className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Vendor Name</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">GST Number</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Category</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Location</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Contact</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Bank Verified</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Status</th>
                    <th className="text-right py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredVendors.map((vendor) => (
                    <tr key={vendor.id} className="border-b border-border hover:bg-accent transition-colors">
                      <td className="py-3 px-4">
                        <div>
                          <p className="text-sm font-medium text-foreground">{vendor.companyName}</p>
                          <p className="text-xs text-muted">{vendor.contactPerson}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-secondary font-mono">{vendor.gstNumber}</td>
                      <td className="py-3 px-4">
                        <Badge variant="secondary">{vendor.category}</Badge>
                      </td>
                      <td className="py-3 px-4 text-sm text-secondary">{vendor.address}</td>
                      <td className="py-3 px-4 text-sm text-secondary">{vendor.phone}</td>
                      <td className="py-3 px-4">
                        {vendor.isBankVerified ? (
                          <div className="flex items-center gap-1 text-success">
                            <Check className="w-4 h-4" />
                            <span className="text-sm">Verified</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-warning">
                            <AlertCircle className="w-4 h-4" />
                            <span className="text-sm">Pending</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {getStatusBadge(vendor.verificationStatus)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button variant="ghost" size="sm" onClick={() => setSelectedVendor(vendor)}>
                          View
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

      {/* Vendor Detail Modal */}
      {selectedVendor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedVendor(null)}>
          <Card className="w-full max-w-2xl bg-card max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-foreground">{selectedVendor.companyName}</h2>
                <p className="text-sm text-secondary mt-1">{selectedVendor.category}</p>
              </div>
              <button onClick={() => setSelectedVendor(null)} className="text-secondary hover:text-foreground">✕</button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-secondary mt-0.5" />
                    <div>
                      <p className="text-xs text-secondary mb-1">Location</p>
                      <p className="text-sm text-foreground">{selectedVendor.address}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-secondary mt-0.5" />
                    <div>
                      <p className="text-xs text-secondary mb-1">Email</p>
                      <p className="text-sm text-foreground">{selectedVendor.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-secondary mt-0.5" />
                    <div>
                      <p className="text-xs text-secondary mb-1">Phone</p>
                      <p className="text-sm text-foreground">{selectedVendor.phone}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-secondary mb-1">GST Number</p>
                    <p className="text-sm text-foreground font-mono">{selectedVendor.gstNumber}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-secondary mb-1">Contact Person</p>
                    <p className="text-sm text-foreground font-medium">{selectedVendor.contactPerson}</p>
                  </div>
                  <div>
                    <p className="text-xs text-secondary mb-1">Bank Details</p>
                    <p className="text-sm text-foreground">
                      {selectedVendor.bankName}<br />
                      A/C: ****{selectedVendor.bankAccountNumber?.slice(-4)}<br />
                      IFSC: {selectedVendor.bankIfsc}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-secondary mb-1">Verification Status</p>
                    {getStatusBadge(selectedVendor.verificationStatus)}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                {selectedVendor.verificationStatus !== "verified" && (
                  <Button className="flex-1" onClick={() => handleVerifyVendor(selectedVendor.id)}>
                    <Check className="w-4 h-4" />
                    Verify Vendor
                  </Button>
                )}
                <Button variant="secondary" className="flex-1" onClick={() => window.location.href = "/company/rfq"}>Create RFQ</Button>
                <Button variant="secondary" onClick={() => window.location.href = "/company/orders"}>View Orders</Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Add Vendor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowAddModal(false)}>
          <Card className="w-full max-w-2xl bg-card max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">Add New Vendor</h2>
              <button onClick={() => setShowAddModal(false)} className="text-secondary hover:text-foreground">✕</button>
            </div>

            <form onSubmit={handleAddVendor} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Company Name *</label>
                  <Input 
                    placeholder="Enter vendor name" 
                    value={newVendor.companyName}
                    onChange={(e) => setNewVendor({...newVendor, companyName: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">GST Number *</label>
                  <Input 
                    placeholder="29ABCDE1234F1Z5" 
                    value={newVendor.gstNumber}
                    onChange={(e) => setNewVendor({...newVendor, gstNumber: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Contact Person *</label>
                  <Input 
                    placeholder="Contact person name" 
                    value={newVendor.contactPerson}
                    onChange={(e) => setNewVendor({...newVendor, contactPerson: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Phone *</label>
                  <Input 
                    placeholder="+91 98765 43210" 
                    value={newVendor.phone}
                    onChange={(e) => setNewVendor({...newVendor, phone: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Email *</label>
                  <Input 
                    type="email" 
                    placeholder="vendor@company.com" 
                    value={newVendor.email}
                    onChange={(e) => setNewVendor({...newVendor, email: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Category *</label>
                  <select 
                    className="flex h-10 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
                    value={newVendor.category}
                    onChange={(e) => setNewVendor({...newVendor, category: e.target.value})}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Address *</label>
                <Input 
                  placeholder="City, State" 
                  value={newVendor.address}
                  onChange={(e) => setNewVendor({...newVendor, address: e.target.value})}
                  required
                />
              </div>

              <div className="border-t border-border pt-4">
                <h3 className="text-sm font-medium text-foreground mb-4">Bank Details (Optional)</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Account Number</label>
                    <Input 
                      placeholder="1234567890" 
                      value={newVendor.bankAccountNumber}
                      onChange={(e) => setNewVendor({...newVendor, bankAccountNumber: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">IFSC Code</label>
                    <Input 
                      placeholder="HDFC0001234" 
                      value={newVendor.bankIfsc}
                      onChange={(e) => setNewVendor({...newVendor, bankIfsc: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">Bank Name</label>
                    <Input 
                      placeholder="HDFC Bank" 
                      value={newVendor.bankName}
                      onChange={(e) => setNewVendor({...newVendor, bankName: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1">Add Vendor</Button>
                <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </Layout>
  );
}
