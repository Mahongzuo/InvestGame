import { useRef, useCallback } from 'react';

export default function useLongPress(callback: () => void, ms = 100) {
    const timerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

    const start = useCallback(() => {
        callback(); // Immediate fire
        timerRef.current = setInterval(callback, ms);
    }, [callback, ms]);

    const stop = useCallback(() => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = undefined;
        }
    }, []);

    return {
        onMouseDown: start,
        onMouseUp: stop,
        onMouseLeave: stop,
        onTouchStart: start,
        onTouchEnd: stop,
    };
}
