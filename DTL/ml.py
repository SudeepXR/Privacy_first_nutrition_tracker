from flask import Flask, request, jsonify
import numpy as np
import os
import joblib
from sklearn.linear_model import SGDRegressor
from sklearn.multioutput import MultiOutputRegressor
from sklearn.preprocessing import StandardScaler

app = Flask(__name__)

MODEL_PATH = "diet_model.pkl"
SCALER_PATH = "diet_scaler.pkl"

FEATURE_NAMES = [
    "sleep_hours",
    "activity_level",
    "energy_level",
    "hunger_level",
    "bloating_level",
    "mood_level",
    "focus_level",
    "digestion_comfort",
    "sleep_quality",
    "workout_done",
    "workout_feel"
]

TARGET_NAMES = [
    "calories",
    "protein",
    "carbs",
    "fat",
    "fiber"
]


def load_or_create_model():
    if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)
    else:
        base = SGDRegressor(
            learning_rate="adaptive",
            eta0=0.01,
            max_iter=1,
            warm_start=True
        )
        model = MultiOutputRegressor(base)
        scaler = StandardScaler()
    return model, scaler


model, scaler = load_or_create_model()


@app.route("/diet/recommend", methods=["POST"])
def recommend_diet():
    global model, scaler

    data = request.get_json()

    if "context" not in data:
        return jsonify({"error": "Missing context"}), 400

    # -------- Build X --------
    context = data["context"]
    values = []

    for f in FEATURE_NAMES:
        if f not in context:
            return jsonify({"error": f"Missing feature: {f}"}), 400
        values.append(float(context[f]))

    if context["workout_done"] == 0:
        values[FEATURE_NAMES.index("workout_feel")] = 0.0

    X = np.array(values).reshape(1, -1)

    # -------- Scale --------
    if not hasattr(scaler, "mean_"):
        scaler.partial_fit(X)

    X_scaled = scaler.transform(X)

    # -------- Predict --------
    if hasattr(model, "estimators_"):
        preds = model.predict(X_scaled)[0]
        recommendation = {
            name: round(val, 2)
            for name, val in zip(TARGET_NAMES, preds)
        }
    else:
        recommendation = None

    # -------- Learn if actual intake given --------
    updated = False
    if "actual_intake" in data:
        intake = data["actual_intake"]
        y = []

        for t in TARGET_NAMES:
            if t not in intake:
                return jsonify({"error": f"Missing intake: {t}"}), 400
            y.append(float(intake[t]))

        y = np.array(y).reshape(1, -1)

        model.partial_fit(X_scaled, y)
        joblib.dump(model, MODEL_PATH)
        joblib.dump(scaler, SCALER_PATH)
        updated = True

    return jsonify({
        "recommended_diet": recommendation,
        "model_updated": updated
    })


if __name__ == "__main__":
    app.run(debug=True)
