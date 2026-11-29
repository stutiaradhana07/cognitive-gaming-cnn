# 03 — API Contracts
## AI-Based Cognitive Gaming and Memory Assistance Platform for Elderly People

**Document purpose:** Define how the patient application, caregiver dashboard, backend, database, and machine-learning modules communicate. All five team members should follow these contracts while developing independently.

**Version:** 1.0 — Student Prototype  
**Backend:** FastAPI (Python)  
**Database:** MongoDB  
**Base URL (local):** `http://localhost:8000/api/v1`  
**Content type:** `application/json`, except file uploads  
**Timestamp format:** ISO 8601 UTC, e.g. `2026-11-25T10:30:00Z`

---

# 1. How the Application Communicates

The application follows a centralised backend architecture.

```text
Patient React App ───────────────┐
                                 │
                                 │ HTTP + JSON
Caregiver React Dashboard ───────┼────> FastAPI Backend
                                 │          │
                                 │          ├── Validate requests
                                 │          ├── Check permissions
                                 │          ├── Call ML modules
                                 │          └── Read/write MongoDB
                                 │
                                 └<──── JSON responses
```

### Important architectural rules

1. The frontend communicates with the backend through HTTP requests.
2. The frontend must never connect directly to MongoDB.
3. The backend validates incoming data before saving it.
4. The backend checks whether a caregiver is authorised to access a requested patient.
5. ML modules receive structured Python data and return structured results.
6. All API request and response field names use `snake_case`.
7. All API responses use JSON unless an endpoint explicitly returns a file.
8. The same `patient_id` must be used across all modules.
9. ML models do not need separate backend servers. They can be imported and called through Python service functions.

---

# 2. Common API Conventions

## 2.1 Base URL

Local development:

```text
http://localhost:8000/api/v1
```

Example:

```text
http://localhost:8000/api/v1/patients/pat_demo_001
```

Keep the `/api/v1` prefix so future API changes can be introduced without breaking the original routes.

## 2.2 HTTP Methods

| Method | Purpose | Example |
|---|---|---|
| GET | Retrieve data | Get patient profile |
| POST | Create data or perform an operation | Save game result |
| PUT | Replace an existing resource | Replace patient profile |
| PATCH | Update selected fields | Mark reminder completed |
| DELETE | Remove or deactivate a resource | Deactivate memory entry |

For the initial prototype, prioritise `GET` and `POST`. Add `PATCH` where required.

## 2.3 Standard Success Response

For a single resource:

```json
{
  "success": true,
  "data": {
    "patient_id": "pat_demo_001",
    "name": "Demo Patient"
  },
  "message": "Patient retrieved successfully."
}
```

For a list:

```json
{
  "success": true,
  "data": [],
  "count": 0,
  "message": "Records retrieved successfully."
}
```

## 2.4 Standard Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Score must be between 0 and 100.",
    "details": {
      "field": "score"
    }
  }
}
```

### HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful read or update |
| 201 | Resource created |
| 400 | Invalid request or operation |
| 401 | User is not authenticated |
| 403 | User lacks permission |
| 404 | Resource not found |
| 422 | Request validation failed |
| 500 | Internal server error |

Never return stack traces, database credentials, or internal file paths to the frontend.

## 2.5 Date and Time Convention

- Send timestamps in ISO 8601 UTC format.
- Store timestamps in UTC.
- Convert them to the patient's configured timezone for display.
- Do not send ambiguous dates such as `25/11/26`.

Example:

```json
{
  "created_at": "2026-11-25T10:30:00Z"
}
```

---

# 3. Endpoint Summary

| Feature | Method | Endpoint | Primary Owner |
|---|---|---|---|
| Create patient | POST | `/patients` | Member 5 |
| Get patient | GET | `/patients/{patient_id}` | Member 5 |
| Update patient | PATCH | `/patients/{patient_id}` | Member 5 |
| List games | GET | `/games` | Member 2 + 5 |
| Get one game | GET | `/games/{game_id}` | Member 2 + 5 |
| Save game result | POST | `/game-results` | Member 2 + 5 |
| Get game history | GET | `/game-results/{patient_id}` | Member 5 |
| Get performance summary | GET | `/performance/{patient_id}` | Member 3 + 5 |
| Create recommendation | POST | `/recommendations` | Member 3 + 5 |
| Get recommendations | GET | `/recommendations/{patient_id}` | Member 3 + 5 |
| Create memory | POST | `/memories` | Member 4 + 5 |
| Get memories | GET | `/memories/{patient_id}` | Member 4 + 5 |
| Search memories | POST | `/memories/search` | Member 4 + 5 |
| Create reminder | POST | `/reminders` | Member 5 |
| Get reminders | GET | `/reminders/{patient_id}` | Member 5 |
| Update reminder | PATCH | `/reminders/{reminder_id}` | Member 5 |
| Caregiver dashboard | GET | `/caregiver/{caregiver_id}/dashboard` | Member 5 |
| Patient activity report | GET | `/reports/{patient_id}` | Member 5 |

---

# 4. Patient Endpoints

## 4.1 Create Patient

**Method:** POST  
**Endpoint:** `/patients`

Purpose: Create a new patient profile.

### Request Body

```json
{
  "name": "Demo Patient",
  "age": 70,
  "preferred_language": "en",
  "timezone": "Asia/Kolkata",
  "caregiver_ids": ["care_demo_001"],
  "accessibility_settings": {
    "font_size": "large",
    "high_contrast": true,
    "audio_enabled": true
  }
}
```

### Successful Response — 201 Created

```json
{
  "success": true,
  "data": {
    "patient_id": "pat_demo_001",
    "name": "Demo Patient",
    "age": 70,
    "preferred_language": "en",
    "timezone": "Asia/Kolkata",
    "caregiver_ids": ["care_demo_001"],
    "profile_image_url": null,
    "accessibility_settings": {
      "font_size": "large",
      "high_contrast": true,
      "audio_enabled": true
    },
    "created_at": "2026-11-25T08:00:00Z",
    "updated_at": "2026-11-25T08:00:00Z"
  },
  "message": "Patient created successfully."
}
```

The backend generates `patient_id`, `created_at`, and `updated_at`.

## 4.2 Get Patient

**Method:** GET  
**Endpoint:** `/patients/{patient_id}`

Example:

```text
GET /api/v1/patients/pat_demo_001
```

### Response

```json
{
  "success": true,
  "data": {
    "patient_id": "pat_demo_001",
    "name": "Demo Patient",
    "age": 70,
    "preferred_language": "en",
    "timezone": "Asia/Kolkata",
    "caregiver_ids": ["care_demo_001"],
    "profile_image_url": null,
    "accessibility_settings": {
      "font_size": "large",
      "high_contrast": true,
      "audio_enabled": true
    },
    "created_at": "2026-11-25T08:00:00Z",
    "updated_at": "2026-11-25T08:00:00Z"
  },
  "message": "Patient retrieved successfully."
}
```

## 4.3 Update Patient Preferences

**Method:** PATCH  
**Endpoint:** `/patients/{patient_id}`

### Request Body

```json
{
  "preferred_language": "hi",
  "accessibility_settings": {
    "font_size": "large",
    "high_contrast": true,
    "audio_enabled": true
  }
}
```

The backend updates only the supplied fields and refreshes `updated_at`.

---

# 5. Game Catalogue and Gameplay Endpoints

## 5.1 List Available Games

**Method:** GET  
**Endpoint:** `/games`

### Response

```json
{
  "success": true,
  "count": 4,
  "data": [
    {
      "game_id": "memory_match",
      "name": "Memory Match",
      "description": "Find matching pairs of pictures.",
      "cognitive_skill": "visual_memory",
      "instructions": "Look at the pictures and find the matching pairs.",
      "supported_languages": ["en"],
      "difficulty_levels": [1, 2, 3, 4, 5],
      "is_active": true
    },
    {
      "game_id": "sequence_memory",
      "name": "Sequence Memory",
      "description": "Repeat a sequence in the same order.",
      "cognitive_skill": "working_memory",
      "instructions": "Watch the sequence and repeat it.",
      "supported_languages": ["en"],
      "difficulty_levels": [1, 2, 3, 4, 5],
      "is_active": true
    },
    {
      "game_id": "object_recognition",
      "name": "Object Recognition",
      "description": "Identify familiar objects.",
      "cognitive_skill": "object_identification",
      "instructions": "Look at the picture and identify the object.",
      "supported_languages": ["en"],
      "difficulty_levels": [1, 2, 3, 4, 5],
      "is_active": true
    },
    {
      "game_id": "routine_sequencing",
      "name": "Routine Sequencing",
      "description": "Arrange everyday activities in order.",
      "cognitive_skill": "sequencing",
      "instructions": "Arrange the activities in a sensible order.",
      "supported_languages": ["en"],
      "difficulty_levels": [1, 2, 3, 4, 5],
      "is_active": true
    }
  ],
  "message": "Games retrieved successfully."
}
```

## 5.2 Get One Game

**Method:** GET  
**Endpoint:** `/games/{game_id}`

Returns one game object using the same fields as the game catalogue response.

## 5.3 Save a Game Result

**Method:** POST  
**Endpoint:** `/game-results`

Member 2 sends the result after a game session. Member 5's backend validates and saves it.

### Request Body

```json
{
  "patient_id": "pat_demo_001",
  "game_id": "memory_match",
  "difficulty_level": 1,
  "score": 70,
  "attempts": 5,
  "completion_time_seconds": 110,
  "status": "completed",
  "game_data": {
    "total_pairs": 5,
    "matched_pairs": 3
  }
}
```

### Successful Response — 201 Created

```json
{
  "success": true,
  "data": {
    "record_id": "game_demo_001",
    "patient_id": "pat_demo_001",
    "game_id": "memory_match",
    "difficulty_level": 1,
    "score": 70,
    "attempts": 5,
    "completion_time_seconds": 110,
    "status": "completed",
    "game_data": {
      "total_pairs": 5,
      "matched_pairs": 3
    },
    "played_at": "2026-11-25T09:00:00Z"
  },
  "message": "Game result saved successfully."
}
```

### Validation

- `score`: 0–100.
- `difficulty_level`: integer 1–5.
- `attempts`: integer greater than or equal to 0.
- `completion_time_seconds`: number greater than or equal to 0.
- `game_id` and `patient_id` must exist.
- `status`: `completed` or `abandoned`.

The backend generates `record_id` and `played_at`.

## 5.4 Get a Patient's Game History

**Method:** GET  
**Endpoint:** `/game-results/{patient_id}`

Optional query parameters:

```text
?limit=20&game_id=memory_match
```

### Response

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "record_id": "game_demo_001",
      "patient_id": "pat_demo_001",
      "game_id": "memory_match",
      "difficulty_level": 1,
      "score": 70,
      "attempts": 5,
      "completion_time_seconds": 110,
      "status": "completed",
      "game_data": {
        "total_pairs": 5,
        "matched_pairs": 3
      },
      "played_at": "2026-11-25T09:00:00Z"
    }
  ],
  "message": "Game history retrieved successfully."
}
```

---

# 6. Adaptive Learning and Performance Endpoints

## 6.1 Get Performance Summary

**Method:** GET  
**Endpoint:** `/performance/{patient_id}`

Optional query parameter:

```text
?days=7
```

### Response

```json
{
  "success": true,
  "data": {
    "performance_id": "perf_demo_001",
    "patient_id": "pat_demo_001",
    "period_start": "2026-11-18T00:00:00Z",
    "period_end": "2026-11-25T23:59:59Z",
    "total_games_played": 8,
    "average_score": 76.5,
    "memory_match_average": 80,
    "sequence_memory_average": 70,
    "object_recognition_average": null,
    "routine_sequencing_average": 79,
    "average_completion_time_seconds": 102.5,
    "generated_at": "2026-11-25T12:00:00Z"
  },
  "message": "Performance summary retrieved successfully."
}
```

If no records exist, use `null` for averages that cannot be calculated. Do not use zero to mean "no data".

## 6.2 Create a Recommendation

**Method:** POST  
**Endpoint:** `/recommendations`

The backend calls Member 3's adaptive learning service. If the trained model is unavailable, use a simple rule-based fallback.

### Request Body

```json
{
  "patient_id": "pat_demo_001"
}
```

### Successful Response — 201 Created

```json
{
  "success": true,
  "data": {
    "recommendation_id": "rec_demo_001",
    "patient_id": "pat_demo_001",
    "recommended_game": "memory_match",
    "recommended_difficulty": 2,
    "reason": "Suggested based on recent game activity.",
    "model_name": "rule_based_v1",
    "based_on_records": ["game_demo_001"],
    "created_at": "2026-11-25T12:15:00Z",
    "is_active": true
  },
  "message": "Recommendation generated successfully."
}
```

## 6.3 Get Recommendations

**Method:** GET  
**Endpoint:** `/recommendations/{patient_id}`

Optional query parameter:

```text
?active_only=true
```

### Response

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "recommendation_id": "rec_demo_001",
      "patient_id": "pat_demo_001",
      "recommended_game": "memory_match",
      "recommended_difficulty": 2,
      "reason": "Suggested based on recent game activity.",
      "model_name": "rule_based_v1",
      "based_on_records": ["game_demo_001"],
      "created_at": "2026-11-25T12:15:00Z",
      "is_active": true
    }
  ],
  "message": "Recommendations retrieved successfully."
}
```

### Adaptive Module Contract

Member 3's Python function should accept recent gameplay history and return:

```json
{
  "recommended_game": "memory_match",
  "recommended_difficulty": 2,
  "reason": "A gradual difficulty level is suggested based on recent sessions.",
  "model_name": "ann_adaptive_v1"
}
```

The backend adds IDs and timestamps and saves the result.

---

# 7. Memory Assistance Endpoints

## 7.1 Create a Memory Entry

**Method:** POST  
**Endpoint:** `/memories`

### Request Body

```json
{
  "patient_id": "pat_demo_001",
  "person_name": "Riya",
  "relationship": "Granddaughter",
  "description": "Riya enjoys drawing and visits on weekends.",
  "image_url": null,
  "audio_url": null,
  "verified_by_caregiver_id": "care_demo_001"
}
```

### Successful Response — 201 Created

```json
{
  "success": true,
  "data": {
    "memory_id": "mem_demo_001",
    "patient_id": "pat_demo_001",
    "person_name": "Riya",
    "relationship": "Granddaughter",
    "description": "Riya enjoys drawing and visits on weekends.",
    "image_url": null,
    "audio_url": null,
    "verified_by_caregiver_id": "care_demo_001",
    "is_active": true,
    "created_at": "2026-11-25T09:15:00Z",
    "updated_at": "2026-11-25T09:15:00Z"
  },
  "message": "Memory entry created successfully."
}
```

## 7.2 Get a Patient's Memory Entries

**Method:** GET  
**Endpoint:** `/memories/{patient_id}`

### Response

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "memory_id": "mem_demo_001",
      "patient_id": "pat_demo_001",
      "person_name": "Riya",
      "relationship": "Granddaughter",
      "description": "Riya enjoys drawing and visits on weekends.",
      "image_url": null,
      "audio_url": null,
      "verified_by_caregiver_id": "care_demo_001",
      "is_active": true,
      "created_at": "2026-11-25T09:15:00Z",
      "updated_at": "2026-11-25T09:15:00Z"
    }
  ],
  "message": "Memory entries retrieved successfully."
}
```

## 7.3 Search the Memory Book

**Method:** POST  
**Endpoint:** `/memories/search`

### Request Body

```json
{
  "patient_id": "pat_demo_001",
  "query": "Who is Riya?"
}
```

### Successful Response

```json
{
  "success": true,
  "data": {
    "answer": "Riya is listed in your memory book as your granddaughter.",
    "matched_memory_ids": ["mem_demo_001"],
    "confidence": 0.91,
    "source": "verified_memory_book",
    "needs_caregiver_confirmation": false
  },
  "message": "Memory search completed."
}
```

### If No Reliable Match Is Found

```json
{
  "success": true,
  "data": {
    "answer": "I could not find that information in your memory book.",
    "matched_memory_ids": [],
    "confidence": 0.0,
    "source": "verified_memory_book",
    "needs_caregiver_confirmation": true
  },
  "message": "No matching memory was found."
}
```

**Important rules:**
- Answers must be grounded in stored, caregiver-verified entries.
- Never invent names, relationships, events, or personal history.
- Confidence is a technical retrieval score, not a measure of patient cognition.

## 7.4 Optional Image or Audio Upload

If file uploads are implemented, use `multipart/form-data` rather than embedding binary files in JSON.

Possible endpoint:

```text
POST /api/v1/memories/{memory_id}/media
```

Form fields:
- `file`: image or audio file.
- `media_type`: `image` or `audio`.

The backend validates the file, stores it, and returns a reference URL.

For the first prototype, a local sample image path or placeholder URL is acceptable.

## 7.5 Internal Memory Assistant Functions

Member 4 can expose the following Python functions:

```python
def transcribe_audio(audio_path: str) -> dict:
    # Convert speech to text.
    pass


def find_matching_memory(patient_id: str, query: str) -> dict:
    # Search only verified memory entries for this patient.
    pass


def identify_registered_person(patient_id: str, image_path: str) -> dict:
    # Compare against registered, consented reference images.
    pass
```

Example transcription output:

```json
{
  "text": "Who is this person?",
  "language": "en"
}
```

Example face-matching output:

```json
{
  "matched_memory_id": "mem_demo_001",
  "person_name": "Riya",
  "confidence": 0.88,
  "requires_confirmation": true
}
```

A face match is a suggestion, not proof of identity. A caregiver should be able to confirm or correct it.

---

# 8. Reminder Endpoints

## 8.1 Create a Reminder

**Method:** POST  
**Endpoint:** `/reminders`

### Request Body

```json
{
  "patient_id": "pat_demo_001",
  "created_by_caregiver_id": "care_demo_001",
  "reminder_type": "daily_routine",
  "title": "Afternoon walk",
  "description": "A short walk with a family member, if comfortable.",
  "scheduled_time": "2026-11-25T10:30:00Z",
  "repeat_rule": "daily"
}
```

### Successful Response — 201 Created

```json
{
  "success": true,
  "data": {
    "reminder_id": "rem_demo_001",
    "patient_id": "pat_demo_001",
    "created_by_caregiver_id": "care_demo_001",
    "reminder_type": "daily_routine",
    "title": "Afternoon walk",
    "description": "A short walk with a family member, if comfortable.",
    "scheduled_time": "2026-11-25T10:30:00Z",
    "repeat_rule": "daily",
    "status": "pending",
    "completed_at": null,
    "created_at": "2026-11-25T10:00:00Z",
    "updated_at": "2026-11-25T10:00:00Z"
  },
  "message": "Reminder created successfully."
}
```

Allowed reminder types:
- `medication`
- `daily_routine`
- `appointment`
- `other`

## 8.2 Get Reminders for a Patient

**Method:** GET  
**Endpoint:** `/reminders/{patient_id}`

Optional query parameters:

```text
?status=pending&date=2026-11-25
```

### Response

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "reminder_id": "rem_demo_001",
      "patient_id": "pat_demo_001",
      "created_by_caregiver_id": "care_demo_001",
      "reminder_type": "daily_routine",
      "title": "Afternoon walk",
      "description": "A short walk with a family member, if comfortable.",
      "scheduled_time": "2026-11-25T10:30:00Z",
      "repeat_rule": "daily",
      "status": "pending",
      "completed_at": null,
      "created_at": "2026-11-25T10:00:00Z",
      "updated_at": "2026-11-25T10:00:00Z"
    }
  ],
  "message": "Reminders retrieved successfully."
}
```

## 8.3 Update Reminder Status

**Method:** PATCH  
**Endpoint:** `/reminders/{reminder_id}`

### Request Body

```json
{
  "status": "completed"
}
```

The backend sets `completed_at` when the status becomes `completed`.

Allowed statuses:
- `pending`
- `completed`
- `missed`
- `cancelled`

A completed status only means a user marked the reminder as completed. It does not independently verify that a medicine was taken or an activity occurred.

---

# 9. Caregiver Dashboard and Reports

## 9.1 Get Caregiver Dashboard

**Method:** GET  
**Endpoint:** `/caregiver/{caregiver_id}/dashboard`

Optional query parameter:

```text
?patient_id=pat_demo_001
```

If `patient_id` is omitted, return summaries for all patients linked to the caregiver.

If it is supplied, verify that the patient is linked to that caregiver.

### Response

```json
{
  "success": true,
  "data": {
    "caregiver_id": "care_demo_001",
    "patients": [
      {
        "patient_id": "pat_demo_001",
        "patient_name": "Demo Patient",
        "recent_games": [
          {
            "game_id": "memory_match",
            "score": 70,
            "played_at": "2026-11-25T09:00:00Z"
          }
        ],
        "average_score": 70,
        "pending_reminders": 1,
        "active_recommendation": {
          "recommended_game": "memory_match",
          "recommended_difficulty": 2
        }
      }
    ]
  },
  "message": "Caregiver dashboard retrieved successfully."
}
```

## 9.2 Get Patient Activity Report

**Method:** GET  
**Endpoint:** `/reports/{patient_id}`

Optional query parameter:

```text
?days=7
```

### Response

```json
{
  "success": true,
  "data": {
    "patient_id": "pat_demo_001",
    "period_days": 7,
    "total_games_played": 8,
    "average_score": 76.5,
    "game_breakdown": [
      {
        "game_id": "memory_match",
        "sessions": 3,
        "average_score": 80
      },
      {
        "game_id": "sequence_memory",
        "sessions": 2,
        "average_score": 70
      }
    ],
    "reminder_summary": {
      "pending": 1,
      "completed": 5,
      "missed": 0
    },
    "generated_at": "2026-11-25T12:30:00Z"
  },
  "message": "Activity report generated successfully."
}
```

Use neutral descriptions such as "recent game activity" and "gameplay overview". Do not label scores as dementia severity or disease progression.

---

# 10. Internal Machine-Learning Module Contracts

These are internal Python interfaces, not additional HTTP endpoints.

Member 5's backend service layer calls these functions.

## 10.1 CNN — Object Recognition (Member 2)

```python
def predict_object(image_path: str) -> dict:
    pass
```

Example output:

```json
{
  "predicted_label": "cup",
  "confidence": 0.94,
  "model_name": "mobilenetv2_object_v1"
}
```

If confidence is low, return an uncertain result instead of presenting a guess as fact.

## 10.2 LSTM — Gameplay History Analysis (Member 3)

```python
def analyse_game_history(game_history: list) -> dict:
    pass
```

Example output:

```json
{
  "trend_summary": "Recent game scores are relatively consistent.",
  "recommended_next_step": "maintain_difficulty",
  "model_name": "lstm_history_v1"
}
```

Do not describe this as a diagnosis or a prediction of disease progression.

## 10.3 ANN — Adaptive Game Difficulty (Member 3)

```python
def recommend_difficulty(game_history: list) -> dict:
    pass
```

Example output:

```json
{
  "recommended_game": "memory_match",
  "recommended_difficulty": 2,
  "reason": "A gradual difficulty level is suggested based on recent sessions.",
  "model_name": "ann_adaptive_v1"
}
```

Keep a rule-based fallback available if the ANN has not been trained or cannot load.

## 10.4 Face Recognition (Member 4)

```python
def match_registered_face(patient_id: str, image_path: str) -> dict:
    pass
```

Example output:

```json
{
  "matched_memory_id": "mem_demo_001",
  "person_name": "Riya",
  "confidence": 0.88,
  "requires_confirmation": true
}
```

Compare only against the patient's registered, consented reference images.

## 10.5 Whisper — Speech Recognition (Member 4)

```python
def transcribe_audio(audio_path: str) -> dict:
    pass
```

Example output:

```json
{
  "text": "Who is this person?",
  "language": "en"
}
```

Whisper converts speech into text. It does not generate spoken responses. A separate text-to-speech component is required for spoken output.

## 10.6 Sentence Transformers — Memory Retrieval (Member 4)

```python
def retrieve_memory(patient_id: str, query: str) -> dict:
    pass
```

Example output:

```json
{
  "answer": "Riya is listed in the memory book as the patient's granddaughter.",
  "matched_memory_ids": ["mem_demo_001"],
  "confidence": 0.91,
  "source": "verified_memory_book"
}
```

Only retrieve from verified records belonging to the requested patient. If there is no suitable match, return a clear no-result response.

## 10.7 Optional Autoencoder — Unusual Activity Pattern (Member 5)

This module is optional and must not delay the minimum prototype.

```python
def detect_unusual_pattern(game_history: list) -> dict:
    pass
```

Example output:

```json
{
  "unusual_pattern_detected": false,
  "anomaly_score": 0.12,
  "message": "No unusual pattern was flagged in the available sample.",
  "model_name": "autoencoder_v1"
}
```

A flagged pattern is only a technical signal for review, not a medical warning or diagnosis.

---

# 11. Shared Frontend-to-Backend Workflow

The recommended minimum integration flow is:

```text
1. Patient app opens
       |
       v
2. GET /patients/{patient_id}
       |
       v
3. GET /games
       |
       v
4. Patient selects and plays a game
       |
       v
5. POST /game-results
       |
       v
6. Backend saves gameplay record
       |
       v
7. POST /recommendations
       |
       v
8. Backend calls adaptive module and saves result
       |
       v
9. GET /recommendations/{patient_id}
       |
       v
10. Patient sees suggested next activity
```

Other independent workflows:

```text
Caregiver dashboard
        |
        ├── GET dashboard
        └── GET activity report

Memory assistant
        |
        ├── POST memory
        ├── GET memories
        └── POST memory search

Reminder interface
        |
        ├── POST reminder
        ├── GET reminders
        └── PATCH reminder status
```

---

# 12. Suggested FastAPI Project Organisation

```text
backend/
│
├── main.py
├── database.py
├── requirements.txt
│
├── routes/
│   ├── patients.py
│   ├── games.py
│   ├── gameplay.py
│   ├── performance.py
│   ├── recommendations.py
│   ├── memories.py
│   ├── reminders.py
│   └── caregiver.py
│
├── schemas/
│   ├── patient_schema.py
│   ├── game_schema.py
│   ├── gameplay_schema.py
│   ├── memory_schema.py
│   ├── reminder_schema.py
│   └── recommendation_schema.py
│
└── services/
    ├── patient_service.py
    ├── gameplay_service.py
    ├── adaptive_service.py
    ├── memory_service.py
    ├── reminder_service.py
    └── dashboard_service.py

modules/
├── cognitive_gaming/
├── adaptive_learning/
├── memory_assistant/
└── anomaly_detection/
```

### Separation of responsibilities

- **Routes:** Handle HTTP requests and responses.
- **Schemas:** Validate incoming and outgoing data.
- **Services:** Handle application logic and database operations.
- **ML modules:** Perform their specific inference tasks.

This separation makes debugging and integration easier.

---

# 13. How to Test Endpoints

FastAPI automatically generates interactive API documentation.

Start the backend and open:

```text
http://localhost:8000/docs
```

### Suggested testing sequence

1. Start the backend.
2. Open `/docs`.
3. Create or load a demo patient.
4. Fetch the patient profile.
5. Fetch the game catalogue.
6. Submit a synthetic game result.
7. Fetch the patient's game history.
8. Generate and fetch a recommendation.
9. Add and retrieve a memory entry.
10. Search the memory book with a known and an unknown query.
11. Create a reminder and update its status.
12. Fetch the caregiver dashboard.

Postman can also be used. Ideally, Member 5 should maintain one shared collection of requests.

### Example GET request using curl

```bash
curl -X GET "http://localhost:8000/api/v1/games"
```

### Example POST request using curl

```bash
curl -X POST "http://localhost:8000/api/v1/game-results" \
  -H "Content-Type: application/json" \
  -d '{
    "patient_id": "pat_demo_001",
    "game_id": "memory_match",
    "difficulty_level": 1,
    "score": 70,
    "attempts": 5,
    "completion_time_seconds": 110,
    "status": "completed",
    "game_data": {
      "total_pairs": 5,
      "matched_pairs": 3
    }
  }'
```

---

# 14. Development and Integration Rules

## For all five members

1. Follow the endpoint paths and JSON field names in this document.
2. Do not rename shared fields independently.
3. Do not create a separate backend server for an ML module.
4. Use `pat_demo_001` for local integration tests.
5. Provide one working example input and output for your module.
6. If the real model is not ready, return a clearly labelled mock result with the same output structure.
7. Raise a clear error if a model or required input is unavailable.
8. Keep large datasets and model files out of Git unless the team agrees otherwise.
9. Never commit `.env`, database credentials, private keys, or real patient data.

## Mock-First Development

Members can build their interfaces and model functions before the database and APIs are ready.

For example:

- Member 1 can use local JSON objects to build the patient interface.
- Member 2 can save sample gameplay results to JSON.
- Member 3 can test adaptive learning using synthetic gameplay records.
- Member 4 can test memory retrieval using sample memory-book entries.
- Member 5 can create mock API responses and database operations.

When the backend becomes available, replace mock operations with API calls. The interface should not need to be redesigned because the response structures remain consistent.

## Integration Ownership

- Member 5 coordinates backend routes and database integration.
- Each module owner supplies the function and output contract for their component.
- Member 1 coordinates the patient-facing flow and confirms that screens consume the agreed API responses.
- All members test their features through the shared backend before the final demonstration.

---

# 15. Minimum API Scope for the CIA Prototype

If time is limited, implement these endpoints first:

| Priority | Endpoint | Purpose |
|---|---|---|
| 1 | `GET /patients/{patient_id}` | Load patient profile |
| 2 | `GET /games` | Show available games |
| 3 | `POST /game-results` | Save game activity |
| 4 | `GET /game-results/{patient_id}` | Show game history |
| 5 | `POST /recommendations` | Demonstrate adaptive learning |
| 6 | `GET /recommendations/{patient_id}` | Display suggested next game |
| 7 | `GET /caregiver/{caregiver_id}/dashboard` | Demonstrate caregiver view |

Then add memory and reminder endpoints.

If a model is unfinished, use a mock or simple rule-based implementation. Label it honestly and retain the same interface so the real model can replace it later.

---

# 16. Final Team Agreement Checklist

Before implementation, all five members should confirm:

- [ ] One FastAPI backend serves both frontend applications.
- [ ] All endpoints use the `/api/v1` prefix.
- [ ] All JSON fields use `snake_case`.
- [ ] All timestamps use ISO 8601 UTC.
- [ ] The backend is the only component that accesses MongoDB.
- [ ] All members use the same `patient_id` format.
- [ ] All ML modules expose documented Python functions and structured outputs.
- [ ] Mock responses follow the same contracts as real responses.
- [ ] The backend validates data and checks caregiver-to-patient permissions.
- [ ] The team tests the minimum end-to-end workflow before adding optional features.
- [ ] No API response makes a clinical diagnosis or claims to measure dementia severity.

---

**Next document:** `04_Development_Guidelines.md` — branch workflow, coding conventions, environment setup, module hand-off requirements, testing, and integration procedure.