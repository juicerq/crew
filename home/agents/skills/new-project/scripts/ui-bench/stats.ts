export function median(samples: number[]): number {
	const sorted = samples.toSorted((a, b) => a - b);
	const lower = sorted[Math.floor((sorted.length - 1) / 2)];
	const upper = sorted[Math.floor(sorted.length / 2)];

	if (lower === undefined || upper === undefined) {
		throw new Error("Cannot compute a median without samples");
	}

	return (lower + upper) / 2;
}
