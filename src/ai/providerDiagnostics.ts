// Store only categories and public model labels in memory. No error payloads or prompts.
export const remedies = {
    authentication: 'Sign in again or check the configured API key.',
    quota: 'Check the account quota and rate limits before retrying.',
    unavailable: 'Check model availability, version and account access.',
    network: 'Check the connection, proxy and certificate settings.',
    configuration: 'Check the client configuration and supported flags in a terminal.',
    timeout: 'The request timed out. Try a smaller selection.',
    oversized: 'The response was too large. Reduce the scope.',
    invalid: 'The answer was not valid diagram output. Review the request.',
    cancelled: 'Generation was cancelled.',
    failed: 'Check provider status, client version and account access.',
} as const;
export type Failure = keyof typeof remedies;
export class ProviderFailure extends Error {
    constructor(readonly kind: Failure) { super(remedies[kind]); }
}

// Prefer typed errors above message matching. CLI wording varies by client version.
const failurePatterns: ReadonlyArray<[Failure, RegExp]> = [
    ['cancelled', /cancelled|canceled|cancellationerror|aborterror/i],
    ['quota', /429|quota|rate.limit|resource_exhausted/i],
    ['authentication', /401|unauthenticated|sign.in|authenticat|log.in|login|credential|invalid api.key|api[ _-]key (?:(?:is|was) )?(?:invalid|not valid|missing|expired|rejected|refused)|unauthorized/i],
    ['timeout', /timed? ?out|timeout/i],
    ['oversized', /too large/i],
    ['network', /network|fetch failed|ECONN|ENOTFOUND|certificate|proxy/i],
    ['configuration', /unknown (option|argument)|configuration|vertex ai|must specify|not configured/i],
    ['unavailable', /403|404|503|permission|not found|not available|unavailable|overloaded|model.missing/i],
    ['invalid', /invalid.output|invalid diagram|syntax error|unexpected cli response|parse error/i],
];

export function classifyFailure(error: unknown): Failure {
    if (error instanceof ProviderFailure) { return error.kind; }
    const fields = error as {code?: string; name?: string; status?: number} | undefined;
    if (fields?.code === 'NoPermissions') { return 'authentication'; }
    if (fields?.code === 'Blocked' || fields?.code === 'NotFound') { return 'unavailable'; }
    const text = [fields?.status, fields?.code, fields?.name, error instanceof Error ? error.message : String(error)].join(' ');
    for (const [kind, pattern] of failurePatterns) {
        if (pattern.test(text)) { return kind; }
    }
    return 'failed';
}

interface Attempt { model: string; attempt: number; result: Failure | 'validated'; time: string }
const history: Attempt[] = [];
export function recordAttempt(model: string, attempt: number, result: Attempt['result']): void {
    history.unshift({ model: model.replace(/[\r\n\t]/g, ' ').slice(0, 90), attempt, result, time: new Date().toISOString().slice(11, 19) });
    history.length = Math.min(history.length, 20);
}
export function recentAttempts(): readonly Readonly<Attempt>[] { return history.map(item => ({ ...item })); }
export function clearAttempts(): void { history.length = 0; }
