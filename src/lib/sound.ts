let ctx: AudioContext | null = null;

function getCtx() {
	if (typeof window === 'undefined') return null;
	if (!ctx) {
		const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
		if (!AC) return null;
		ctx = new AC();
	}
	return ctx;
}

/** Muss einmal nach einer Nutzerinteraktion laufen, damit Töne auch im Hintergrund abgespielt werden dürfen. */
export function unlockAudio() {
	const c = getCtx();
	if (c && c.state === 'suspended') void c.resume();
}

function tone(freq: number, start: number, duration: number, volume = 0.18, type: OscillatorType = 'square') {
	const c = getCtx();
	if (!c) return;
	const osc = c.createOscillator();
	const gain = c.createGain();
	osc.type = type;
	osc.frequency.value = freq;
	gain.gain.setValueAtTime(0, c.currentTime + start);
	gain.gain.linearRampToValueAtTime(volume, c.currentTime + start + 0.01);
	gain.gain.setValueAtTime(volume, c.currentTime + start + duration - 0.02);
	gain.gain.linearRampToValueAtTime(0, c.currentTime + start + duration);
	osc.connect(gain).connect(c.destination);
	osc.start(c.currentTime + start);
	osc.stop(c.currentTime + start + duration + 0.05);
}

/** Klassischer Melder-Alarm: Zweiton-Folge */
export function playPagerAlarm() {
	unlockAudio();
	for (let r = 0; r < 3; r++) {
		const base = r * 1.1;
		tone(1050, base, 0.16);
		tone(1050, base + 0.22, 0.16);
		tone(1050, base + 0.44, 0.16);
		tone(780, base + 0.66, 0.32);
	}
}

export function playAttention() {
	unlockAudio();
	tone(880, 0, 0.12, 0.12, 'sine');
	tone(1320, 0.15, 0.18, 0.12, 'sine');
}

export function playEmergency() {
	unlockAudio();
	for (let i = 0; i < 4; i++) {
		tone(1400, i * 0.3, 0.14, 0.2, 'sawtooth');
		tone(900, i * 0.3 + 0.15, 0.14, 0.2, 'sawtooth');
	}
}
