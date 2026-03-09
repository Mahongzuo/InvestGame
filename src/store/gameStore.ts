import { create } from 'zustand';
import type { Asset, GameState } from '../types';
import assetsData from '../data/assets.json';
import { getNextPrice } from '../utils/engine';
import { getGameDate, TOTAL_GAME_SECONDS } from '../utils/time';
import { NEWS_EVENTS } from '../data/news';
import { formatGameDate } from '../utils/time';

const INITIAL_BALANCE = 1000000; // $1M starting cash

const useGameStore = create<GameState>((set, get) => ({
    time: 0,
    isPlaying: false,
    balance: INITIAL_BALANCE,
    netWorth: INITIAL_BALANCE,
    portfolio: {},
    assets: {},
    log: [],
    gameSpeed: 1,
    currentNews: "Welcome to Wealth Wave 2020-2026",
    gameResult: null,
    tradeSizePercent: 0.1,

    setTradeSizePercent: (size) => set({ tradeSizePercent: size }),

    startGame: () => {
        // Initialize assets
        const initialAssets: Record<string, Asset> = {};
        assetsData.forEach((a: any) => {
            let price = a.priceHistory ? (a.priceHistory["2020"] || 100) : 100;

            // Fallback for non-history assets
            if (!a.priceHistory && a.id === 'BTC') price = 7200;

            initialAssets[a.id] = {
                ...a,
                price,
                history: Array(50).fill({ time: 0, price }) // Pad history
            };
        });
        set({
            assets: initialAssets,
            isPlaying: true,
            time: 0,
            balance: INITIAL_BALANCE,
            portfolio: {},
            log: ["Game Started - Jan 2020"],
            currentNews: "MARKET OPEN: 2020 Begins...",
            gameResult: null
        });
    },

    resetGame: () => {
        set({ isPlaying: false, time: 0, gameResult: null });
        get().startGame();
    },

    tick: () => {
        const { time, assets, balance, portfolio, isPlaying } = get();
        if (!isPlaying) return;

        if (time >= 600) {
            set({ isPlaying: false });

            // Evaluate
            let title = "Leek (韭菜)";
            if (get().netWorth > 1000000) title = "Wall Street Wolf";
            else if (get().netWorth > 500000) title = "Crypto King";
            else if (get().netWorth > 200000) title = "Smart Money";
            else if (get().netWorth > 100000) title = "Mediocre Choice";

            set({ gameResult: title });
            return;
        }

        const newTime = time + 0.1; // 100ms tick = 0.1s game time
        const currentDate = getGameDate(newTime / TOTAL_GAME_SECONDS);
        const dateStr = formatGameDate(currentDate);

        // Check news
        const newsItem = NEWS_EVENTS.find(n => n.date === dateStr);
        let currentNews = get().currentNews;
        if (newsItem && newsItem.message !== currentNews) {
            currentNews = newsItem.message;
        }

        // Update asset prices
        const newAssets = { ...assets };
        let newNetWorth = balance;

        Object.keys(newAssets).forEach(key => {
            const asset = newAssets[key];
            // Only update if unlocked (appearDate check)
            if (new Date(asset.appearDate) > currentDate) return;

            const newPrice = getNextPrice(asset.price, asset.category, asset.volatility, currentDate, asset.id, asset.priceHistory);

            // Update history every 1 game second (10 ticks) to save memory
            let newHistory = asset.history;
            if (Math.floor(newTime * 10) % 10 === 0) {
                newHistory = [...asset.history, { time: newTime, price: newPrice }].slice(-50);
            }

            newAssets[key] = { ...asset, price: newPrice, history: newHistory };

            // Calculate Portfolio Value
            const item = portfolio[key];
            if (item) {
                newNetWorth += item.quantity * newPrice;
            }
        });

        set({ time: newTime, assets: newAssets, netWorth: newNetWorth, currentNews });
    },

    buy: (assetId, amount) => {
        const { assets, balance, portfolio } = get();
        const asset = assets[assetId];
        if (!asset) return;

        // Check if enough balance
        const cost = amount; // dollar amount to buy
        if (balance < cost) return; // or partial buy

        const fee = cost * 0.003;
        const actualCost = cost - fee;
        const quantity = actualCost / asset.price;

        // Update Init
        const currentItem = portfolio[assetId] || { assetId, quantity: 0, avgCost: 0 };
        const newQuantity = currentItem.quantity + quantity;
        const newAvgCost = (currentItem.avgCost * currentItem.quantity + actualCost) / newQuantity;

        set({
            balance: balance - cost,
            portfolio: { ...portfolio, [assetId]: { ...currentItem, quantity: newQuantity, avgCost: newAvgCost } }
        });
    },

    sell: (assetId, amount) => {
        const { assets, balance, portfolio } = get();
        const asset = assets[assetId];
        const item = portfolio[assetId];
        if (!asset || !item) return;

        // amount is dollar value to see
        // If amount > holding value, sell max
        let sellValue = amount;
        const holdingValue = item.quantity * asset.price;
        if (sellValue > holdingValue) sellValue = holdingValue;

        const quantityToSell = sellValue / asset.price;
        const fee = sellValue * 0.003;
        const proceed = sellValue - fee;

        const newQuantity = item.quantity - quantityToSell;

        // If rounding error leaves dust, handle it?
        // For now simple float math.

        const newPortfolio = { ...portfolio };
        if (newQuantity < 0.0001) {
            delete newPortfolio[assetId];
        } else {
            newPortfolio[assetId] = { ...item, quantity: newQuantity };
        }

        set({
            balance: balance + proceed,
            portfolio: newPortfolio
        });
    }

}));

export default useGameStore;
