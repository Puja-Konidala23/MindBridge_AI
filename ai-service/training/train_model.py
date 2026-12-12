import sys
import csv
import json
import joblib
import numpy as np

from pathlib import Path

from sklearn.model_selection import (
    StratifiedGroupKFold,
    GridSearchCV
)

from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.ensemble import RandomForestClassifier

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report,
    confusion_matrix
)

ROOT = Path(__file__).resolve().parents[1]

sys.path.insert(0, str(ROOT))

from app.semantic_engine import model

DATASET = ROOT / "dataset" / "complaints_v2.csv"
MODEL_DIR = ROOT / "models_v2"

MODEL_DIR.mkdir(exist_ok=True)

# Load dataset without pandas

with open(DATASET, encoding="utf-8-sig") as file:
    rows = list(csv.DictReader(file))

unique = {}

for row in rows:
    if row["text"] and row["category"]:
        key = (row["text"], row["category"])
        unique[key] = row

rows = list(unique.values())

texts = [row["text"] for row in rows]

labels = np.array([
    row["category"] for row in rows
])

groups = np.array([
    row["group_id"] for row in rows
])

languages = np.array([
    row["language"] for row in rows
])

print("\nDataset loaded successfully")
print("Total samples:", len(rows))
print("Categories:", len(set(labels)))

print("\nGenerating multilingual embeddings...")

X = model.encode(
    texts,
    batch_size=16,
    show_progress_bar=True,
    normalize_embeddings=True
)

X = np.asarray(X)

# Prevent training and testing leakage

splitter = StratifiedGroupKFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)

train_index, test_index = next(
    splitter.split(X, labels, groups)
)

X_train = X[train_index]
X_test = X[test_index]

y_train = labels[train_index]
y_test = labels[test_index]

train_groups = groups[train_index]
test_groups = groups[test_index]

assert not set(train_groups).intersection(
    set(test_groups)
)

print("\nTraining samples:", len(X_train))
print("Testing samples:", len(X_test))

cv = StratifiedGroupKFold(
    n_splits=4,
    shuffle=True,
    random_state=42
)

classifiers = {

    "Logistic Regression": (
        LogisticRegression(
            max_iter=3000,
            class_weight="balanced",
            random_state=42
        ),
        {
            "C": [0.1, 0.25, 0.5, 1, 2, 3, 5, 10, 20, 50, 100]
        }
    ),

    "Support Vector Machine": (
        SVC(
            class_weight="balanced",
            random_state=42
        ),
        [
            {
                "kernel": ["linear"],
                "C": [0.1, 1, 5, 10, 50]
            },
            {
                "kernel": ["rbf"],
                "C": [1, 5, 10, 50],
                "gamma": ["scale", 0.1, 1]
            }
        ]
    ),

    "Random Forest": (
        RandomForestClassifier(
            random_state=42,
            class_weight="balanced",
            n_jobs=1
        ),
        {
            "n_estimators": [100, 200],
            "max_depth": [None, 15, 30],
            "min_samples_split": [2, 5]
        }
    )
}

best_model = None
best_name = None
best_score = -1

results = []

for name, (classifier, params) in classifiers.items():

    print("\n" + "=" * 50)
    print("TRAINING:", name)
    print("=" * 50)

    search = GridSearchCV(
        classifier,
        params,
        cv=cv,
        scoring="f1_macro",
        n_jobs=1,
        verbose=1,
        refit=True
    )

    search.fit(
        X_train,
        y_train,
        groups=train_groups
    )

    score = float(search.best_score_)

    print("Cross-validation F1:", round(score, 4))
    print("Best parameters:", search.best_params_)

    results.append({
        "model": name,
        "cv_f1": score,
        "parameters": search.best_params_
    })

    if score > best_score:

        best_score = score
        best_model = search.best_estimator_
        best_name = name

# Evaluate best model

predictions = best_model.predict(X_test)

accuracy = accuracy_score(y_test, predictions)

precision = precision_score(
    y_test,
    predictions,
    average="macro",
    zero_division=0
)

recall = recall_score(
    y_test,
    predictions,
    average="macro",
    zero_division=0
)

f1 = f1_score(
    y_test,
    predictions,
    average="macro",
    zero_division=0
)

print("\n" + "=" * 50)
print("BEST MODEL:", best_name)
print("=" * 50)

print(f"Accuracy  : {accuracy * 100:.2f}%")
print(f"Precision : {precision * 100:.2f}%")
print(f"Recall    : {recall * 100:.2f}%")
print(f"F1 Score  : {f1 * 100:.2f}%")

print("\nCLASSIFICATION REPORT\n")

print(
    classification_report(
        y_test,
        predictions,
        zero_division=0
    )
)

# Confusion matrix

category_names = sorted(set(labels))

matrix = confusion_matrix(
    y_test,
    predictions,
    labels=category_names
)

with open(
    MODEL_DIR / "confusion_matrix.csv",
    "w",
    newline="",
    encoding="utf-8-sig"
) as file:

    writer = csv.writer(file)

    writer.writerow(["Category"] + category_names)

    for name, values in zip(category_names, matrix):
        writer.writerow([name] + values.tolist())

# Save incorrect predictions

with open(
    MODEL_DIR / "misclassified.csv",
    "w",
    newline="",
    encoding="utf-8-sig"
) as file:

    writer = csv.writer(file)

    writer.writerow([
        "text",
        "actual_category",
        "predicted_category",
        "language"
    ])

    for index, predicted in zip(
        test_index, predictions
    ):

        if labels[index] != predicted:

            writer.writerow([
                texts[index],
                labels[index],
                predicted,
                languages[index]
            ])

# Language-wise evaluation

print("\nLANGUAGE-WISE ACCURACY")

language_results = {}

test_languages = languages[test_index]

for language in sorted(set(test_languages)):

    mask = test_languages == language

    score = accuracy_score(
        y_test[mask],
        predictions[mask]
    )

    language_results[language] = {
        "accuracy": float(score),
        "samples": int(mask.sum())
    }

    print(f"{language}: {score * 100:.2f}%")

# Save trained classifier

joblib.dump(
    best_model,
    MODEL_DIR / "complaint_classifier.joblib"
)

report = {
    "best_model": best_name,
    "cross_validation_f1": best_score,
    "accuracy": float(accuracy),
    "precision": float(precision),
    "recall": float(recall),
    "f1_score": float(f1),
    "training_samples": len(X_train),
    "testing_samples": len(X_test),
    "language_results": language_results,
    "model_comparison": results,
    "evaluation_type": "Grouped synthetic holdout",
    "embedding_model":
        "paraphrase-multilingual-MiniLM-L12-v2"
}

with open(
    MODEL_DIR / "evaluation_report.json",
    "w",
    encoding="utf-8"
) as file:

    json.dump(
        report,
        file,
        indent=4,
        ensure_ascii=False
    )

print("\nMODEL SAVED SUCCESSFULLY")

for file in MODEL_DIR.iterdir():
    print(file.name)