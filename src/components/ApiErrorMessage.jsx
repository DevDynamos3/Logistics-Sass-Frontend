"use client";

export default function ApiErrorMessage({ error }) {
    const problem = error?.problem || error;
    const validation = problem?.errors && Object.entries(problem.errors).flatMap(([field, messages]) =>
        (Array.isArray(messages) ? messages : [messages]).map((message) => `${field}: ${message}`),
    );

    if (!problem && !error?.message) return null;

    return (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <p className="font-black">{problem?.title || error?.message || "Request failed"}</p>
            {problem?.detail && <p className="mt-1">{problem.detail}</p>}
            {validation?.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-5">
                    {validation.map((message) => <li key={message}>{message}</li>)}
                </ul>
            )}
            {problem?.status === 401 && <p className="mt-2 font-bold">Your session has expired. Please sign in again.</p>}
            {problem?.status === 403 && <p className="mt-2 font-bold">This role does not have permission for that action.</p>}
        </div>
    );
}
