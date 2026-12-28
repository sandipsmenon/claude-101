---
description: Code-level conventions for the Python backend
paths:
  - 'apps/backend/**/*.py'
---

# Python conventions

- Annotate every parameter and return value. MyPy runs in strict mode.
- Use built-in generics and `X | None`, not `typing.List` or `Optional`.
- Avoid `Any` and `# type: ignore`. If one is unavoidable, use a specific code and explain it.
- Begin every module, class, and public function with a one-line docstring that adds information. Test
  functions do not need one.
- Use `def` for handlers and services. Use `async def` only when the body awaits something: blocking
  code inside `async def` stalls the whole server.
- Return schema instances from services, never bare dictionaries.
- Keep module-level data immutable: a tuple of models, not a list.
- Catch the narrowest exception, and chain with `raise ... from error`.
- Use absolute imports from `app`.
- Pin a new dependency with `==` in `requirements.txt`, or in `requirements-dev.txt` for tools.
