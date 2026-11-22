let audio: AudioContext | null = null;

export function chime() {
    try {
        audio ??= new AudioContext();
        const start = audio.currentTime;

        [880, 1320].forEach((frequency, i) => {
            const osc = audio!.createOscillator();
            const gain = audio!.createGain();
            const at = start + i * 0.14;

            osc.type = 'sine';
            osc.frequency.value = frequency;
            gain.gain.setValueAtTime(0.0001, at);
            gain.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);
            osc.connect(gain).connect(audio!.destination);
            osc.start(at);
            osc.stop(at + 0.4);
        });
    } catch {
        // Autoplay policy: no sound until the user has touched the page once.
    }
}

export function buzz(pattern: number | number[] = [120, 60, 120]) {
    try {
        navigator.vibrate?.(pattern);
    } catch {
        // Not every browser exposes vibration.
    }
}

// Re-acquired on visibility change, since browsers drop the lock when hidden.
export function keepAwake(): () => void {
    let lock: WakeLockSentinel | null = null;
    let active = true;

    async function acquire() {
        if (!active || document.visibilityState !== 'visible') {
            return;
        }

        try {
            lock = await navigator.wakeLock?.request('screen');
        } catch {
            lock = null;
        }
    }

    const onVisible = () => void acquire();

    document.addEventListener('visibilitychange', onVisible);
    void acquire();

    return () => {
        active = false;
        document.removeEventListener('visibilitychange', onVisible);
        void lock?.release().catch(() => {});
    };
}

export function whenVisible(callback: () => void): () => void {
    const handler = () => {
        if (document.visibilityState === 'visible') {
            callback();
        }
    };

    document.addEventListener('visibilitychange', handler);

    return () => document.removeEventListener('visibilitychange', handler);
}
