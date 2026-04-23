nyayasetu-ml/
├── requirements.txt          # Python dependencies
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app
│   ├── models/              # ML models
│   │   ├── __init__.py
│   │   ├── outcome_predictor.py
│   │   ├── section_recommender.py
│   │   ├── situation_classifier.py
│   │   └── trainer.py
│   ├── data/                # Training data
│   │   ├── __init__.py
│   │   ├── cases.csv
│   │   ├── sections.csv
│   │   └── scraper.py
│   ├── api/                 # API endpoints
│   │   ├── __init__.py
│   │   ├── routes.py
│   │   └── schemas.py
│   └── utils/
│       ├── __init__.py
│       └── preprocessing.py
├── scripts/
│   ├── train_models.py
│   └── collect_data.py
└── README.md