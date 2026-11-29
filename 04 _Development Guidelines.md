# 04 — Development Guidelines
## AI-Based Cognitive Gaming and Memory Assistance Platform for Elderly People

**Problem Statement:** SIH26003  
**Project Type:** Deep Learning-Based Student Prototype  
**Team Size:** 5 Members  
**Backend:** Python + FastAPI  
**Frontend:** React.js  
**Database:** MongoDB  
**Version:** 1.0

---

# 1. Purpose of This Document

This document defines the development standards, GitHub workflow, coding conventions, module responsibilities, testing procedures, and integration guidelines for the project.

The primary objective is to allow all five members to develop their assigned modules independently while maintaining compatibility with the overall application.

All members must follow these guidelines.

### Our Development Principles

1. Develop independently, integrate collectively.
2. Follow the common architecture and API contracts.
3. Use mock data whenever another module is not ready.
4. Keep code modular and reusable.
5. Prioritise a working prototype over unnecessary complexity.
6. Test individual components before integration.
7. Maintain proper documentation throughout development.

---

# 2. Technology and Development Environment

All members should use compatible tools and versions wherever possible.

| Component | Technology |
|---|---|
| Programming language | Python 3.11 or compatible version |
| Frontend | React.js |
| Frontend language | JavaScript |
| Styling | CSS / Bootstrap |
| Backend framework | FastAPI |
| Database | MongoDB Atlas |
| Database library | PyMongo |
| Deep Learning | TensorFlow / Keras |
| Data processing | NumPy, Pandas |
| Data visualisation | Matplotlib / Plotly |
| Computer vision | OpenCV |
| Face recognition | FaceNet-compatible implementation |
| Speech recognition | OpenAI Whisper |
| Semantic retrieval | Sentence Transformers |
| API testing | Postman / FastAPI Swagger |
| Code editor | Visual Studio Code |
| Version control | Git and GitHub |
| UI design | Figma |

### Important

The team should not install every library on every member's computer.

Install the dependencies required for your assigned module.

For example:

- Member 1 primarily needs Node.js and React.
- Member 2 needs Python, TensorFlow, OpenCV and image-processing libraries.
- Member 3 needs Python, TensorFlow, NumPy and Pandas.
- Member 4 needs Python, OpenCV, Whisper and Sentence Transformers.
- Member 5 needs Python, FastAPI, PyMongo and the shared backend dependencies.

All Python dependencies used by the integrated application must eventually be documented in the project's dependency files.

---

# 3. GitHub Repository and Folder Structure

The project must use one central GitHub repository.

Recommended structure:

```text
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
│   │
│   ├── routes/
│   ├── schemas/
│   └── services/
│
├── modules/
│   │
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
├── README.md
└── requirements.txt
```

### Folder Ownership

| Folder | Responsible Member |
|---|---|
| `frontend/patient-app/` | Member 1 |
| `modules/cognitive_gaming/` | Member 2 |
| `modules/adaptive_learning/` | Member 3 |
| `modules/memory_assistant/` | Member 4 |
| `backend/` | Member 5 |
| `frontend/caregiver-dashboard/` | Member 5, with Member 1's frontend support |
| `modules/anomaly_detection/` | Member 5 (optional) |
| `docs/` | All members |

Each member can create additional subfolders inside their assigned directory, provided they do not modify the shared structure without informing the team.

---

# 4. Git and GitHub Workflow

This is one of the most important sections.

Since all five members are developing simultaneously, everyone must follow the same Git workflow.

## 4.1 Branch Structure

Use the following branches:

```text
main
│
├── feature/frontend
├── feature/cognitive-gaming
├── feature/adaptive-learning
├── feature/memory-assistant
└── feature/backend
```

### Branch Responsibilities

| Branch | Owner |
|---|---|
| `main` | Integration coordinator |
| `feature/frontend` | Member 1 |
| `feature/cognitive-gaming` | Member 2 |
| `feature/adaptive-learning` | Member 3 |
| `feature/memory-assistant` | Member 4 |
| `feature/backend` | Member 5 |

### Rules

- Never directly push unfinished code to `main`.
- Each member works on their own feature branch.
- Commit regularly.
- Push completed features to GitHub.
- Create a Pull Request before merging into `main`.
- Test the changes before merging.
- Inform the team when modifying shared interfaces.

For a small student team, the integration coordinator can review and merge Pull Requests. Another member can review changes when appropriate.

## 4.2 Initial Git Setup

The repository owner creates the repository and adds all members as collaborators.

Each member runs:

```bash
git clone <repository-url>
```

Move into the project directory:

```bash
cd AI-Dementia-Care-Platform
```

Create your assigned branch:

```bash
git checkout -b feature/cognitive-gaming
```

Replace the branch name with your assigned branch.

## 4.3 Daily Git Workflow

Before starting work:

```bash
git checkout feature/cognitive-gaming
git pull origin feature/cognitive-gaming
```

After making changes:

```bash
git add .
git commit -m "Add memory matching game"
git push origin feature/cognitive-gaming
```

Use meaningful commit messages.

### Recommended Commit Messages

| Work | Commit Message |
|---|---|
| New feature | `Add sequence memory game` |
| Bug fix | `Fix gameplay score calculation` |
| Model update | `Add MobileNetV2 prediction module` |
| API update | `Add patient profile endpoint` |
| UI update | `Improve patient dashboard layout` |
| Documentation | `Update API documentation` |
| Testing | `Add tests for memory retrieval` |

Avoid commit messages such as:

- `Final code`
- `Updated`
- `Changes`
- `New`
- `Everything done`

These messages make project history difficult to understand.

## 4.4 Pull Request Workflow

When a member finishes a feature:

1. Push the feature branch.
2. Open GitHub.
3. Create a Pull Request.
4. Select `main` as the destination branch.
5. Describe what was implemented.
6. Mention files changed.
7. Mention testing performed.
8. Request review from the integration coordinator.
9. Merge after approval and testing.

**Important:** A successful GitHub merge does not guarantee that the application works. The integrated application must also be tested.

---

# 5. Coding Standards

All members must follow consistent coding conventions.

## 5.1 Python Naming Conventions

Use:

- `snake_case` for variables and functions.
- `PascalCase` for classes.
- `UPPER_CASE` for constants.

Example:

```python
# Variable names
patient_id = "pat_demo_001"
game_score = 80

# Function names
def calculate_average_score(scores):
    return sum(scores) / len(scores)


# Class names
class PatientProfile:
    pass


# Constants
MAX_DIFFICULTY = 5
```

Avoid unclear names such as:

```python
x = 10
abc = []
temp = {}
```

Short names are acceptable for simple loops, but use descriptive names elsewhere.

## 5.2 JavaScript Naming Conventions

Use:

- `camelCase` for variables and functions.
- `PascalCase` for React components.

Example:

```javascript
const patientId = "pat_demo_001";

function fetchPatientData() {
    // API request
}

function PatientDashboard() {
    return <div>Patient Dashboard</div>;
}

export default PatientDashboard;
```

## 5.3 Comments and Documentation

Write comments wherever the logic is not immediately obvious.

Example:

```python
def calculate_average_score(scores):

    # Return None when no scores are available.
    if not scores:
        return None

    # Calculate the average score.
    average = sum(scores) / len(scores)

    return average
```

Do not comment every obvious line. Explain important logic, assumptions, and non-obvious decisions.

## 5.4 Error Handling

Never allow an error to silently terminate an important workflow.

Example:

```python
def predict_object(image_path):

    try:
        # Load image and perform prediction.
        result = model.predict(image_path)

        return {
            "success": True,
            "prediction": result
        }

    except Exception as error:

        return {
            "success": False,
            "message": "Object recognition failed."
        }
```

In production-quality code, log the exception internally rather than exposing sensitive error details to the user.

---

# 6. Machine Learning and Deep Learning Development Standards

Members 2, 3 and 4 are responsible for the primary ML/DL components.

Each member must maintain a consistent structure for their models.

## 6.1 Model Development Workflow

Every model should follow this process:

```text
Problem Definition
       |
       v
Dataset Collection
       |
       v
Data Preprocessing
       |
       v
Exploratory Data Analysis
       |
       v
Model Selection
       |
       v
Model Training
       |
       v
Model Evaluation
       |
       v
Model Saving
       |
       v
Inference Function
       |
       v
Backend Integration
```

## 6.2 Dataset Guidelines

Every member must document:

1. Dataset name.
2. Dataset source.
3. Dataset size.
4. Features or labels.
5. Preprocessing techniques.
6. Train-test split.
7. Dataset limitations.

Do not use private patient information or real identifiable patient data in the prototype.

Use publicly available datasets with appropriate permissions or synthetic/sample data.

Do not claim that a model has been trained on dementia patients unless the dataset actually supports that claim.

## 6.3 Model Evaluation

Use metrics appropriate to the task.

| Model | Suggested Evaluation |
|---|---|
| CNN — Object Recognition | Accuracy, Precision, Recall, F1-score, Confusion Matrix |
| LSTM — Gameplay Analysis | Task-appropriate prediction error or classification metrics |
| ANN — Difficulty Recommendation | Recommendation consistency and task-specific evaluation |
| Face Recognition | Precision/Recall, false acceptance and false rejection rates |
| Speech Recognition | Word Error Rate (WER), where reference transcripts are available |
| Sentence Transformers | Retrieval Precision@K or Recall@K |
| Autoencoder | Reconstruction error and anomaly detection evaluation |

Do not report training accuracy as proof of real-world performance.

For small or synthetic datasets, explicitly state that evaluation is preliminary.

## 6.4 Model Saving and Loading

Save trained models in the appropriate format.

Examples:

```text
modules/
    cognitive_gaming/
        cnn/
            object_model.keras
            labels.json

    adaptive_learning/
        ann/
            adaptive_model.keras

    memory_assistant/
        face_recognition/
            embeddings.npy
```

Large model files should not automatically be committed to GitHub.

If model files are too large, use Git LFS or an agreed external storage location. Document the download/setup process.

Do not commit unnecessary dataset copies or generated cache files.

## 6.5 Common ML Inference Interface

Every model should expose a simple Python function.

Example:

```python
def predict(input_data):
    """
    Input:
        Structured data or file path.

    Output:
        Dictionary containing prediction results.
    """

    result = {}

    return result
```

The backend should not need to know the internal details of model training.

It should only need to call the inference function and process the returned result.

---

# 7. Backend Development Guidelines

Member 5 is responsible for the central FastAPI backend.

## 7.1 Backend Responsibilities

- Create and maintain FastAPI application.
- Connect to MongoDB.
- Implement API endpoints.
- Validate incoming requests.
- Handle database operations.
- Call ML inference functions.
- Check caregiver-to-patient permissions.
- Return standardised JSON responses.
- Handle application errors.

## 7.2 Route Structure

Keep different API features in separate files.

```text
backend/
    routes/
        patients.py
        games.py
        gameplay.py
        performance.py
        recommendations.py
        memories.py
        reminders.py
        caregiver.py
```

Example:

```python
from fastapi import APIRouter

router = APIRouter(
    prefix="/patients",
    tags=["Patients"]
)


@router.get("/{patient_id}")
def get_patient(patient_id: str):

    # Retrieve patient information.
    return {
        "success": True,
        "data": {
            "patient_id": patient_id
        }
    }
```

Register routers in `main.py`.

## 7.3 Database Rules

- MongoDB must only be accessed through the backend.
- Use the collection names defined in `02_Database_Schema.md`.
- Generate unique IDs consistently.
- Validate patient references before saving related records.
- Store timestamps in UTC.
- Avoid duplicate records where possible.
- Never store passwords in plain text.

For the prototype, MongoDB Atlas can be used as the shared database.

Keep connection strings in environment variables.

Example `.env`:

```env
MONGODB_URI=your_mongodb_connection_string
DATABASE_NAME=dementia_care_db
```

Example `.env.example`:

```env
MONGODB_URI=
DATABASE_NAME=dementia_care_db
```

The real `.env` file must be included in `.gitignore`.

---

# 8. Frontend Development Guidelines

Member 1 is responsible for the patient-facing application.

Member 5 coordinates the caregiver dashboard, with frontend support from Member 1 as agreed by the team.

## 8.1 Patient Application Requirements

The interface should prioritise simplicity and accessibility.

Important considerations:

- Large buttons.
- Readable fonts.
- Clear instructions.
- Minimal navigation complexity.
- High-contrast interface options.
- Audio instructions where available.
- Language selection.
- Clear success and error messages.
- Avoid unnecessary animations and distracting elements.

## 8.2 Component-Based Development

Do not build the entire frontend inside one React component.

Suggested structure:

```text
patient-app/
    src/
        components/
            Navbar.jsx
            GameCard.jsx
            ReminderCard.jsx
            MemoryCard.jsx

        pages/
            Login.jsx
            Home.jsx
            Games.jsx
            MemoryBook.jsx
            Reminders.jsx
            Profile.jsx

        services/
            api.js

        App.jsx
        main.jsx
```

## 8.3 API Integration

Create one shared API configuration file.

Example `services/api.js`:

```javascript
const API_BASE_URL = "http://localhost:8000/api/v1";


export async function getPatient(patientId) {

    const response = await fetch(
        `${API_BASE_URL}/patients/${patientId}`
    );

    if (!response.ok) {
        throw new Error("Unable to fetch patient data");
    }

    return await response.json();
}
```

Other frontend components should import this function rather than repeatedly writing API URLs.

For the actual application, handle loading states, network errors and authentication appropriately.

## 8.4 Mock Data

Until the backend is ready, use mock JSON responses.

Example:

```javascript
const mockPatient = {
    patient_id: "pat_demo_001",
    name: "Demo Patient",
    age: 70,
    preferred_language: "en"
};
```

Once the backend is integrated, replace mock responses with API calls.

Do not change the agreed field names when switching from mock data to real API responses.

---

# 9. Common Integration Protocol

This section is mandatory for all members.

The project must remain compatible even when members develop independently.

## 9.1 Shared Identifiers

Use the same identifiers throughout the application.

Example:

```text
patient_id: pat_demo_001
caregiver_id: care_demo_001
game_id: memory_match
record_id: game_demo_001
memory_id: mem_demo_001
reminder_id: rem_demo_001
```

Do not create separate patient identifiers for different modules.

## 9.2 Shared Naming Convention

Use the following field names consistently:

| Information | Standard Field |
|---|---|
| Patient identifier | `patient_id` |
| Caregiver identifier | `caregiver_id` |
| Game identifier | `game_id` |
| Game score | `score` |
| Difficulty | `difficulty_level` |
| Game attempts | `attempts` |
| Completion time | `completion_time_seconds` |
| Memory identifier | `memory_id` |
| Reminder identifier | `reminder_id` |
| Timestamp | `created_at` |

Refer to `02_Database_Schema.md` and `03_API_Contracts.md` for the complete definitions.

## 9.3 Mock-First Integration

Suppose Member 3 has not completed the ANN model.

Member 5 should not wait for the ANN to be trained.

Instead, Member 3 provides a temporary function:

```python
def recommend_difficulty(game_history):

    return {
        "recommended_game": "memory_match",
        "recommended_difficulty": 2,
        "reason": "Mock recommendation for integration testing.",
        "model_name": "mock_v1"
    }
```

Later, the real ANN can replace the mock implementation without changing the API contract.

The same principle applies to CNN, face recognition, speech recognition and memory retrieval.

## 9.4 Integration Sequence

Use this order:

**Stage 1 — Shared foundation**
- Repository created.
- Branches created.
- Project structure established.
- API and database contracts agreed upon.

**Stage 2 — Independent development**
- Member 1 builds the patient interface.
- Member 2 builds cognitive games and CNN.
- Member 3 develops adaptive learning.
- Member 4 develops memory assistance.
- Member 5 builds FastAPI and MongoDB integration.

**Stage 3 — Module hand-off**
- Each member provides working functions.
- Each member provides sample inputs and outputs.
- Each member documents dependencies.
- Backend connects the modules.

**Stage 4 — Application integration**
- Frontend connects to backend.
- Backend connects to MongoDB.
- Backend invokes the ML functions.
- Caregiver dashboard retrieves patient activity.

**Stage 5 — Testing and demonstration**
- Test the complete application.
- Fix integration errors.
- Prepare demonstration data.
- Finalise documentation and presentation.

---

# 10. Testing Guidelines

Every member must test their own work before requesting integration.

## 10.1 Frontend Testing

Member 1 should verify:

- Patient profile loads correctly.
- Game catalogue displays correctly.
- Game instructions are understandable.
- Game results are displayed correctly.
- Memory entries appear correctly.
- Reminders are displayed correctly.
- UI works on different screen sizes.
- API failures do not crash the application.

## 10.2 CNN and Game Testing

Member 2 should verify:

- Image preprocessing works.
- CNN loads successfully.
- Predictions return the expected format.
- Confidence values are valid.
- Game scoring works correctly.
- Gameplay results follow the shared schema.

## 10.3 Adaptive Learning Testing

Member 3 should verify:

- Gameplay history is accepted.
- Input features are preprocessed consistently.
- LSTM and ANN load successfully.
- Recommendations return valid game IDs.
- Difficulty remains between 1 and 5.
- Empty or insufficient history is handled.
- Rule-based fallback works.

## 10.4 Memory Assistant Testing

Member 4 should verify:

- Audio transcription returns text.
- Face recognition uses registered reference images.
- Memory retrieval returns stored information.
- Unknown queries produce safe no-result responses.
- Uncertain face matches are not presented as confirmed identities.
- Model dependencies and file paths are documented.

## 10.5 Backend Testing

Member 5 should verify:

- FastAPI starts without errors.
- MongoDB connects successfully.
- All required endpoints work.
- Invalid inputs are rejected.
- Missing records return appropriate errors.
- Caregiver permissions are checked.
- ML functions can be invoked.
- JSON responses follow the API contracts.

## 10.6 End-to-End Testing

Before submission, test this complete workflow:

```text
Patient Login
      |
      v
Load Patient Profile
      |
      v
Display Available Games
      |
      v
Patient Plays a Game
      |
      v
Save Game Result
      |
      v
Analyse Recent Gameplay
      |
      v
Generate Recommendation
      |
      v
Display Suggested Game
      |
      v
Caregiver Views Dashboard
```

Separately test:

```text
Caregiver Adds Memory
      |
      v
Memory Saved in Database
      |
      v
Patient Asks a Question
      |
      v
Speech Converted to Text
      |
      v
Relevant Memory Retrieved
      |
      v
Response Displayed or Spoken
```

---

# 11. Dependency Management

Each member must document the libraries required by their module.

Do not assume that installing a package on one laptop makes it available to everyone else.

## 11.1 Python Environment

Create a virtual environment:

```bash
python -m venv venv
```

Activate on Windows:

```bash
venv\Scripts\activate
```

Activate on Linux/macOS:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

## 11.2 Frontend Dependencies

Inside the frontend directory:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

The exact start command depends on the frontend build tool.

## 11.3 Dependency Rules

- Do not install unrelated packages.
- Avoid unnecessary version changes.
- Record dependencies after implementation.
- Test the project using a clean environment before final submission.
- Avoid committing virtual environments and `node_modules`.

---

# 12. Privacy, Security and Ethical Considerations

Since the application is designed for elderly people and involves personal memories, additional care is required.

### Patient Information

- Use synthetic patient information during development.
- Do not upload real patient photographs or recordings to public repositories.
- Restrict memory records to the correct patient.
- Obtain appropriate consent before using identifiable images or audio.
- Do not expose personal data through public API endpoints.

### Caregiver Access

- A caregiver must only access patients linked to their account.
- Backend permission checks are mandatory.
- Do not rely only on hiding frontend buttons to enforce access restrictions.

### ML Output

- Do not claim that the application diagnoses dementia.
- Do not interpret game scores as clinical assessments.
- Do not predict disease severity or progression.
- Do not automatically change medication or treatment.
- Keep caregiver supervision available for uncertain memory or face-recognition results.

### Prototype Limitations

The application is an educational prototype intended to demonstrate cognitive engagement and everyday memory assistance.

It is not a substitute for professional medical care.

---

# 13. Recommended Minimum Viable Prototype

The team should prioritise a functional demonstration rather than attempting to implement every proposed feature at once.

## Phase 1 — Core Application

Must have:

- Patient profile.
- Basic patient interface.
- At least two working cognitive games.
- Game score calculation.
- Gameplay result storage.
- Basic caregiver dashboard.

## Phase 2 — Intelligence

Should have:

- CNN-based object recognition.
- Basic adaptive difficulty recommendation.
- Gameplay history visualisation.
- Rule-based fallback if the trained model is unavailable.

## Phase 3 — Memory Assistance

Should have:

- Personalised memory book.
- Basic memory search.
- Speech-to-text, if feasible.
- Face recognition, if feasible.
- Basic reminders.

## Phase 4 — Optional Enhancements

Can be implemented if time permits:

- LSTM-based gameplay analysis.
- ANN-based recommendations.
- Autoencoder-based anomaly detection.
- Additional regional languages.
- Text-to-speech.
- Advanced caregiver reports.

**Important:** The team should not sacrifice a working end-to-end application just to include more models.

A simple, correctly integrated model with an honest evaluation is better than several untested models.

---

# 14. Individual Member Deliverables

Every member must provide a consistent hand-off package.

| Deliverable | Required? |
|---|---|
| Working source code | Yes |
| README explaining the module | Yes |
| Dependencies | Yes |
| Input format | Yes |
| Output format | Yes |
| Sample input | Yes |
| Sample output | Yes |
| Testing evidence | Yes |
| Model evaluation, where applicable | Yes |
| Known limitations | Yes |
| Integration instructions | Yes |

### Member 1 — Frontend

Must provide:
- Patient application.
- Reusable React components.
- API integration.
- Accessibility features.
- Screenshots of completed interfaces.

### Member 2 — Cognitive Gaming

Must provide:
- At least two working cognitive games.
- Game scoring logic.
- CNN implementation, if included.
- Image preprocessing pipeline.
- Sample predictions and evaluation.

### Member 3 — Adaptive Learning

Must provide:
- Gameplay history preprocessing.
- LSTM/ANN implementation, if included.
- Difficulty recommendation function.
- Sample recommendation output.
- Evaluation and fallback implementation.

### Member 4 — Memory Assistance

Must provide:
- Memory retrieval implementation.
- Whisper transcription function, if included.
- Face recognition implementation, if included.
- Sample memory records.
- Safe handling of unknown queries.

### Member 5 — Backend and Database

Must provide:
- FastAPI application.
- MongoDB connection.
- API routes.
- Database operations.
- Caregiver dashboard.
- Integration and testing documentation.

---

# 15. Communication and Team Coordination

Since all members are working on separate modules, communication is as important as coding.

### Team Rules

1. Inform the team before modifying shared files.
2. Do not change API contracts independently.
3. Share model input/output formats before integration.
4. Report blockers early.
5. Push working code regularly.
6. Keep the GitHub README updated.
7. Maintain a record of completed features.
8. Do not wait until the final day to integrate.

### Suggested Progress Update Format

Each member should share:

```text
MEMBER:
MODULE:

COMPLETED:
- 

CURRENTLY WORKING ON:
- 

PENDING:
- 

FILES ADDED/MODIFIED:
- 

DEPENDENCIES:
- 

INTEGRATION STATUS:
- 

BLOCKERS:
- 
```

This makes it easier to identify problems before they affect the entire project.

---

# 16. Final Development Checklist

Before declaring the prototype ready:

## Repository
- [ ] GitHub repository is organised.
- [ ] All five feature branches exist.
- [ ] Unfinished code is not merged into main.
- [ ] README contains setup instructions.
- [ ] `.gitignore` excludes unnecessary files.
- [ ] No credentials or private patient data are committed.

## Frontend
- [ ] Patient application works.
- [ ] Caregiver dashboard works.
- [ ] Accessibility features are present.
- [ ] API integration is functional.
- [ ] Error and loading states are handled.

## Backend
- [ ] FastAPI starts successfully.
- [ ] MongoDB connection works.
- [ ] API contracts are followed.
- [ ] Data validation works.
- [ ] Access permissions are checked.

## Machine Learning
- [ ] Models or clearly labelled mock implementations are available.
- [ ] Input/output formats are documented.
- [ ] Evaluation is recorded where applicable.
- [ ] Inference functions work.
- [ ] Model limitations are documented.

## Integration
- [ ] All modules use the same patient identifiers.
- [ ] Gameplay records are saved.
- [ ] Recommendations are generated or safely mocked.
- [ ] Memory retrieval works.
- [ ] Reminders work.
- [ ] Caregiver dashboard displays relevant information.
- [ ] End-to-end workflow has been tested.

## Documentation
- [ ] Project Architecture is complete.
- [ ] Database Schema is complete.
- [ ] API Contracts are complete.
- [ ] Development Guidelines are complete.
- [ ] Final report and presentation are ready.

---

# 17. Final Team Agreement

All five members agree to follow the common architecture, database schema, API contracts, and development guidelines established for this project.

Each member is independently responsible for the quality and testing of their assigned module, while the team collectively takes responsibility for the final integrated application.

**Our primary objective is to develop a functional, accessible, modular and demonstrable prototype that uses deep learning to support cognitive engagement and everyday memory assistance for elderly users.**

---

**End of Document — 04_Development_Guidelines.md**