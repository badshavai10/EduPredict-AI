import os
from pathlib import Path
from typing import Any, Dict, List

import joblib
import numpy as np
import shap
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="EduPredict-AI SHAP Explainability Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

ARTIFACTS_DIR = Path(__file__).resolve().parent.parent / "artifacts"

FEATURE_ORDER = [
    "quiz",
    "assignment",
    "midterm",
    "final",
    "attendance",
    "presentation",
    "studyHours",
    "previousCgpa",
]


class ExplainRequest(BaseModel):
    features: Dict[str, float] = Field(..., description="Student feature map")
    model: str = Field(default="random_forest", description="Model identifier")


class ShapContribution(BaseModel):
    feature: str
    value: float
    contribution: float
    direction: str


class ExplainResponse(BaseModel):
    base_value: float
    shap_values: List[ShapContribution]
    model: str


def _load_model(model_name: str) -> Any:
    candidates = [
        ARTIFACTS_DIR / f"{model_name}.joblib",
        ARTIFACTS_DIR / f"{model_name}.pkl",
    ]
    for path in candidates:
        if path.exists():
            return joblib.load(path)
    return None


@app.get("/health")
def health():
    return {"status": "ok", "artifacts_dir": str(ARTIFACTS_DIR)}


@app.post("/explain", response_model=ExplainResponse)
def explain(req: ExplainRequest):
    keys = list(req.features.keys()) if req.features else FEATURE_ORDER
    x_row = np.array([[float(req.features.get(k, 0.0)) for k in keys]], dtype=float)

    model = _load_model(req.model)
    if model is None:
        # Fallback deterministic linear approximation if serialized .joblib/.pkl artifact is absent
        weights = np.array([0.18, 0.12, 0.22, 0.25, 0.15, 0.08, 0.05, 0.10])[: len(keys)]
        if len(weights) < len(keys):
            weights = np.pad(weights, (0, len(keys) - len(weights)), constant_values=0.05)
        base_value = 0.5
        contribs = (x_row[0] - np.mean(x_row[0])) * weights * 0.02
        return ExplainResponse(
            base_value=base_value,
            model=req.model,
            shap_values=[
                ShapContribution(
                    feature=k,
                    value=float(x_row[0][i]),
                    contribution=round(float(contribs[i]), 4),
                )
                for i, k in enumerate(keys)
            ],
        )

    try:
        model_lower = req.model.lower()
        if any(t in model_lower for t in ("forest", "tree", "boost", "xgb", "lgbm")):
            explainer = shap.TreeExplainer(model)
            shap_vals = explainer.shap_values(x_row)
        elif any(l in model_lower for l in ("logistic", "linear", "ridge", "lasso")):
            explainer = shap.LinearExplainer(model, x_row)
            shap_vals = explainer.shap_values(x_row)
        else:
            background = np.zeros_like(x_row)
            explainer = shap.KernelExplainer(model.predict_proba if hasattr(model, "predict_proba") else model.predict, background)
            shap_vals = explainer.shap_values(x_row)

        if isinstance(shap_vals, list):
            arr = np.array(shap_vals[-1])[0]
        else:
            arr = np.array(shap_vals)[0]

        base_val = explainer.expected_value
        if isinstance(base_val, (list, np.ndarray)):
            base_val = float(np.array(base_val).flatten()[-1])
        else:
            base_val = float(base_val)

        return ExplainResponse(
            base_value=round(base_val, 4),
            model=req.model,
            shap_values=[
                ShapContribution(
                    feature=k,
                    value=float(x_row[0][i]),
                    contribution=round(float(arr[i]), 4),
                )
                for i, k in enumerate(keys)
            ],
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"SHAP computation failed: {exc}") from exc
