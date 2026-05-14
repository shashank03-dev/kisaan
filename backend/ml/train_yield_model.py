"""
Yield model training script.
In production: train on ICRISAT + FAO + data.gov.in datasets.
For hackathon: generates a synthetic model that matches expected feature schema.

Usage: python ml/train_yield_model.py
"""
import os
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_percentage_error
from sklearn.preprocessing import StandardScaler
import xgboost as xgb
import joblib

MODEL_PATH = "ml/yield_model.joblib"
SCALER_PATH = "ml/feature_scaler.joblib"

CROP_ENCODINGS = {
    "wheat": 0, "rice": 1, "tomato": 2, "maize": 3, "cotton": 4,
    "sugarcane": 5, "soybean": 6, "groundnut": 7, "onion": 8, "potato": 9,
}

BASE_YIELDS = {
    0: 4.2, 1: 5.0, 2: 24.0, 3: 5.5, 4: 2.0,
    5: 35.0, 6: 1.8, 7: 1.5, 8: 12.0, 9: 10.0,
}


def generate_synthetic_data(n_samples: int = 8000) -> pd.DataFrame:
    """Generate realistic synthetic crop yield data for 10 Indian crops.
    Distributions are calibrated to Indian smallholder farm conditions.
    """
    np.random.seed(42)
    records = []

    # Realistic optimal temperature per crop
    CROP_OPT_TEMP = {0: 22, 1: 28, 2: 25, 3: 26, 4: 30, 5: 28, 6: 25, 7: 28, 8: 18, 9: 20}

    for _ in range(n_samples):
        crop_idx = np.random.randint(0, 10)
        base = BASE_YIELDS[crop_idx]
        opt_temp = CROP_OPT_TEMP[crop_idx]

        # Weather: realistic Indian ranges, normally distributed
        temp_avg = np.clip(np.random.normal(opt_temp, 4), 12, 42)
        temp_min = temp_avg - np.clip(np.random.normal(7, 2), 3, 12)
        temp_max = temp_avg + np.clip(np.random.normal(7, 2), 3, 12)
        humidity = np.clip(np.random.normal(65, 15), 25, 95)
        rainfall_14d = np.clip(np.random.normal(28, 18), 0, 120)  # realistic mm
        gdd = max(50, np.random.normal(180, 60))
        drought_idx = max(0, np.random.normal(0.35, 0.15))
        solar_rad = np.clip(np.random.normal(19, 3), 10, 28)
        wind_speed = np.clip(np.random.normal(4, 1.5), 0.5, 12)

        # Soil: typical Indian smallholder soil
        soil_ph = np.clip(np.random.normal(6.7, 0.6), 4.5, 8.5)
        organic_carbon = np.clip(np.random.normal(10, 4), 2, 30)
        clay = np.clip(np.random.normal(28, 10), 5, 55)
        sand = np.clip(np.random.normal(42, 12), 10, 75)
        awc = np.clip(np.random.normal(0.14, 0.04), 0.04, 0.30)
        nitrogen_soil = np.clip(np.random.normal(1.4, 0.4), 0.3, 3.0)
        bulk_density = np.clip(np.random.normal(1.35, 0.12), 1.0, 1.8)

        # Management: realistic Indian farmer practice
        irrig_factor = np.random.choice([0.82, 1.0, 1.08, 1.15], p=[0.35, 0.35, 0.15, 0.15])
        n_fert = np.clip(np.random.normal(75, 30), 20, 160)   # most farmers 40-120 kg/acre
        p_fert = np.clip(np.random.normal(38, 15), 10, 80)
        k_fert = np.clip(np.random.normal(35, 15), 10, 80)

        # Temporal
        days = np.random.randint(10, 130)
        season = np.random.randint(0, 2)
        year = np.random.randint(0, 26)

        # Compute relative yield factor (target: close to 1.0 for typical inputs)
        temp_factor = max(0.6, 1.0 - abs(temp_avg - opt_temp) * 0.020)
        rain_factor = min(1.15, max(0.75, rainfall_14d / 28))
        ph_factor = max(0.75, 1.0 - abs(soil_ph - 6.5) * 0.055)
        n_factor = min(1.20, max(0.60, n_fert / 80))
        carbon_factor = min(1.10, max(0.88, organic_carbon / 10))
        irrig_component = irrig_factor  # already a factor

        relative_yield = (
            temp_factor * rain_factor * ph_factor * n_factor * carbon_factor
            * (irrig_component / 1.0) + np.random.normal(0, 0.07)
        )
        relative_yield = np.clip(relative_yield, 0.3, 1.8)
        yield_val = base * relative_yield

        records.append([
            crop_idx, days, temp_avg, temp_min, temp_max, humidity, rainfall_14d,
            gdd, drought_idx, solar_rad, wind_speed, soil_ph, organic_carbon, clay,
            sand, awc, nitrogen_soil, irrig_factor, n_fert, p_fert, k_fert, season, year,
            yield_val,
        ])

    cols = [
        "crop_idx", "days_planted", "temp_avg", "temp_min", "temp_max",
        "humidity", "rainfall_14d", "gdd", "drought_idx", "solar_rad", "wind_speed",
        "soil_ph", "organic_carbon", "clay", "sand", "awc", "nitrogen",
        "irrig_factor", "n_fert", "p_fert", "k_fert", "season", "year",
        "yield",
    ]
    return pd.DataFrame(records, columns=cols)


def train():
    print("Generating synthetic training data...")
    df = generate_synthetic_data(8000)

    feature_cols = [c for c in df.columns if c != "yield"]
    X = df[feature_cols].values

    # Train on relative yield (yield / crop_base) so all crops are on same scale ~1.0
    crop_bases = np.array([BASE_YIELDS[int(c)] for c in df["crop_idx"]])
    y_relative = df["yield"].values / crop_bases

    X_train, X_test, y_train, y_test = train_test_split(X, y_relative, test_size=0.15, random_state=42)

    print(f"Training on {len(X_train)} samples (relative yield scale)...")
    model = xgb.XGBRegressor(
        n_estimators=400,
        max_depth=6,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_train, y_train, eval_set=[(X_test, y_test)], verbose=50)

    y_pred = model.predict(X_test)
    mape = mean_absolute_percentage_error(y_test, y_pred) * 100
    print(f"Test MAPE (relative): {mape:.2f}%")

    os.makedirs("ml", exist_ok=True)
    # Save model + base yields mapping so inference can de-normalize
    artifact = {"model": model, "base_yields": BASE_YIELDS}
    joblib.dump(artifact, MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")
    return mape


if __name__ == "__main__":
    mape = train()
    print(f"\nTraining complete. MAPE: {mape:.2f}% (target: ≤15%)")
    status = "PASS" if mape <= 15 else "FAIL"
    print(f"Status: {status}")
