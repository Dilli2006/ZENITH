import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";

export function StockSettings() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Stock Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle>Stock Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Stock settings configuration panel.</p>
        </CardContent>
      </Card>
    </div>
  );
}