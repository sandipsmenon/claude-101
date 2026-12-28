# Review checklist

Use the sections that match the changed files. These are questions to investigate, not findings.

## Every change

- Does it do what was asked, and only that?
- What happens with empty, missing, very large, or repeated input?
- Is there a test that would fail without the change?
- Did names, comments, and docs stay true?
- Is there a simpler way that already exists in the codebase?

## Backend

- Does the handler contain logic that belongs in a service?
- Is every error path mapped to the right status code? Does `detail` leak internals?
- Does `async def` contain blocking work?
- Does a schema change break existing `/api/v1` clients?
- Is shared module-level data mutable?

## Frontend

- Are loading, error, and empty states handled for each query?
- Can state become stale? Is server data copied into `useState`?
- Does an effect derive state or miss its cleanup?
- Does everything work by keyboard, with an accessible name?
- Is a type cast hiding a shape that the API does not guarantee?

## Security

- Could a secret reach Git, a log, an error message, or a `VITE_` variable?
- Is outside input validated before use?
- Do CORS origins, container users, or workflow permissions become broader?
- Is a new dependency necessary, maintained, and pinned?

## Instructions and docs

- Does a new instruction duplicate or contradict another one?
- Does each `paths` pattern match real files?
- Do documented commands and paths exist?
