import type { Asset, Category } from '../types';
import { differenceInDays } from 'date-fns';

const START_DATE = new Date('2020-01-01');

// Global market sentiment multipliers
const TRENDS: { start: string; end: string; factor: number; description: string }[] = [
    { start: '2020-01-01', end: '2020-02-19', factor: 1.05, description: "Pre-COVID Highs" },
    { start: '2020-02-20', end: '2020-03-23', factor: 0.65, description: "COVID Crash" },
    { start: '2020-03-24', end: '2021-12-31', factor: 1.8, description: "Tech Bull Run / Stimulus" },
    { start: '2022-01-01', end: '2022-10-15', factor: 0.7, description: "Inflation / Rate Hikes / Bear Market" },
    { start: '2022-10-16', end: '2023-12-31', factor: 1.5, description: "AI Boom (ChatGPT)" },
    { start: '2024-01-01', end: '2026-12-31', factor: 2.0, description: "AI Agent Era (Manus/Cursor)" },
];

export function getTrendFactor(date: Date, category: Category): number {
    const dateStr = date.toISOString().split('T')[0];
    const trend = TRENDS.find(t => dateStr >= t.start && dateStr <= t.end);
    let factor = trend ? trend.factor : 1.0;

    // Sector adjustments during periods
    if (trend?.description.includes("AI Boom")) {
        if (category === 'AI_Core' || category === 'Free_Market') factor *= 1.5;
        if (category === 'China_Project') factor *= 0.8; // Geopolitics
    }
    if (trend?.description.includes("Bear Market")) {
        if (category === 'Free_Market') factor *= 0.6; // Blended risk
    }
    if (trend?.description.includes("COVID Crash")) {
        if (category === 'Free_Market') factor *= 0.8;
    }

    return factor;
}

export function calculatePrice(asset: Asset, date: Date): number {
    const days = differenceInDays(date, START_DATE);
    if (days < 0) return asset.price;

    // Reduced complexity for now - this function might be deprecated in favor of getNextPrice
    return asset.price;
}


export function getNextPrice(
    currentPrice: number,
    category: Category,
    volatility: number,
    date: Date,
    assetId: string,
    historyMap?: Record<string, number>
): number {
    // If we have history keyframes, use them as the "Gravity" center
    if (historyMap) {
        const year = date.getFullYear();
        const month = date.getMonth(); // 0-11
        const progress = (month + date.getDate() / 30) / 12; // Year progress 0-1

        const startPrice = historyMap[year.toString()];
        const endPrice = historyMap[(year + 1).toString()] || startPrice * 1.1; // Default 10% growth if no next year

        if (startPrice !== undefined) {
            // Linear interpolation target for this exact moment
            const targetPrice = startPrice + (endPrice - startPrice) * progress;

            // We want to pull currentPrice towards targetPrice, but allow volatility
            // If we just force targetPrice, it looks fake.
            // So: NewPrice = Current + (Target - Current) * PullFactor + Noise

            const pullFactor = 0.05; // How strongly it tracks the trend per tick
            // Reduce volatility if we are tracking a history to keep it tighter to the line, 
            // but still allow some wiggle.
            // Uses assetId hash for deterministic randomness foundation
            const idSum = assetId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            const noise = (Math.sin(month * 10 + idSum) * 0.5 + (Math.random() - 0.5)) * volatility * 0.05 * currentPrice;

            return currentPrice + (targetPrice - currentPrice) * pullFactor + noise;
        }
    }

    // Fallback to old logic if no history
    const randomMove = (Math.random() - 0.5) * volatility * 0.15;
    let drift = 0;

    const dateStr = date.toISOString().split('T')[0];
    const currentTrend = TRENDS.find(t => dateStr >= t.start && dateStr <= t.end);

    if (currentTrend) {
        if (currentTrend.factor > 1.2) drift = 0.001;
        else if (currentTrend.factor < 0.8) drift = -0.001;
        else drift = 0;
    }

    // Sector Overrides
    if (category === 'AI_Core' && date.getFullYear() >= 2023) drift += 0.002;
    if (category === 'Free_Market' && date.getFullYear() === 2022) drift -= 0.003;

    return currentPrice * (1 + drift + randomMove);
}
