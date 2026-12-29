"""ETL simples: lê o CSV de tickets do Kaggle e gera métricas em processed/metrics.json."""

import json
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd

DATA_DIR = Path(__file__).resolve().parent
RAW_PATH = DATA_DIR / "raw" / "technical_support.csv"
OUTPUT_PATH = DATA_DIR / "processed" / "metrics.json"
SOURCE_NAME = "suvroo/technical-support-dataset (Kaggle)"
TOP_TYPES_LIMIT = 5


def load(path: Path) -> pd.DataFrame:
    df = pd.read_csv(path)
    df["Created time"] = pd.to_datetime(df["Created time"], errors="coerce")
    return df.dropna(subset=["Created time"])


def count_by(series: pd.Series, name_key: str = "name") -> list[dict]:
    counts = series.value_counts()
    return [{name_key: str(name), "count": int(count)} for name, count in counts.items()]


def build_metrics(df: pd.DataFrame) -> dict:
    dates = df["Created time"].dt.strftime("%Y-%m-%d")
    per_day = dates.value_counts().sort_index()

    channels = df["Source"].str.strip().str.lower()
    priorities = df["Priority"].str.strip().str.lower()
    types = df["Topic"].str.strip().str.lower().str.capitalize()

    return {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": SOURCE_NAME,
        "total_tickets": int(len(df)),
        "tickets_per_day": [
            {"date": date, "count": int(count)} for date, count in per_day.items()
        ],
        "top_ticket_types": count_by(types)[:TOP_TYPES_LIMIT],
        "by_channel": count_by(channels, "name"),
        "by_priority": count_by(priorities, "name"),
    }


def main() -> None:
    df = load(RAW_PATH)
    metrics = build_metrics(df)
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT_PATH.open("w", encoding="utf-8") as f:
        json.dump(metrics, f, ensure_ascii=False, indent=2)
    print(f"{metrics['total_tickets']} tickets processados -> {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
