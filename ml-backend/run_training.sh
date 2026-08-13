#!/bin/bash
set -e

echo "Setting up Python 3.12 environment with uv..."
# Install uv if not present
if ! command -v uv &> /dev/null; then
    echo "uv not found, installing..."
    curl -LsSf https://astral.sh/uv/install.sh | sh
    export PATH="$HOME/.cargo/bin:$PATH"
fi

# Create a fresh python 3.12 venv
if [ ! -d ".uv-venv" ]; then
    uv venv --python 3.12 .uv-venv
fi
source .uv-venv/bin/activate

echo "Installing requirements..."
uv pip install -r requirements.txt
# Ensure joblib and others are perfectly synced just in case
uv pip install joblib catboost

echo "Data generation skipped (already completed)..."
# python scripts/collect_data.py

export PYTORCH_ENABLE_MPS_FALLBACK=1
echo "Training ML models (this will take several minutes)..."
python scripts/train_models.py

echo "All training completed successfully!"
