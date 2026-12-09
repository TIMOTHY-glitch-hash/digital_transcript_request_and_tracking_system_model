# Digital Transcript Request and Tracking System

SWE2106 Etivity 5: a digital solution for the Academic Registrar's department at Mbarara University of Science and Technology (MUST). Students request transcripts online and track them. Registrar staff review, approve or reject, and issue them.

## Features
- Online transcript request form with input validation
- Student status (finalist or continuing). Official transcripts are for finalists only
- Status tracking: `submitted -> under_review -> approved / rejected -> issued`
- Approval checklist: identity verified, fees cleared, eligible (all required)
- Audit history of every status change
- Duplicate protection (one open request per student per type)

## Tech stack
Node.js, Express, Supabase (PostgreSQL), HTML/CSS/JavaScript front end, Postman for API testing.

## Setup
1. Clone and install:
   ```
   git clone https://github.com/TIMOTHY-glitch-hash/digital_transcript_request_and_tracking_system.git
   cd digital_transcript_request_and_tracking_system
   npm install
   ```

5. Start the server: `npm run dev`
6. Open http://localhost:3000

## Pages
| Page | URL | Who |
|---|---|---|
| New request | `/` | Student |
| Track request | `/track.html` | Student |
| Registrar console | `/registrar.html` | Registrar staff |

## API (base: `/api/v1/transcript-requests`)
| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| POST | `/` | Create a request | 201 |
| GET | `/?status=&studentNumber=` | List and filter | 200 |
| GET | `/:id` | Get one request | 200 |
| PATCH | `/:id/status` | Move to the next status | 200 |
| DELETE | `/:id` | Cancel (only while submitted) | 204 |
| GET | `/health` (server root) | Health check | 200 |

Sample create body:
```json
{
  "studentNumber": "2023/BSE/045",
  "fullName": "Akello Grace",
  "email": "grace.akello@must.ac.ug",
  "program": "BSc Software Engineering",
  "studentStatus": "finalist",
  "type": "official",
  "copies": 2,
  "deliveryMethod": "pickup"
}
```
Approve body: `{ "status": "approved", "checks": { "identityVerified": true, "feesCleared": true, "eligible": true }, "note": "All checks passed" }`

## Responses and errors
Success: `{ "success": true, "data": ... }`. Error: `{ "success": false, "error": { "code", "message", "details" } }`.

| Status | Code | When |
|---|---|---|
| 400 | VALIDATION_ERROR | Bad or missing fields, reject without a note |
| 400 | INVALID_JSON | Malformed JSON body |
| 404 | NOT_FOUND | Unknown request id or route |
| 409 | DUPLICATE_REQUEST | Student already has an open request of this type |
| 409 | CONFLICT | Request was changed by someone else at the same time |
| 422 | NOT_ELIGIBLE | Continuing student asks for an official transcript |
| 422 | INVALID_TRANSITION | Skipping or reversing a status step |
| 422 | APPROVAL_CRITERIA_NOT_MET | Approving without all three checks true |
| 422 | NOT_CANCELLABLE | Cancelling after review has started |

## Testing with Postman
Import `postman/transcript-api.postman_collection.json` (22 requests with tests and descriptions), start the server, and run the collection. It uses random student numbers, so it can be re-run any time.

## Project structure
```
src/server.js            Express app, serves the frontend, error handlers
src/routes/requests.js   API routes, validation, business rules
src/db/client.js         Supabase connection
frontend/                HTML pages, css/style.css, js/

```
