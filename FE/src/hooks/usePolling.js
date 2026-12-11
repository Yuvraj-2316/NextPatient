import { useEffect, useRef } from "react";

// Runs `callback` once right away, then every `intervalMs`, while the component is on screen.
// This is what makes the queue "real-time": the page asks CE2 for fresh data on a timer.
export default function usePolling(callback, intervalMs) {
    // Keep the newest callback without restarting the timer when it changes
    const savedCallback = useRef(callback);

    useEffect(() => {
        savedCallback.current = callback;
    }, [callback]);

    useEffect(() => {
        function tick() {
            savedCallback.current();
        }

        tick();                                        // load immediately
        const timer = setInterval(tick, intervalMs);   // then repeat every intervalMs

        // Cleanup: runs when the page is left, so no timer keeps running in the background
        return () => clearInterval(timer);
    }, [intervalMs]);
}