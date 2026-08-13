import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.multiclass import OneVsRestClassifier
from sklearn.preprocessing import MultiLabelBinarizer
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.ensemble import RandomForestClassifier, AdaBoostClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

df = pd.read_csv("app/data/cases.csv").dropna(subset=['sections'])
df['section_list'] = df['sections'].str.split(',').apply(lambda items: [item.strip() for item in items if isinstance(item, str) and item.strip()])
df['combined_text'] = df['incident_description'].fillna('') + ' ' + df['case_type'].fillna('')

vectorizer = TfidfVectorizer(max_features=15000, ngram_range=(1, 3))
binarizer = MultiLabelBinarizer()
X = vectorizer.fit_transform(df['combined_text'])
y = binarizer.fit_transform(df['section_list'])
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

models = {
    "AdaBoost(LogReg) [Current]": OneVsRestClassifier(AdaBoostClassifier(estimator=LogisticRegression(random_state=42, max_iter=1000, penalty='l2', C=10.0), n_estimators=10, random_state=42)),
    "LinearSVC": OneVsRestClassifier(LinearSVC(random_state=42, class_weight='balanced')),
    "RandomForest": RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1),
    "LogisticRegression(C=10)": OneVsRestClassifier(LogisticRegression(random_state=42, max_iter=1000, C=10.0, class_weight='balanced'))
}

for name, model in models.items():
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)
    print(f"{name}: {accuracy_score(y_test, y_pred):.3f}")
