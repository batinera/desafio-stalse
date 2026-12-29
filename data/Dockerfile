FROM python:3.12-slim
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY etl.py ./
# raw/ (CSV) e processed/ (saída) entram por volume no docker-compose.yml.
CMD ["python", "etl.py"]
