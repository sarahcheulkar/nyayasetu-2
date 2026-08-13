---
title: NyayaSetu ML API
emoji: ⚖️
colorFrom: indigo
colorTo: blue
sdk: gradio
sdk_version: 4.8.0
app_file: main_entry.py
pinned: false
---

# NyayaSetu Machine Learning Backend (Hugging Face Space)

This directory contains the machine learning models and FastAPI application for NyayaSetu's case outcome prediction, IPC/BNS section recommendations, and legal situation classifications.

## 🚀 How to Host on Hugging Face Spaces

Hugging Face Spaces provides a free, containerized hosting solution for Machine Learning apps. Since we have configured a `Dockerfile`, you can host this FastAPI application directly as a **Docker SDK Space**.

### 1. Create a Space on Hugging Face
1. Go to [Hugging Face Spaces](https://huggingface.co/spaces) and click **Create new Space**.
2. Set a name (e.g., `nyayasetu-ml`).
3. Select **Docker** as the SDK.
4. Select **Blank** (or any empty template).
5. Choose **Public** or **Private** (Public is recommended so the frontend can connect directly).
6. Click **Create Space**.

### 2. Push Code to the Space
Clone your Hugging Face Space repository and push the contents of this `ml-backend` directory to it:

```bash
# Clone your Hugging Face space repo
git clone https://huggingface.co/spaces/<your-username>/<your-space-name>

# Copy all files inside the ml-backend folder to the cloned repository root:
# (Make sure Dockerfile, requirements.txt, and app/ are at the root level of the space)

# Add, commit, and push
git add .
git commit -m "deploy: initial ml backend fast api with pkl models"
git push
```

Hugging Face will automatically detect the `Dockerfile`, build the image, and start the FastAPI server on port `7860`.

---

## 🛠️ Folder Structure Reference

* `Dockerfile`: Container instructions for deployment.
* `app/`: FastAPI application code.
  * `main.py`: App entry point.
  * `api/routes.py`: API endpoint routers.
  * `models/`: Loader classes for pre-trained weights.
* `models/`: Pre-trained CatBoost and TF-IDF models (`.pkl`).
* `scripts/`: Helper scripts for training and parsing.
* `requirements.txt`: Python package list.