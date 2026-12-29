# API routes

Rules for everything under `src/app/api`. Copy the pattern in `requests/route.ts`.

## A route is a folder

One folder per route, with three files:

- `route.ts`: one exported function per HTTP method (`GET`, `POST`, `PATCH`).
- `types.ts`: the Zod schemas for the request and the response, and the types inferred from them.
- `route.test.ts`: tests that call the handler and parse the response through the schemas.

The schemas in `types.ts` are the contract. Change the schema first, then the handler. Tests check responses against those same schemas, so a response that drifts from its schema fails.

## Status codes

| Code | When                                                                       | Body                                     |
| ---- | -------------------------------------------------------------------------- | ---------------------------------------- |
| 200  | A read or an update succeeded.                                             | The response schema.                     |
| 201  | `POST` created something.                                                  | The response schema.                     |
| 400  | The body is missing, malformed or fails the schema, or a value is unknown. | `{ error, issues: [{ path, message }] }` |
| 404  | The id in the URL does not exist.                                          | `{ error }`                              |
| 500  | Anything the handler throws.                                               | `{ error: "Internal server error" }`     |

Parse input with `safeParse` and answer 400 on failure. Never let a thrown error reach the client: catch it, `console.error` it, return 500.

## Handlers hold no logic

A handler reads the request, calls a function in `src/lib`, and turns the result into a `Response`. Validation rules, storage, status changes and CSV building live in `src/lib` (`requests.ts`, `request-status.ts`, `csv.ts`). If a handler needs a new rule, add it to `src/lib` with its own test and call it. Import the schema from `src/lib` when the route and the library share one. Do not copy it.

## Reading `request.url`

A `GET` that reads data which changes must read `request.url` (or call `connection()`), so the build does not prerender it once and serve that copy to everyone. The build logs a "bail out of prerendering" error for these routes. That is expected, and the route is listed as dynamic (`ƒ`).
