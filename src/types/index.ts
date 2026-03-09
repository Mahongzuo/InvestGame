export type Category = 'AI_Core' | 'China_Project' | 'Free_Market';

export interface Asset {
    id: string;
    name: string;
    category: Category;
    appearDate: string; // ISO Date YYYY-MM-DD
    volatility: number;
    price: number;
    history: { time: number; price: number }[]; // For charts, maybe just last 50 points
    priceHistory?: Record<string, number>;
}

export interface PortfolioItem {
    assetId: string;
    quantity: number;
    avgCost: number;
}

export interface GameState {
    time: number; // 0 to 600
    isPlaying: boolean;
    balance: number;
    netWorth: number;
    portfolio: Record<string, PortfolioItem>;
    assets: Record<string, Asset>;
    log: string[]; // News log
    gameSpeed: number; // multiplier, usually 1
    currentNews: string;
    gameResult: string | null;
    tradeSizePercent: number; // 0.1, 0.5, 1.0

    // Actions
    setTradeSizePercent: (size: number) => void;
    tick: () => void;
    buy: (assetId: string, amount: number) => void; // amount in currency
    sell: (assetId: string, amount: number) => void; // amount in currency (or share?)
    startGame: () => void;
    resetGame: () => void;
}
