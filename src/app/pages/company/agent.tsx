import { useEffect, useState, useRef, useCallback } from "react";
import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import {
  Bot,
  Play,
  Pause,
  Zap,
  Package,
  FileText,
  BarChart3,
  Shield,
  TrendingUp,
  Truck,
  Settings,
  Activity,
  Sparkles,
  CircleDot,
  RefreshCw,
  Users,
  Handshake,
  ShoppingCart,
  DollarSign,
  Scale,
  Leaf,
  Clapperboard,
} from "lucide-react";
import { api } from "../../lib/api";
import { motion, AnimatePresence } from "motion/react";

interface AgentLog {
  id: string;
  tool: string;
  action: string;
  details?: string;
  severity: string;
  createdAt: string;
}

interface AgentConfig {
  enabled: boolean;
  intervalSeconds: number;
  autoApproveLimit: number;
  toolInventory: boolean;
  toolRfqDeadline: boolean;
  toolQuoteAnalyzer: boolean;
  toolPaymentGuard: boolean;
  toolMarketIntel: boolean;
  toolDelivery: boolean;
  stats: {
    todayActions: number;
    totalActions: number;
    criticalCount: number;
    savingsEstimate: number;
  };
}

const toolIcons: Record<string, any> = {
  inventory_watcher: Package,
  vendor_finder: Users,
  rfq_creator: FileText,
  rfq_deadline: FileText,
  quote_gen: BarChart3,
  quote_analyzer: BarChart3,
  negotiator: Handshake,
  order_gen: ShoppingCart,
  finance: DollarSign,
  payment_guardian: Shield,
  compliance: Scale,
  forecast: TrendingUp,
  market_intel: TrendingUp,
  delivery_watch: Truck,
  esg: Leaf,
  simulation: Clapperboard,
};

const toolColors: Record<string, string> = {
  inventory_watcher: "bg-blue-100 text-blue-700",
  vendor_finder: "bg-indigo-100 text-indigo-700",
  rfq_creator: "bg-purple-100 text-purple-700",
  rfq_deadline: "bg-purple-100 text-purple-700",
  quote_gen: "bg-teal-100 text-teal-700",
  quote_analyzer: "bg-emerald-100 text-emerald-700",
  negotiator: "bg-orange-100 text-orange-700",
  order_gen: "bg-green-100 text-green-700",
  finance: "bg-yellow-100 text-yellow-700",
  payment_guardian: "bg-red-100 text-red-700",
  compliance: "bg-rose-100 text-rose-700",
  forecast: "bg-sky-100 text-sky-700",
  market_intel: "bg-amber-100 text-amber-700",
  delivery_watch: "bg-cyan-100 text-cyan-700",
  esg: "bg-lime-100 text-lime-700",
  simulation: "bg-fuchsia-100 text-fuchsia-700",
};

const toolLabels: Record<string, string> = {
  inventory_watcher: "Inventory",
  vendor_finder: "Vendors",
  rfq_creator: "RFQ",
  rfq_deadline: "Deadline",
  quote_gen: "Quoting",
  quote_analyzer: "Analysis",
  negotiator: "Negotiate",
  order_gen: "Order",
  finance: "Finance",
  payment_guardian: "Payments",
  compliance: "Compliance",
  forecast: "Forecast",
  market_intel: "Market",
  delivery_watch: "Delivery",
  esg: "ESG",
  simulation: "Demo",
};

const severityColors: Record<string, string> = {
  info: "text-foreground",
  warning: "text-amber-600",
  critical: "text-red-600",
};

function formatTimeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hr${diffHours > 1 ? "s" : ""} ago`;
  return date.toLocaleDateString();
}

export function AgentDashboard() {
  const [config, setConfig] = useState<AgentConfig | null>(null);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [triggering, setTriggering] = useState(false);
  const [updatingConfig, setUpdatingConfig] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [statusData, logsData] = await Promise.all([
        api.agent.getStatus(),
        api.agent.getLogs(50),
      ]);
      setConfig(statusData as AgentConfig);
      setLogs(logsData as AgentLog[]);
    } catch (error) {
      console.error("Failed to load agent data:", error);
      // Fallback config
      setConfig({
        enabled: true,
        intervalSeconds: 300,
        autoApproveLimit: 25000,
        toolInventory: true,
        toolRfqDeadline: true,
        toolQuoteAnalyzer: true,
        toolPaymentGuard: true,
        toolMarketIntel: true,
        toolDelivery: true,
        stats: { todayActions: 0, totalActions: 0, criticalCount: 0, savingsEstimate: 0 },
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Connect to SSE stream
  useEffect(() => {
    loadData();

    const token = localStorage.getItem("zenith_token");
    if (token) {
      const streamUrl = `${api.agent.getStreamUrl()}?token=${token}`;

      // Use polling fallback since SSE with auth headers is tricky in browsers
      const pollInterval = setInterval(async () => {
        try {
          const newLogs = await api.agent.getLogs(5) as AgentLog[];
          setLogs(prev => {
            const existingIds = new Set(prev.map(l => l.id));
            const genuinelyNew = newLogs.filter(l => !existingIds.has(l.id));
            if (genuinelyNew.length > 0) {
              return [...genuinelyNew, ...prev].slice(0, 100);
            }
            return prev;
          });
        } catch {
          // Silent fail on polling
        }
      }, 3000);

      return () => {
        clearInterval(pollInterval);
      };
    }
  }, [loadData]);

  // Auto-scroll feed
  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, [logs]);

  const handleToggleAgent = async () => {
    if (!config) return;
    setUpdatingConfig(true);
    try {
      const result = await api.agent.updateConfig({ enabled: !config.enabled }) as any;
      setConfig(prev => prev ? { ...prev, enabled: !prev.enabled } : prev);
    } catch (error) {
      console.error("Failed to toggle agent:", error);
    } finally {
      setUpdatingConfig(false);
    }
  };

  const handleToggleTool = async (tool: string, current: boolean) => {
    setUpdatingConfig(true);
    try {
      await api.agent.updateConfig({ [tool]: !current });
      setConfig(prev => prev ? { ...prev, [tool]: !current } as any : prev);
    } catch (error) {
      console.error("Failed to toggle tool:", error);
    } finally {
      setUpdatingConfig(false);
    }
  };

  const handleUpdateThreshold = async (value: number) => {
    try {
      await api.agent.updateConfig({ autoApproveLimit: value });
      setConfig(prev => prev ? { ...prev, autoApproveLimit: value } : prev);
    } catch (error) {
      console.error("Failed to update threshold:", error);
    }
  };

  const handleUpdateInterval = async (value: number) => {
    try {
      await api.agent.updateConfig({ intervalSeconds: value });
      setConfig(prev => prev ? { ...prev, intervalSeconds: value } : prev);
    } catch (error) {
      console.error("Failed to update interval:", error);
    }
  };

  const handleTrigger = async () => {
    setTriggering(true);
    try {
      await api.agent.trigger();
      // Refresh logs
      const newLogs = await api.agent.getLogs(50) as AgentLog[];
      setLogs(newLogs);
      const status = await api.agent.getStatus() as AgentConfig;
      setConfig(status);
    } catch (error) {
      console.error("Failed to trigger agent:", error);
    } finally {
      setTriggering(false);
    }
  };

  const handleSimulate = async () => {
    setSimulating(true);
    try {
      await api.agent.simulate();
      // Keep polling for new logs during simulation
      await new Promise(resolve => setTimeout(resolve, 2000));
      const newLogs = await api.agent.getLogs(50) as AgentLog[];
      setLogs(newLogs);
      const status = await api.agent.getStatus() as AgentConfig;
      setConfig(status);
    } catch (error) {
      console.error("Failed to simulate:", error);
    } finally {
      setSimulating(false);
    }
  };

  if (loading || !config) {
    return (
      <Layout type="company" title="AI Agent">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }

  const toolToggles = [
    { key: "toolInventory", label: "Create RFQs automatically", icon: Package, value: config.toolInventory },
    { key: "toolRfqDeadline", label: "Monitor RFQ deadlines", icon: FileText, value: config.toolRfqDeadline },
    { key: "toolQuoteAnalyzer", label: "Score and select vendors", icon: BarChart3, value: config.toolQuoteAnalyzer },
    { key: "toolPaymentGuard", label: "Monitor payment deadlines", icon: Shield, value: config.toolPaymentGuard },
    { key: "toolMarketIntel", label: "Scan market intelligence", icon: TrendingUp, value: config.toolMarketIntel },
    { key: "toolDelivery", label: "Track deliveries", icon: Truck, value: config.toolDelivery },
  ];

  return (
    <Layout type="company" title="AI Agent">
      <div className="space-y-6">
        {/* Agent Status Header */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#818CF8] p-6 text-white">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djZoLTZ2LTZoNnptMCAwdi02aC02djZoNnptNiAwdi02aC02djZoNnptMCAwdjZoLTZ2LTZoNnoiLz48L2c+PC9nPjwvc3ZnPg==')] opacity-30"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <Bot className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold">ZEROQ AGENT</h2>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2.5 h-2.5 rounded-full ${config.enabled ? "bg-green-400 animate-pulse" : "bg-red-400"}`}></div>
                    <span className="text-sm font-medium opacity-90">{config.enabled ? "ACTIVE" : "PAUSED"}</span>
                  </div>
                </div>
                <p className="text-indigo-200 mt-1">Autonomous procurement intelligence running 24/7</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={handleSimulate}
                disabled={simulating}
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm border-white/30 text-white"
                variant="secondary"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                {simulating ? "Simulating..." : "Simulate Demo"}
              </Button>
              <Button
                onClick={handleTrigger}
                disabled={triggering}
                className="bg-white text-[#4F46E5] hover:bg-white/90"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${triggering ? "animate-spin" : ""}`} />
                {triggering ? "Running..." : "Run Now"}
              </Button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="relative z-10 grid grid-cols-3 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
              <p className="text-indigo-200 text-xs uppercase tracking-wider">Today's Actions</p>
              <p className="text-2xl font-bold mt-1">{config.stats.todayActions}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
              <p className="text-indigo-200 text-xs uppercase tracking-wider">Savings Generated</p>
              <p className="text-2xl font-bold mt-1">₹{config.stats.savingsEstimate.toLocaleString()}</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
              <p className="text-indigo-200 text-xs uppercase tracking-wider">Critical Alerts</p>
              <p className="text-2xl font-bold mt-1">{config.stats.criticalCount}</p>
            </div>
          </div>
        </div>

        {/* Main Content: Feed + Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Live Activity Feed */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" />
                    <CardTitle>Live Agent Activity</CardTitle>
                    <div className="flex items-center gap-1 ml-2">
                      <CircleDot className="w-3 h-3 text-green-500 animate-pulse" />
                      <span className="text-xs text-green-600 font-medium">LIVE</span>
                    </div>
                  </div>
                  <Badge variant="default">{logs.length} events</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div ref={feedRef} className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                  <AnimatePresence initial={false}>
                    {logs.length === 0 ? (
                      <div className="text-center py-12 text-secondary">
                        <Bot className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p className="text-sm">No agent activity yet. Click "Run Now" or "Simulate Demo" to see the agent in action.</p>
                      </div>
                    ) : (
                      logs.map((log) => {
                        const ToolIcon = toolIcons[log.tool] || Bot;
                        const toolColor = toolColors[log.tool] || "bg-gray-100 text-gray-700";
                        const toolLabel = toolLabels[log.tool] || log.tool;
                        const severityColor = severityColors[log.severity] || "text-foreground";

                        return (
                          <motion.div
                            key={log.id}
                            initial={{ opacity: 0, x: -20, height: 0 }}
                            animate={{ opacity: 1, x: 0, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3, ease: "easeOut" }}
                            className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                          >
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${toolColor}`}>
                              <ToolIcon className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <Badge variant="default" className={`text-[10px] px-1.5 py-0 ${toolColor}`}>
                                  {toolLabel}
                                </Badge>
                                <span className="text-xs text-muted">{formatTimeAgo(log.createdAt)}</span>
                                {log.severity === "critical" && (
                                  <Badge variant="danger" className="text-[10px] px-1.5 py-0">URGENT</Badge>
                                )}
                              </div>
                              <p className={`text-sm leading-relaxed ${severityColor}`}>{log.action}</p>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </AnimatePresence>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Agent Control Panel */}
          <div className="space-y-6">
            {/* Autopilot Toggle */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-primary" />
                  <CardTitle>Agent Controls</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Main toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Autopilot Mode</p>
                    <p className="text-xs text-muted">Agent runs autonomously</p>
                  </div>
                  <button
                    onClick={handleToggleAgent}
                    disabled={updatingConfig}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 ${
                      config.enabled ? "bg-[#4F46E5]" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                        config.enabled ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* Auto-approve threshold */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-foreground">Auto-approve under</p>
                    <span className="text-sm font-semibold text-primary">₹{config.autoApproveLimit.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="5000"
                    max="100000"
                    step="5000"
                    value={config.autoApproveLimit}
                    onChange={(e) => handleUpdateThreshold(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#4F46E5]"
                  />
                  <div className="flex justify-between text-xs text-muted mt-1">
                    <span>₹5K</span>
                    <span>₹1L</span>
                  </div>
                </div>

                {/* Check interval */}
                <div>
                  <p className="text-sm font-medium text-foreground mb-2">Check interval</p>
                  <select
                    className="w-full h-9 rounded-lg border border-border bg-card px-3 text-sm"
                    value={config.intervalSeconds}
                    onChange={(e) => handleUpdateInterval(Number(e.target.value))}
                  >
                    <option value={60}>Every 1 minute</option>
                    <option value={120}>Every 2 minutes</option>
                    <option value={300}>Every 5 minutes</option>
                    <option value={600}>Every 10 minutes</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* Agent Powers */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" />
                  <CardTitle>Agent Powers</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {toolToggles.map((tool) => {
                    const Icon = tool.icon;
                    return (
                      <div key={tool.key} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-secondary" />
                          <span className="text-sm text-foreground">{tool.label}</span>
                        </div>
                        <button
                          onClick={() => handleToggleTool(tool.key, tool.value)}
                          disabled={updatingConfig}
                          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                            tool.value ? "bg-[#4F46E5]" : "bg-gray-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform ${
                              tool.value ? "translate-x-4.5" : "translate-x-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardContent className="p-4 space-y-2">
                <Button
                  onClick={handleToggleAgent}
                  disabled={updatingConfig}
                  variant={config.enabled ? "secondary" : "default"}
                  className="w-full"
                >
                  {config.enabled ? (
                    <>
                      <Pause className="w-4 h-4 mr-2" />
                      Pause Agent
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" />
                      Resume Agent
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleSimulate}
                  disabled={simulating}
                  variant="secondary"
                  className="w-full"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {simulating ? "Running Simulation..." : "Run Full Demo"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
