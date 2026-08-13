FROM python:3.9-slim

# Set environment variables
ENV PYTHONUNBUFFERED=1 \
    PORT=7860 \
    HOME=/tmp

# Set working directory
WORKDIR /code

# Install system dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first to leverage Docker layer caching
COPY requirements.txt /code/requirements.txt

# Install dependencies
RUN pip install --no-cache-dir --upgrade -r /code/requirements.txt

# Copy the rest of the application files
COPY . /code

# Create cache directories with open permissions for Hugging Face Space running as non-root (UID 1000)
RUN mkdir -p /tmp/cache && chmod -R 777 /tmp

# Expose Hugging Face default port
EXPOSE 7860

# Run uvicorn server pointing to app/main.py:app
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "7860"]
