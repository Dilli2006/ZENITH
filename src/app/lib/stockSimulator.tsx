import { createContext, useContext, ReactNode } from "react";

interface StockSimulatorContextType {
  simulateStockUpdate: (itemId: string, quantity: number) => void;
}

const StockSimulatorContext = createContext<StockSimulatorContextType | undefined>(undefined);

export function StockSimulatorProvider({ children }: { children: ReactNode }) {
  const simulateStockUpdate = (itemId: string, quantity: number) => {
    console.log("Stock update:", itemId, quantity);
  };

  return (
    <StockSimulatorContext.Provider value={{ simulateStockUpdate }}>
      {children}
    </StockSimulatorContext.Provider>
  );
}

export function useStockSimulator() {
  const context = useContext(StockSimulatorContext);
  if (!context) {
    throw new Error("useStockSimulator must be used within StockSimulatorProvider");
  }
  return context;
}