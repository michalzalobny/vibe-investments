import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-bold mb-6">
          Vibe Investments - DCA Strategy Simulator
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          Simulate and optimize Dollar Cost Averaging strategies with historical
          data. Test different parameters, analyze results, and find the most
          profitable strategies.
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="p-6 border rounded-lg">
            <h3 className="text-lg font-semibold mb-3">📊 Dataset Manager</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Manage your data sources including BTC, ETH, and custom datasets
            </p>
            <Button asChild variant="outline">
              <Link href="/datasets">Manage Datasets</Link>
            </Button>
          </div>

          <div className="p-6 border rounded-lg">
            <h3 className="text-lg font-semibold mb-3">🚀 Run Simulation</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Configure and run DCA strategy simulations with custom parameters
            </p>
            <Button asChild>
              <Link href="/simulation">Start Simulation</Link>
            </Button>
          </div>

          <div className="p-6 border rounded-lg">
            <h3 className="text-lg font-semibold mb-3">
              🎯 Optimize Parameters
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Find the best strategy parameters through automated testing
            </p>
            <Button asChild variant="outline">
              <Link href="/optimization">Optimize Strategy</Link>
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <Button asChild variant="secondary">
            <Link href="/compare">Compare Strategies</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/visualizer">Data Visualizer</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/settings">Settings</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
