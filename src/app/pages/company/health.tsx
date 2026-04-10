import { Layout } from "../../components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Activity, TrendingUp, Clock, Users, DollarSign, CheckCircle } from "lucide-react";
import { RadialBarChart, RadialBar, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const healthScore = [{ name: "Score", value: 87, fill: "#4F46E5" }];

const metrics = [
  { name: "On-Time Delivery", score: 92, status: "excellent", color: "#16A34A" },
  { name: "Cost Efficiency", score: 85, status: "good", color: "#4F46E5" },
  { name: "Vendor Quality", score: 88, status: "good", color: "#4F46E5" },
  { name: "Process Compliance", score: 78, status: "average", color: "#D97706" },
];

export function ProcurementHealth() {
  return (
    <Layout type="company" title="Procurement Health">
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Overall Health Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center">
                <ResponsiveContainer width="100%" height={180}>
                  <RadialBarChart
                    cx="50%"
                    cy="50%"
                    innerRadius="60%"
                    outerRadius="100%"
                    barSize={20}
                    data={healthScore}
                    startAngle={90}
                    endAngle={-270}
                  >
                    <RadialBar dataKey="value" cornerRadius={10} fill="#4F46E5" />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
              <div className="text-center pt-4">
                <h2 className="text-5xl font-bold text-primary">87</h2>
                <p className="text-base font-semibold text-foreground mt-2">Excellent Performance</p>
              </div>
              <div className="mt-6 space-y-3 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary">Industry Average</span>
                  <span className="text-sm font-medium text-foreground">72</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-secondary">Your Score</span>
                  <span className="text-sm font-bold text-primary">87</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Key Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {metrics.map((metric) => (
                <div key={metric.name}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">{metric.name}</span>
                    <span className="text-sm font-semibold text-foreground">{metric.score}%</span>
                  </div>
                  <div className="w-full bg-accent rounded-full h-3">
                    <div
                      className="h-3 rounded-full"
                      style={{ width: `${metric.score}%`, backgroundColor: metric.color }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#DCFCE7] rounded-lg flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-6 h-6 text-[#16A34A]" />
                </div>
                <div>
                  <p className="text-sm text-secondary mb-1">Cost Savings</p>
                  <h3 className="text-2xl font-semibold text-foreground mb-1">₹12.5L</h3>
                  <p className="text-xs text-[#16A34A]">↑ 15% vs last quarter</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#EEF2FF] rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-secondary mb-1">Avg Cycle Time</p>
                  <h3 className="text-2xl font-semibold text-foreground mb-1">8.5 days</h3>
                  <p className="text-xs text-[#16A34A]">↓ 2 days improvement</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#DCFCE7] rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-[#16A34A]" />
                </div>
                <div>
                  <p className="text-sm text-secondary mb-1">Active Vendors</p>
                  <h3 className="text-2xl font-semibold text-foreground mb-1">142</h3>
                  <p className="text-xs text-secondary">95% compliance rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Improvement Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-4 p-4 border border-border rounded-lg">
              <div className="w-8 h-8 bg-[#EEF2FF] rounded-lg flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-foreground mb-1">Optimize Vendor Mix</h4>
                <p className="text-sm text-secondary mb-2">
                  Consolidating orders with top 3 vendors could save an additional ₹2.5L annually
                </p>
                <Badge variant="success">Potential Savings: ₹2.5L</Badge>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 border border-border rounded-lg">
              <div className="w-8 h-8 bg-[#FEF3C7] rounded-lg flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-[#D97706]" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-foreground mb-1">Reduce Quote Response Time</h4>
                <p className="text-sm text-secondary mb-2">
                  Average vendor response time is 4.2 days. Set automated reminders to reduce to 3 days
                </p>
                <Badge variant="warning">Time Savings: 25%</Badge>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 border border-border rounded-lg">
              <div className="w-8 h-8 bg-[#DCFCE7] rounded-lg flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-5 h-5 text-[#16A34A]" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-foreground mb-1">Compliance Automation</h4>
                <p className="text-sm text-secondary mb-2">
                  Automate compliance checks for 15 vendors currently requiring manual review
                </p>
                <Badge variant="success">Efficiency Gain: 30%</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { month: "March", score: 87, change: "+3" },
                  { month: "February", score: 84, change: "+2" },
                  { month: "January", score: 82, change: "+1" },
                ].map((trend) => (
                  <div key={trend.month} className="flex items-center justify-between">
                    <span className="text-sm text-secondary">{trend.month} 2026</span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 bg-accent rounded-full h-2">
                        <div className="bg-primary h-2 rounded-full" style={{ width: `${trend.score}%` }} />
                      </div>
                      <span className="text-sm font-semibold text-foreground w-8">{trend.score}</span>
                      <Badge variant="success" className="w-12">{trend.change}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Risk Assessment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-[#DCFCE7] border border-[#86EFAC] rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[#16A34A] rounded-full" />
                  <span className="text-sm font-medium text-foreground">Low Risk</span>
                </div>
                <span className="text-sm font-semibold text-foreground">85%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-[#FEF3C7] border border-[#FDE68A] rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[#D97706] rounded-full" />
                  <span className="text-sm font-medium text-foreground">Medium Risk</span>
                </div>
                <span className="text-sm font-semibold text-foreground">12%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-[#FEE2E2] border border-[#FCA5A5] rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-[#DC2626] rounded-full" />
                  <span className="text-sm font-medium text-foreground">High Risk</span>
                </div>
                <span className="text-sm font-semibold text-foreground">3%</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
