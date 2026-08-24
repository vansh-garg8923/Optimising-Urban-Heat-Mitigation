# HeatShield AI — ML Approach

## 1. Objective
Predict/estimate urban heat risk from environmental, weather, land-cover, and urban features and explain the main drivers.

## 2. Candidate Features
```text
Weather
LST
NDVI
NDWI
NDBI
Land Cover
Urban Features
```

## 3. Candidate Models
The project proposes:
- XGBoost
- Random Forest

Select one for the MVP based on available training data and evaluation.

## 4. ML Pipeline

```text
Raw Data
 ↓
Cleaning
 ↓
Spatial/Temporal Alignment
 ↓
Feature Engineering
 ↓
Train/Validation/Test Split
 ↓
Model Training
 ↓
Evaluation
 ↓
Model Selection
 ↓
Saved Model
 ↓
Inference
 ↓
SHAP Explanation
```

## 5. Training Rules
- Do not invent training data.
- Do not invent performance metrics.
- Record dataset version and feature definitions.
- Keep training code reproducible.
- Save model metadata.
- Avoid leakage between training and evaluation data.

## 6. Evaluation
The exact metric depends on the prediction target.

For regression, consider appropriate regression metrics.
For classification, consider appropriate classification metrics.

The coding team must document:
- target definition,
- split strategy,
- evaluation metrics,
- actual measured results.

## 7. SHAP
Use SHAP for explainability when the selected model supports it.

The explanation should communicate:
- important features,
- positive/negative contribution,
- relative contribution.

Example UI concept:
```text
High built-up density  → increases heat risk
Low vegetation        → increases heat risk
High water presence   → may reduce heat risk
```

The exact interpretation must come from the actual trained model.

## 8. Physics-Guided Constraint
The project calls for physics-guided constraints. Any constraint used in implementation must be explicitly documented, justified, and tested.

Do not claim a scientifically validated physical model unless one has actually been implemented and validated.

## 9. Inference
The system should support:
```text
feature vector
 → preprocessing
 → trained model
 → prediction
 → SHAP
 → API response
```

## 10. Uncertainty
Where possible, expose uncertainty or data-quality limitations alongside predictions.

## 11. Demo Mode
If a complete training dataset is unavailable during early development:
- create a clearly isolated demo/synthetic pipeline,
- label it as demo,
- do not report demo performance as scientific model performance,
- make the interface compatible with the future real model.
