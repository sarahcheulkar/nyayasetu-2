import sys
from unittest.mock import MagicMock

# Mock all the heavy ML modules so pickle doesn't crash when loading the dictionary
sys.modules['sklearn'] = MagicMock()
sys.modules['sklearn.ensemble'] = MagicMock()
sys.modules['sklearn.ensemble._forest'] = MagicMock()
sys.modules['sklearn.ensemble._weight_boosting'] = MagicMock()
sys.modules['sklearn.ensemble._voting'] = MagicMock()
sys.modules['sklearn.impute'] = MagicMock()
sys.modules['sklearn.impute._base'] = MagicMock()
sys.modules['sklearn.preprocessing'] = MagicMock()
sys.modules['sklearn.preprocessing._label'] = MagicMock()
sys.modules['sklearn.preprocessing._data'] = MagicMock()
sys.modules['sklearn.linear_model'] = MagicMock()
sys.modules['sklearn.linear_model._logistic'] = MagicMock()
sys.modules['sklearn.multiclass'] = MagicMock()
sys.modules['sklearn.feature_extraction'] = MagicMock()
sys.modules['sklearn.feature_extraction.text'] = MagicMock()
sys.modules['xgboost'] = MagicMock()
sys.modules['xgboost.sklearn'] = MagicMock()
sys.modules['app'] = MagicMock()
sys.modules['app.api'] = MagicMock()
sys.modules['app.api.schemas'] = MagicMock()
sys.modules['app.models'] = MagicMock()

import joblib

print("--- ACCURACY RESULTS ---")

try:
    cop = joblib.load('case_outcome_predictor.pkl')
    print(f"Case Outcome Predictor: {cop.get('accuracy', 0)*100:.2f}%")
except Exception as e:
    print(f"Case Outcome Predictor Error: {e}")

try:
    sr = joblib.load('section_recommender.pkl')
    print(f"Section Recommender: {sr.get('accuracy', 0)*100:.2f}%")
except Exception as e:
    print(f"Section Recommender Error: {e}")

try:
    sc = joblib.load('situation_classifier/metadata.pkl')
    print(f"Situation Classifier: {sc.get('accuracy', 0)*100:.2f}%")
except Exception as e:
    print(f"Situation Classifier Error: {e}")
