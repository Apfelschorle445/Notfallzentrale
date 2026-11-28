import { useEffect, useState } from 'react';

/** Liefert die aktuelle Zeit in ms und aktualisiert sich im angegebenen Intervall. */
export function useNow(intervalMs = 1000) {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		const id = setInterval(() => setNow(Date.now()), intervalMs);
		return () => clearInterval(id);
	}, [intervalMs]);
	return now;
}