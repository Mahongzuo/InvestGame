import { addDays, format } from 'date-fns';

export const START_DATE = new Date('2020-01-01');
export const END_DATE = new Date('2026-12-31');
export const TOTAL_GAME_SECONDS = 600;
export const TOTAL_DAYS = 2557; // Approx 7 years

export function getGameDate(progress: number): Date {
    // progress: 0 to 1
    const daysToAdd = Math.floor(progress * TOTAL_DAYS);
    return addDays(START_DATE, daysToAdd);
}

export function formatGameDate(date: Date): string {
    return format(date, 'yyyy-MM-dd');
}
