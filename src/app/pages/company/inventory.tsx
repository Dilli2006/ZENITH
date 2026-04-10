import { useState, useEffect } from "react";
import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { AlertCircle, TrendingDown, Package, Zap } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const movementData = [
  { month: "Oct", inbound: 320, outbound: 280 },
  { month: "Nov", inbound: 380, outbound: 340 },
  { month: "Dec", inbound: 350, outbound: 310 },
  { month: "Jan", inbound: 420, outbound: 380 },
  { month: "Feb", inbound: 390, outbound: 350 },
  { month: "Mar", inbound: 450, outbound: 420 },
];

interface InventoryItem {
  id: string;
  itemName: string;
  quantity: number;
  unit: string;
  minQuantity: number;
  unitPrice: number;
}

export function Inventory() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [flashingRows, setFlashingRows] = useState<{ [key: string]: 'up' | 'down' }>({});

  useEffect(() => {
    loadInventory();

    // Setup Server-Sent Events (SSE) for Live Updates
    const token = localStorage.getItem('zenith_token');
    if (!token) return;

    // Use a URL parameter for token since EventSource doesn't support custom headers natively
    // We'd normally use a polyfill or websockets for auth headers, but for the hackathon
    // we'll listen simply or assume the backend accepts a query token
    const eventSource = new EventSource(`${API_URL}/inventory/stream?token=${token}`);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.status === 'connected') {
          console.log('SSE Live Sync Connected');
          return;
        }

        // data is an array of updated items
        if (Array.isArray(data)) {
          setInventory(prev => {
            let newInventory = [...prev];
            const flashes: { [key: string]: 'up' | 'down' } = {};

            data.forEach(updatedItem => {
              const index = newInventory.findIndex(i => i.id === updatedItem.id);
              if (index > -1) {
                const oldQty = newInventory[index].quantity;
                const newQty = updatedItem.quantity;
                
                if (newQty > oldQty) flashes[updatedItem.id] = 'up';
                else if (newQty < oldQty) flashes[updatedItem.id] = 'down';

                newInventory[index] = { ...newInventory[index], ...updatedItem };
              } else {
                newInventory.push(updatedItem);
              }
            });

            // Trigger animation
            setFlashingRows(prevFlashes => ({ ...prevFlashes, ...flashes }));
            
            // Clear animation state after 2 seconds
            setTimeout(() => {
              setFlashingRows(current => {
                const cleared = { ...current };
                Object.keys(flashes).forEach(k => delete cleared[k]);
                return cleared;
              });
            }, 2000);

            return newInventory;
          });
        }
      } catch (e) {
        console.error('Error processing SSE:', e);
      }
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const loadInventory = async () => {
    try {
      const response = await fetch(`${API_URL}/inventory`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('zenith_token')}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      setInventory(data);
    } catch (error) {
      console.error("Failed to fetch inventory", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatus = (item: InventoryItem) => {
    if (item.quantity === 0) return { label: 'Out of Stock', variant: 'danger' as const };
    if (item.quantity <= item.minQuantity) return { label: 'Critical', variant: 'danger' as const };
    if (item.quantity <= item.minQuantity * 1.5) return { label: 'Low', variant: 'warning' as const };
    return { label: 'Good', variant: 'success' as const };
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    return `₹${amount.toLocaleString()}`;
  };

  const totalValue = inventory.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const lowStockCount = inventory.filter(i => i.quantity > 0 && i.quantity <= i.minQuantity * 1.5).length;
  const outOfStockCount = inventory.filter(i => i.quantity === 0).length;

  const [budget, setBudget] = useState(() => {
    return parseInt(localStorage.getItem('zenith_monthly_budget') || '5000000', 10);
  });
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState(budget.toString());

  const saveBudget = () => {
    const val = parseInt(tempBudget, 10) || 0;
    setBudget(val);
    localStorage.setItem('zenith_monthly_budget', val.toString());
    setIsEditingBudget(false);
  };

  return (
    <Layout type="company" title="Inventory Dashboard">
      <div className="space-y-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Live Warehouse Sync</h2>
            <p className="text-sm text-secondary">Connected to External Stock DB via Webhook/SSE</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-success bg-success/10 px-3 py-1.5 rounded-full border border-success/20">
            <Zap className="w-4 h-4" />
            Live Sync Active
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Total Items</p>
              <h3 className="text-2xl font-semibold text-foreground">{inventory.length}</h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <p className="text-sm text-secondary mb-1">Assigned Budget</p>
                {!isEditingBudget && (
                  <button onClick={() => setIsEditingBudget(true)} className="text-xs text-secondary hover:text-primary">
                    Edit
                  </button>
                )}
              </div>
              {isEditingBudget ? (
                <div className="flex items-center gap-2 mt-1">
                  <input 
                    type="number" 
                    value={tempBudget} 
                    onChange={e => setTempBudget(e.target.value)} 
                    className="w-full text-lg border rounded px-2 py-1"
                  />
                  <button onClick={saveBudget} className="bg-primary text-white px-2 py-1 rounded text-xs">Save</button>
                </div>
              ) : (
                <h3 className="text-2xl font-semibold text-foreground whitespace-nowrap">{formatCurrency(budget)}</h3>
              )}
              <p className="text-xs text-secondary mt-1">For this month</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Current Value</p>
              <h3 className="text-2xl font-semibold text-foreground whitespace-nowrap">{formatCurrency(totalValue)}</h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Low Stock</p>
              <h3 className="text-2xl font-semibold text-warning">{lowStockCount}</h3>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-secondary mb-1">Out of Stock</p>
              <h3 className="text-2xl font-semibold text-destructive">{outOfStockCount}</h3>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Inventory Movement</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={movementData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#border" />
                  <XAxis dataKey="month" stroke="#6B7280" style={{ fontSize: "12px" }} />
                  <YAxis stroke="#6B7280" style={{ fontSize: "12px" }} />
                  <Tooltip contentStyle={{ backgroundColor: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: "8px" }} />
                  <Bar dataKey="inbound" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="outbound" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Autonomous Action Alerts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {inventory.filter(i => i.quantity <= i.minQuantity).slice(0, 3).map(item => (
                <div key={item.id} className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.itemName}</p>
                    <p className="text-xs text-secondary">Critical: {item.quantity} {item.unit} remaining. Agent notified.</p>
                  </div>
                </div>
              ))}
              {inventory.filter(i => i.quantity > i.minQuantity && i.quantity <= i.minQuantity * 1.5).slice(0, 2).map(item => (
                <div key={item.id} className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <TrendingDown className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{item.itemName}</p>
                    <p className="text-xs text-secondary">Low: {item.quantity} {item.unit} remaining.</p>
                  </div>
                </div>
              ))}
              {inventory.length > 0 && (
                <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg mt-2">
                  <Package className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">External Sync</p>
                    <p className="text-xs text-secondary">Database actively linked to warehouse.</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Live Stock Tracker</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Item</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Current Stock</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Reorder Level</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Status</th>
                      <th className="text-right py-3 px-4 text-xs font-semibold text-secondary uppercase tracking-wide">Total Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map((item) => {
                      const status = getStatus(item);
                      const flashDirection = flashingRows[item.id];
                      
                      let rowClass = "border-b border-border transition-all duration-300 ";
                      if (flashDirection === 'up') rowClass += "bg-green-100/50 outline outline-2 outline-green-400";
                      else if (flashDirection === 'down') rowClass += "bg-red-100/50 outline outline-2 outline-red-400";
                      else rowClass += "hover:bg-accent";

                      return (
                        <tr key={item.id} className={rowClass}>
                          <td className="py-3 px-4 text-sm font-medium text-foreground">{item.itemName}</td>
                          <td className="py-3 px-4 text-sm text-foreground flex items-center gap-2">
                            {item.quantity} {item.unit}
                            {flashDirection === 'up' && <span className="text-xs text-green-600 font-bold">↑</span>}
                            {flashDirection === 'down' && <span className="text-xs text-red-600 font-bold">↓</span>}
                          </td>
                          <td className="py-3 px-4 text-sm text-secondary">{item.minQuantity} {item.unit}</td>
                          <td className="py-3 px-4">
                            <Badge variant={status.variant}>
                              {status.label}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-sm font-medium text-foreground text-right border-l-0">
                            {formatCurrency(item.quantity * item.unitPrice)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
