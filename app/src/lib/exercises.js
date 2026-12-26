// Exercises placed between reading cards. `after` is text from the card they follow.
// Written for lesson 12.1 first; other lessons get theirs later.
export const EXERCISES = {
	'modules/m12-reliability-patterns/12-1-retry': [
		{
			after: '**Sort the faults.**',
			k: 'sort',
			title: 'Exercise: retry or not?',
			prompt: 'Which of these should the caller retry?',
			items: [
				['503', 'service unavailable, overloaded', true],
				['400', 'the request is wrong', false],
				['Time-out', 'no reply in time', true],
				['403', 'not allowed', false],
				['429', 'too many requests', true],
				['404', 'not found', false]
			]
		},
		{ after: '**Wait, and wait longer each time.**', k: 'backoff', title: 'Try: backoff and jitter' },
		{
			after: '*How to recognise it on a diagram.*',
			k: 'choice',
			title: 'Check: spot it',
			prompt: 'Two arrows on one path both say "retry 3×": chat app → question service → model. What is wrong?',
			options: ['Nothing: more retries means fewer errors', 'Two layers retry, so one failure can become 16 calls', 'The chat app should not talk to the question service', 'Retries need a longer first wait'],
			answer: 1,
			why: "Retry in one place. With 3 retries in each of two layers, each of the app's 4 attempts makes 4 calls to the model. That is the Module 8 warning sign; only the question service should retry."
		},
		{
			after: '**Backoff spreads retries; it does not remove them.**',
			k: 'choice',
			title: 'Check: a long outage',
			prompt: 'The model provider fails for a whole minute. Every question retries 3 times with backoff and jitter. During that minute, the load on the provider is about…',
			options: ['About normal: backoff spreads the retries out', 'About half: jitter cancels some of them', 'Close to four times normal', 'Close to zero: everyone is waiting'],
			answer: 2,
			why: 'Backoff spreads retries; it does not remove them. Each question still makes its 3 retries during the outage, so the load is close to 4 times normal. For long faults you need a retry budget or a circuit breaker (12.2).'
		}
	]
};
