import joblib
import warnings
warnings.filterwarnings('ignore')

try:
    cop = joblib.load('case_outcome_predictor.pkl')
    print(f"Case Outcome Predictor Accuracy: {cop.get('accuracy', 0):.4f}")
except Exception as e:
    print(f"Case Outcome Predictor Accuracy: Error - {e}")

try:
    sr = joblib.load('section_recommender.pkl')
    print(f"Section Recommender Accuracy: {sr.get('accuracy', 0):.4f}")
except Exception as e:
    print(f"Section Recommender Accuracy: Error - {e}")

try:
    sc = joblib.load('situation_classifier/metadata.pkl')
    print(f"Situation Classifier Accuracy: {sc.get('accuracy', 0):.4f}")
except Exception as e:
    print(f"Situation Classifier Accuracy: Error - {e}")
