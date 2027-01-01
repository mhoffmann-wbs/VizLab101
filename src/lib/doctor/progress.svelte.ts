// Chart Doctor progress (diagnosed, fixed), persisted in localStorage. Call `doctorProgress.load()`
// once on the client before reading it (pages do it in onMount; prerendering sees no progress).
const KEY = 'vizlab-doctor';
type Status = { diagnosed?: boolean; fixed?: boolean };
let done = $state<Record<string, Status>>({});

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(done));
	} catch {
		// Storage can be unavailable (private mode); progress still holds for this page view.
	}
}

export const doctorProgress = {
	load() {
		try {
			const stored = JSON.parse(localStorage.getItem(KEY) ?? '{}');
			if (stored && typeof stored === 'object') done = stored;
		} catch {
			// Unreadable entry: start fresh.
		}
	},
	of(id: string): Status {
		return done[id] ?? {};
	},
	set(id: string, status: Status) {
		done = { ...done, [id]: { ...done[id], ...status } };
		save();
	},
	restart(id: string) {
		done = Object.fromEntries(Object.entries(done).filter(([k]) => k !== id));
		save();
	}
};
