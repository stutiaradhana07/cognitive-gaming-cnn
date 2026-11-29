# 01 --- Project Architecture

**Project:** AI-Based Cognitive Gaming and Memory Assistance Platform
for Elderly Dementia Patients in the North Eastern Region\
**Problem ID:** SIH26003\
**Document version:** 1.0\
**Status:** Initial common architecture for the student prototype\
**Last updated:** 25 November 2026

------------------------------------------------------------------------

## 1. Purpose of This Document

This document defines the shared technical architecture for the project.
All five team members should use it as the common reference while
developing their individual modules.

The objective is to let members work in parallel without making
incompatible decisions about the application structure, technology
stack, data flow, or module boundaries.

This is a **prototype architecture**, not a production-ready clinical
system. Features and models may be simplified for the initial CIA
submission and expanded later.

### 1.1 Architecture goals

-   Build one coherent application from five independently developed
    modules.
-   Keep frontend, backend, database, and machine-learning
    responsibilities separate.
-   Define how modules exchange information.
-   Allow development to begin using mock data before every module is
    ready.
-   Keep the initial implementation small enough for a student team to
    build and demonstrate.
-   Avoid diagnostic or clinical claims.

### 1.2 Core product capabilities

The platform has four user-facing capabilities:

1.  **Cognitive engagement:** simple games intended to engage memory,
    recognition, sequencing, and related cognitive skills.
2.  **Adaptive activities:** recommendations for game type or difficulty
    based on recorded gameplay history.
3.  **Everyday memory assistance:** a personal memory book,
    familiar-person information, voice-based interaction, and reminders.
4.  **Caregiver support:** a dashboard for viewing registered
    information, activity history, reminders, and summaries.

The system is intended to support cognitive engagement and everyday
assistance. It does not diagnose dementia, determine disease severity,
or replace professional care.

------------------------------------------------------------------------

## 2. Users and System Roles

### 2.1 Patient

A patient can:

-   Sign in through the patient application.
-   View their profile and preferred language.
-   Play available cognitive games.
-   View personal memories and familiar-person information.
-   View or hear scheduled reminders.
-   Use supported voice interactions.

The interface should prioritise readability, simple navigation, large
controls, clear feedback, and minimal cognitive load.

### 2.2 Caregiver

A caregiver can:

-   Sign in to the caregiver dashboard.
-   View patients linked to their account.
-   Add or manage approved personal memories.
-   Create or manage reminders.
-   Review gameplay history and non-clinical activity summaries.
-   View system-generated activity recommendations.

### 2.3 Development/demo role

During development, the team will use synthetic demo accounts and
synthetic patient records. Do not use real patient information or
identifiable photographs in the public repository.

------------------------------------------------------------------------

## 3. Technology Stack --- Initial Decision

The following stack is the shared default for Version 1.0.

  -----------------------------------------------------------------------
  Layer                   Technology              Responsibility
  ----------------------- ----------------------- -----------------------
  Patient and caregiver   React.js                User interfaces and
  frontend                                        interaction

  Styling                 CSS / Bootstrap         Responsive and
                                                  accessible layout

  Backend API             Python + FastAPI        REST API, validation,
                                                  orchestration

  Database                MongoDB                 Patient, caregiver,
                                                  game, memory, and
                                                  reminder records

  ML/DL development       Python                  Model training and
                                                  inference

  Deep learning framework TensorFlow / Keras      CNN, LSTM, ANN, and
                                                  optional Autoencoder

  Face recognition        FaceNet-based           Compare a submitted
                          implementation          face with consented,
                                                  registered reference
                                                  images

  Speech-to-text          Whisper                 Convert supported
                                                  speech input to text

  Semantic retrieval      Sentence Transformers   Retrieve relevant
                                                  memory records

  Data processing         Pandas, NumPy           Dataset preparation and
                                                  analysis

  Visualisation           Matplotlib / Plotly     Caregiver dashboard
                                                  charts

  API testing             Postman                 Endpoint testing

  Version control         Git + GitHub            Collaboration and code
                                                  review

  UI planning             Figma                   Shared interface
                                                  planning
  -----------------------------------------------------------------------

### 3.1 Stack rules

-   FastAPI is the single application backend for the prototype.
-   The frontend must communicate with the backend through HTTP APIs; it
    must not connect directly to MongoDB.
-   Model code should be written in Python and exposed to the backend
    through clearly defined functions or service wrappers.
-   Do not create a separate Flask application for each model.
-   Keep each module's Python dependencies documented. Avoid installing
    every possible ML library in the main environment.
-   If a model requires a different library, document the reason and its
    integration requirements before adopting it.

### 3.2 Prototype simplification

The team does not need to train every model from scratch. A suitable
pretrained model, a small demonstrator, or a clearly labelled mock
inference result may be used during early development. The final report
must state accurately which components are trained, pretrained,
simulated, or not yet implemented.

------------------------------------------------------------------------

## 4. High-Level System Architecture

The application is organised into three logical layers:

1.  **Application layer:** patient application and caregiver dashboard.
2.  **Backend and intelligence layer:** FastAPI routes, application
    services, and ML inference modules.
3.  **Data layer:** MongoDB and file storage for uploaded images/audio
    where required.

``` mermaid
flowchart TB
    P[Patient] --> PA[Patient React Application]
    C[Caregiver] --> CD[Caregiver React Dashboard]

    PA --> API[FastAPI Backend]
    CD --> API

    API --> AUTH[Authentication and Access Control]
    API --> PAT[Patient and Caregiver Services]
    API --> GAME[Cognitive Gaming Services]
    API --> ADAPT[Adaptive Learning Service]
    API --> MEM[Memory Assistance Service]
    API --> REM[Reminder Service]
    API --> REPORT[Caregiver Reporting Service]

    GAME --> CNN[Object Recognition CNN]
    ADAPT --> LSTM[LSTM Performance Analysis]
    ADAPT --> ANN[ANN Difficulty Recommendation]
    MEM --> FACE[Face Recognition]
    MEM --> WHISPER[Whisper Speech-to-Text]
    MEM --> RET[Sentence Transformer Retrieval]
    REPORT --> AE[Optional Autoencoder]

    AUTH --> DB[(MongoDB)]
    PAT --> DB
    GAME --> DB
    ADAPT --> DB
    MEM --> DB
    REM --> DB
    REPORT --> DB

    MEM --> FILES[(Image / Audio File Storage)]
```

**Important:** This is a logical architecture. It does not mean that
every model must run as a separate server or microservice. For the
initial prototype, models can be imported and called by backend service
functions within the same application.

### 4.1 Communication principle

All modules communicate through agreed backend services and data
contracts.

-   The frontend sends requests to FastAPI.
-   FastAPI validates the request and checks the user's access.
-   The relevant service reads or writes data in MongoDB.
-   If a prediction is needed, the service calls the relevant model
    inference function.
-   FastAPI returns a predictable JSON response to the frontend.

A module must not directly modify another module's files or database
records outside the agreed interfaces.

------------------------------------------------------------------------

## 5. Module Boundaries and Ownership

The project is divided into five workstreams. Each member owns the
implementation of their assigned module, while following the shared
architecture and data contracts.

  -----------------------------------------------------------------------
  Member                  Module                  Main ownership
  ----------------------- ----------------------- -----------------------
  1                       Patient Application &   Patient-facing React
                          Frontend                interface, navigation,
                                                  accessibility, language
                                                  selection, frontend
                                                  integration

  2                       Cognitive Gaming & CNN  Game logic, scoring,
                                                  gameplay events,
                                                  object-recognition
                                                  model

  3                       Adaptive Learning &     Gameplay history
                          Cognitive Performance   processing, performance
                          Analysis                analysis, difficulty
                                                  and game
                                                  recommendations

  4                       Intelligent Memory      Personal memory book,
                          Assistance              face matching,
                                                  speech-to-text,
                                                  semantic retrieval,
                                                  reminders and
                                                  voice-response
                                                  integration

  5                       Backend, Database &     FastAPI foundation,
                          Caregiver Dashboard     MongoDB,
                                                  authentication, shared
                                                  APIs, caregiver
                                                  dashboard, reporting,
                                                  optional anomaly
                                                  detection
  -----------------------------------------------------------------------

### 5.1 Member 1 --- Patient Application & Frontend

**Builds:**

-   Patient login screen.
-   Patient home screen and profile.
-   Navigation between games, memories, and reminders.
-   Game launch and result screens.
-   Personal memory book interface.
-   Language selection and accessibility controls.

**Consumes:**

-   Patient and profile APIs.
-   Game catalogue and recommendation APIs.
-   Memory and reminder APIs.

**Does not own:**

-   Database access.
-   ML model training.
-   Backend authentication implementation.

### 5.2 Member 2 --- Cognitive Gaming & CNN

**Builds:**

-   Memory matching game.
-   Sequence memory game.
-   Object recognition game.
-   Routine sequencing game.
-   Common gameplay result output.
-   MobileNetV2-based object-recognition experiment or implementation.

**Produces:**

-   Game catalogue information.
-   Gameplay results using the common gameplay record structure.
-   Object-recognition predictions in the agreed format.

**Depends on:**

-   Member 1 for the game interface.
-   Member 3 for agreement on gameplay fields.
-   Member 5 for result storage APIs.

### 5.3 Member 3 --- Adaptive Learning & Cognitive Performance Analysis

**Builds:**

-   Gameplay data preprocessing.
-   Historical performance analysis.
-   LSTM experiment for sequential gameplay patterns, if sufficient
    sequential data is available.
-   ANN-based difficulty recommendation experiment.
-   Recommendation output in the agreed format.

**Consumes:**

-   Gameplay records produced by Member 2 and stored through Member 5's
    backend.

**Produces:**

-   Performance summaries.
-   Recommended game and difficulty.
-   A short, non-clinical explanation of the recommendation.

The model must not describe a patient as having improved, deteriorated,
or developed dementia based only on game scores.

### 5.4 Member 4 --- Intelligent Memory Assistance

**Builds:**

-   Personal memory book.
-   Memory record creation and retrieval.
-   Face-recognition experiment using approved reference photographs.
-   Whisper-based speech-to-text.
-   Sentence Transformer-based retrieval of verified memory records.
-   Reminder creation and retrieval.
-   Text-to-speech integration if spoken responses are demonstrated.

**Consumes:**

-   Patient identity and memory APIs.
-   Reminder APIs.
-   Approved image/audio inputs.

**Important distinction:** Whisper performs speech recognition
(audio-to-text). A separate text-to-speech component is required to
speak a response aloud. Face recognition should only compare against
photographs deliberately registered for that patient, with appropriate
consent.

### 5.5 Member 5 --- Backend, Database & Caregiver Dashboard

**Builds:**

-   FastAPI application foundation.
-   MongoDB connection and data access.
-   Shared request/response schemas.
-   Authentication and role-based access checks.
-   Patient, caregiver, game-result, memory, and reminder APIs.
-   Caregiver dashboard data and visualisations.
-   Report generation.
-   Optional Autoencoder experiment, only if time and suitable data are
    available.

**Coordinates:**

-   API contract changes.
-   Database field naming.
-   Integration and backend testing.
-   Application configuration and deployment.

------------------------------------------------------------------------

## 6. Main Application Workflows

These workflows describe how the components fit together. Members should
use them as integration references.

### 6.1 Patient opens the application

1.  Patient opens the React application.
2.  Patient signs in.
3.  Frontend sends the login request to FastAPI.
4.  Backend validates credentials and returns an authentication result.
5.  Frontend requests the patient's profile.
6.  Backend retrieves the patient record from MongoDB.
7.  Frontend displays the home screen using the patient's preferred
    language and accessibility settings.

### 6.2 Patient plays a cognitive game

1.  Patient selects a game in the frontend.
2.  Frontend loads the game instructions and starts the game.
3.  Member 2's game logic records attempts, score, completion time, and
    difficulty.
4.  Frontend submits the result to the backend.
5.  Backend validates and stores the gameplay record.
6.  The stored record becomes available to Member 3's adaptive learning
    service.
7.  The frontend displays a simple completion message.

### 6.3 Adaptive recommendation is generated

1.  Backend retrieves the patient's historical gameplay records.
2.  Adaptive learning service prepares the model input.
3.  LSTM and/or ANN inference is performed when the model is available.
4.  The service returns a recommended activity or difficulty in the
    agreed response format.
5.  Backend stores the recommendation and returns it to the frontend.
6.  Frontend displays the recommendation in simple, non-clinical
    language.

If the model is not ready, return a clearly labelled baseline or mock
recommendation. Do not present a mock result as a trained model
prediction.

### 6.4 Patient uses the memory assistant

1.  Patient or caregiver opens the memory book.
2.  Frontend requests the patient's approved memory records.
3.  Backend retrieves records and their image references.
4.  If voice input is used, audio is sent to the speech-to-text service.
5.  The resulting text is used to search approved memory records.
6.  Sentence Transformer retrieval ranks relevant records.
7.  The assistant responds using only information found in verified
    records.
8.  If text-to-speech is implemented, the response is converted to
    audio.

If no reliable memory match is found, the assistant should say that it
cannot find the information rather than inventing a name, relationship,
or event.

### 6.5 Reminder workflow

1.  Caregiver creates a medication or routine reminder.
2.  Frontend sends the reminder details to FastAPI.
3.  Backend validates and stores the reminder.
4.  Patient application retrieves upcoming reminders.
5.  The application displays or announces the reminder at the scheduled
    time, subject to the prototype's notification implementation.

The platform reminds users of caregiver-entered schedules; it does not
prescribe medication or change medical instructions.

### 6.6 Caregiver dashboard workflow

1.  Caregiver signs in.
2.  Backend verifies that the caregiver is authorised to access the
    selected patient.
3.  Backend retrieves patient details, gameplay history,
    recommendations, and reminders.
4.  Dashboard displays activity summaries and charts.
5.  Caregiver can manage approved memories and reminders.

------------------------------------------------------------------------

## 7. Shared Data and Integration Principles

The detailed field definitions and JSON examples belong in
`02_Database_Schema.md`. The endpoint definitions belong in
`03_API_Contracts.md`. This document establishes the rules that those
documents must follow.

### 7.1 Common identifiers

Use consistent identifiers across the entire application:

-   `patient_id` --- identifies a patient.
-   `caregiver_id` --- identifies a caregiver.
-   `record_id` --- identifies a gameplay record.
-   `memory_id` --- identifies a personal memory.
-   `reminder_id` --- identifies a reminder.
-   `recommendation_id` --- identifies a recommendation.

For the prototype, readable synthetic IDs such as `P001` and `C001` are
acceptable. The database may use MongoDB's internal `_id` as well, but
the agreed application identifier must remain consistent in API
payloads.

### 7.2 Naming conventions

-   Use `snake_case` for JSON field names and Python variables.
-   Use plural names for collection names, such as `patients` and
    `gameplay_records`.
-   Use ISO 8601 timestamps, preferably in UTC, with timezone
    information.
-   Use numeric values for scores.
-   Use integer difficulty levels from 1 to 5.
-   Use `null` for unavailable optional values.
-   Do not silently rename agreed fields.

### 7.3 API communication

-   REST APIs use JSON for ordinary request and response bodies.
-   Image and audio uploads may use multipart form data or a controlled
    file-upload endpoint.
-   The backend validates incoming data before saving or passing it to a
    model.
-   API responses should use consistent success and error formats.
-   Frontend code should call backend endpoints through a shared API
    utility rather than hardcoding URLs throughout components.

### 7.4 Model interface

Every model intended for integration must provide:

1.  A documented input format.
2.  A documented output format.
3.  A preprocessing or inference function.
4.  A saved model or a documented pretrained-model dependency, where
    applicable.
5.  A short test example.
6.  Evaluation results and limitations.
7.  A `requirements.txt` or documented dependency list.

The backend should call a model through a Python service function. The
frontend should not load or execute Python models directly.

------------------------------------------------------------------------

## 8. Parallel Development Strategy

The team will develop modules independently and integrate them
incrementally.

### Stage 1 --- Foundation

-   Create the common GitHub repository.
-   Add the agreed folder structure.
-   Add the four shared project documents.
-   Create the FastAPI skeleton and React skeleton.
-   Agree on data structures and endpoint contracts.
-   Add synthetic sample data.

### Stage 2 --- Independent module development

  -----------------------------------------------------------------------
  Member                              Initial independent task
  ----------------------------------- -----------------------------------
  1                                   Build patient screens using mock
                                      JSON data

  2                                   Build at least one working game and
                                      define its result output

  3                                   Prepare a sample gameplay dataset
                                      and baseline recommendation
                                      pipeline

  4                                   Build a sample memory book and test
                                      speech/retrieval components
                                      independently

  5                                   Build FastAPI skeleton, MongoDB
                                      connection, schemas, and basic
                                      routes
  -----------------------------------------------------------------------

### Stage 3 --- Incremental integration

-   Connect the patient frontend to the patient/profile APIs.
-   Connect game results to the backend.
-   Connect stored gameplay history to adaptive learning.
-   Connect memory and reminder interfaces to their APIs.
-   Connect dashboard visualisations to stored records.
-   Test the complete patient-to-caregiver workflow.

### 8.1 Mock data policy

No member should block their work while waiting for another member's
module.

Use synthetic data with the same field names and data types as the
agreed contracts. When the real module becomes available, replace the
mock implementation without changing the shared interface unnecessarily.

Examples:

-   Member 1 uses a mock patient profile.
-   Member 2 uses sample images and local game data.
-   Member 3 uses simulated gameplay records.
-   Member 4 uses synthetic memory records and consented test images.
-   Member 5 uses sample API requests and synthetic database records.

### 8.2 Definition of done for a module

A module is ready for integration when:

-   Its main feature runs independently.
-   It follows the agreed folder and naming conventions.
-   Its input and output formats are documented.
-   It has at least one successful test case.
-   It does not depend on another member manually editing its internal
    files.
-   Its dependencies are documented.
-   Its owner has pushed the working code to their feature branch.

------------------------------------------------------------------------

## 9. GitHub Repository Structure

Use one central repository:

`AI-Dementia-Care-Platform`

Recommended structure:

``` text
AI-Dementia-Care-Platform/
│
├── frontend/
│   ├── patient-app/
│   └── caregiver-dashboard/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── requirements.txt
│   ├── routes/
│   ├── schemas/
│   └── services/
│
├── modules/
│   ├── cognitive_gaming/
│   │   ├── games/
│   │   ├── cnn/
│   │   ├── dataset/
│   │   ├── notebooks/
│   │   └── predict.py
│   │
│   ├── adaptive_learning/
│   │   ├── lstm/
│   │   ├── ann/
│   │   ├── dataset/
│   │   ├── notebooks/
│   │   └── predict.py
│   │
│   ├── memory_assistant/
│   │   ├── face_recognition/
│   │   ├── speech/
│   │   ├── retrieval/
│   │   ├── dataset/
│   │   └── predict.py
│   │
│   └── anomaly_detection/
│       ├── autoencoder/
│       ├── dataset/
│       ├── notebooks/
│       └── predict.py
│
├── database/
│   └── sample_data/
│
├── docs/
│   ├── 01_Project_Architecture.md
│   ├── 02_Database_Schema.md
│   ├── 03_API_Contracts.md
│   └── 04_Development_Guidelines.md
│
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

### 9.1 Branch strategy

Create these feature branches:

  Branch                        Owner
  ----------------------------- -----------------------
  `main`                        Shared stable version
  `feature/frontend`            Member 1
  `feature/cognitive-gaming`    Member 2
  `feature/adaptive-learning`   Member 3
  `feature/memory-assistant`    Member 4
  `feature/backend`             Member 5

Rules:

-   Do not push unfinished work directly to `main`.
-   Each member commits to their own branch.
-   Use descriptive commit messages.
-   Submit pull requests for integration.
-   Review changes before merging.
-   Do not commit passwords, API keys, database credentials, private
    patient data, or large generated model files.
-   Keep `.env` out of Git; commit `.env.example` with placeholder
    variable names only.

------------------------------------------------------------------------

## 10. Accessibility, Language, and Regional Considerations

The platform is intended for elderly users in the North Eastern region.
The design should not assume that all users speak the same language or
have the same level of digital familiarity.

Initial design principles:

-   Large, readable text.
-   High-contrast controls and clear labels.
-   Large touch targets.
-   Simple navigation with minimal nested menus.
-   Consistent icons accompanied by text.
-   Clear instructions before each game.
-   Gentle feedback; avoid punitive messages for incorrect answers.
-   Audio instructions and spoken reminders where feasible.
-   A language selector that can be expanded to supported regional
    languages.
-   Caregiver-assisted setup where needed.

Language support should be implemented through translation files or a
central language dictionary rather than hardcoding text in every
component.

The team should clearly state which languages are actually supported in
the prototype. Do not claim complete regional-language speech support
unless it has been tested.

------------------------------------------------------------------------

## 11. Privacy, Safety, and Responsible Use

This project handles potentially sensitive information, including
personal memories, family photographs, voice recordings, and medication
reminders. Even for a prototype, the team must follow basic privacy and
safety practices.

-   Use synthetic patient records for development and demonstrations.
-   Use only consented test photographs and audio.
-   Do not upload identifiable patient information to a public GitHub
    repository.
-   Restrict caregiver access to patients linked to that caregiver.
-   Do not expose database credentials or API keys in source code.
-   Store only the minimum information needed for the demonstration.
-   Do not make medical diagnoses or claim that gameplay scores measure
    dementia severity.
-   Do not recommend, alter, or prescribe medication.
-   Make clear when an answer or recommendation is unavailable or
    uncertain.
-   Treat model outputs as assistance, not as clinical conclusions.

Before any real-world deployment, the system would require a much
stronger review of privacy, consent, security, clinical suitability,
accessibility, and applicable legal requirements.

------------------------------------------------------------------------

## 12. Prototype Scope and Priorities

The team should build a small end-to-end demonstration before attempting
every advanced feature.

### Priority 1 --- Essential working flow

-   Patient profile and basic navigation.
-   At least one playable cognitive game.
-   Gameplay result submission and storage.
-   A basic adaptive recommendation or clearly labelled baseline.
-   A personal memory book with sample records.
-   A basic reminder workflow.
-   A caregiver view of patient activity.

### Priority 2 --- Model demonstrations

-   MobileNetV2 object recognition.
-   LSTM-based historical gameplay analysis, if sufficient sequential
    data is available.
-   ANN-based difficulty recommendation.
-   Face matching using registered reference images.
-   Whisper speech-to-text.
-   Sentence Transformer retrieval.

### Priority 3 --- Optional extensions

-   Autoencoder-based unusual-pattern experiment.
-   Additional games.
-   Additional regional languages.
-   More advanced voice interaction.
-   Automated report generation.
-   Deployment and performance optimisation.

**Priority rule:** Do not delay the essential end-to-end workflow
because an optional model is incomplete.

------------------------------------------------------------------------

## 13. Risks and Mitigation

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Members use different field names   Freeze shared schemas before
                                      integration

  Frontend waits for backend          Develop with mock JSON responses

  Adaptive model lacks real gameplay  Start with synthetic data and label
  history                             it clearly

  Model is too large or slow for the  Use a smaller model, pretrained
  available laptop                    weights, or a simplified inference
                                      demo

  Face recognition performs poorly    Restrict the demo to registered
                                      reference images and report
                                      limitations

  Voice recognition does not support  Test language support early and
  a target language well              provide a text-input fallback

  Reminder notifications are          Demonstrate in-app reminders first
  unreliable                          

  Git merge conflicts                 Use separate branches and small
                                      pull requests

  Scope becomes too large             Prioritise one complete end-to-end
                                      workflow

  Scores are interpreted as medical   Use non-clinical wording and
  measurements                        document limitations
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 14. Shared Architecture Decisions

The following decisions are the Version 1.0 baseline:

  -----------------------------------------------------------------------
  Decision                            Agreed baseline
  ----------------------------------- -----------------------------------
  Architecture                        Modular application with a shared
                                      backend

  Frontend                            React.js

  Backend                             FastAPI

  Database                            MongoDB

  Main programming language           Python

  Model integration                   Python inference functions called
                                      by backend services

  Frontend/backend communication      REST APIs with JSON

  Image/audio upload                  Controlled backend upload flow

  Version control                     One GitHub repository with feature
                                      branches

  Development method                  Parallel, module-based development

  Initial test data                   Synthetic/mock data

  Patient-related identifiers         Shared `patient_id`

  Timestamp format                    ISO 8601 with timezone

  Score range                         0--100

  Difficulty range                    Integer 1--5

  Clinical scope                      Cognitive engagement and everyday
                                      memory assistance; not diagnosis
  -----------------------------------------------------------------------

Changes to these shared decisions should be discussed by the team and
recorded in the project documentation. Individual members should not
independently change shared API fields, database identifiers, or
technology choices.

------------------------------------------------------------------------

## 15. Immediate Team Checklist

Before independent development begins, confirm the following:

-   [ ] All five members have read this architecture document.
-   [ ] Each member understands their module boundary.
-   [ ] The technology stack has been accepted by the team.
-   [ ] The common GitHub repository has been created.
-   [ ] All five members have repository access.
-   [ ] The folder structure has been added.
-   [ ] Feature branches have been created.
-   [ ] The database schema document is available.
-   [ ] The API contract document is available.
-   [ ] Synthetic sample data is available.
-   [ ] Each member has identified their first independently testable
    deliverable.

------------------------------------------------------------------------

## 16. Final Architecture Principle

The platform must be developed as **one application with five
coordinated workstreams**, not as five disconnected projects.

Each member may build and test their module independently, but all
modules must follow the same:

-   Technology baseline.
-   Identifier and data conventions.
-   API contracts.
-   Repository structure.
-   Integration workflow.
-   Privacy and safety principles.

The team should first make a small end-to-end prototype work reliably.
Advanced models and additional features can then be integrated one at a
time without changing the foundation unnecessarily.
