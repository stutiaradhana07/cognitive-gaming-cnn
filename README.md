# Member 2 – Cognitive gaming and CNN

## Run the games

From the `cognitive_gaming` folder, start the static demo server:

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

Open <http://localhost:8080/games/demo.html>. The standalone HTML/JavaScript
demo includes memory match, sequence memory, object recognition, and routine
sequencing at difficulty levels 1–5. It has no countdown or time penalty;
players can stop early and download the latest result as JSON. The object game
uses fixed emoji examples and does not call the CNN. Use synthetic patient IDs
only in this local demo. Run `node games/test.mjs` from `cognitive_gaming` for
the game-logic checks.

## Train the CNN

From the `cognitive_gaming` folder, install the project dependencies and train:

```powershell
python -m pip install -r ..\requirements.txt
python cnn\train.py
```

Training downloads CIFAR-10 and ImageNet MobileNetV2 weights, so it needs
internet access. The CIFAR-10 subset contains automobile, bird, cat, dog, and
horse: 20,000 training images, 5,000 validation images, and 5,000 held-out test
images. Images are resized from 32×32 to 96×96 and normalized to [-1, 1].
Training uses horizontal flips, a frozen ImageNet MobileNetV2 feature
extractor, global average pooling, dropout 0.2, a five-class softmax, Adam,
sparse categorical crossentropy, and three epochs.

The `notebooks/cnn_training.ipynb` notebook runs this same script and displays
its test metrics and plots.

The script writes `object_model.keras`, `labels.json`, `evaluation.json`,
`training_curves.png`, and `confusion_matrix.png` to `cnn/`. The report records
the actual held-out test metrics; no performance is claimed before training
has run. The small, low-resolution CIFAR-10 subset is not a clinical dataset.
Check dataset terms before redistribution.

## Integration

When integrating into the team repository, place this folder at
`modules/cognitive_gaming`. Member 1 can reuse `games/logic.mjs` while porting
the demo interactions to React. Replace the local demo patient ID with the
authenticated backend patient ID and submit its result object to
`POST /api/v1/game-results`; the backend generates `record_id` and `played_at`.
Member 3 should consume stored results and handle abandoned sessions
appropriately.

Scores are percentages: memory match uses matched pairs divided by pair
attempts; sequence and routine games use correctly ordered positions; object
recognition uses correct answers divided by questions. Difficulty 1–5 increases
item counts and object choices. Scores from different games are not directly
comparable clinical measures.

The backend may call
`from modules.cognitive_gaming.predict import predict_object` with a validated
server-side image path. The function returns `predicted_label`, `confidence`,
and `model_name`; confidence below 0.7 produces `uncertain`. This threshold is
a heuristic, not a calibrated measure. CNN predictions are not used in the
current demo and must never be the sole basis for grading. Any future
CNN-backed game should use held-out, labeled photos and a team-approved flow
that handles uncertain or disagreeing labels. Do not commit large model
weights without team agreement.

## Research rationale and limitations

Memory matching engages visual recall; sequence recall engages working memory;
object identification engages semantic recognition; routine ordering engages
planning. These are design rationales, not evidence of clinical benefit.
Controls are large, feedback is clear, and players can stop without a time
penalty. The demo currently supports English only; regional content and
language validation remain pending.

For literature review, verify Woods et al., *Cognitive stimulation to improve
cognitive functioning in people with dementia* (Cochrane review, 2023), and
Sandler et al., *MobileNetV2: Inverted Residuals and Linear Bottlenecks*
(CVPR 2018) before citing them.

## Submission checklist

- Run the four games manually; capture screenshots and sample JSON.
- Train the CNN, record actual test metrics and plots, and test
  `predict_object` on held-out images.
- Share the model and labels with Member 5; coordinate any verified photo
  questions with Member 1.
- Share score definitions with Member 3 and test the API with the actual
  backend.
- Document limitations and confirm dataset terms before redistribution.
