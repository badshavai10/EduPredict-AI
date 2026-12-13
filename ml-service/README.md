# EduPredict-AI SHAP Explainability Service

Python FastAPI microservice for computing SHAP values (`TreeExplainer`, `LinearExplainer`, `KernelExplainer`) from trained models in `../artifacts/`.

## Setup & Run

```bash
cd ml-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## Endpoints
- `GET /health` — Service health check
- `POST /explain` — Body: `{"features": {...}, "model": "random_forest"}`
