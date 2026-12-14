FROM python:3.11-slim

WORKDIR /app

# Copy requirements first for better caching
COPY api/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the backend code
COPY api/ .

# Start the app on the port SnapDeploy provides
CMD uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}