"""
AgriAI IoT Sensor Simulator
Publishes realistic soil/weather sensor data to MQTT broker.
Simulates Gaussian noise around seasonal baseline values.

Usage:
  FARM_IDS=farm-001,farm-002 MQTT_BROKER=localhost python publisher.py
"""
import os
import json
import time
import random
import math
import uuid
from datetime import datetime
import paho.mqtt.client as mqtt

MQTT_BROKER = os.getenv("MQTT_BROKER", "localhost")
MQTT_PORT = int(os.getenv("MQTT_PORT", "1883"))
MQTT_USERNAME = os.getenv("MQTT_USERNAME", "")
MQTT_PASSWORD = os.getenv("MQTT_PASSWORD", "")
FARM_IDS = os.getenv("FARM_IDS", "farm-001,farm-002").split(",")
PUBLISH_INTERVAL = float(os.getenv("PUBLISH_INTERVAL_SEC", "10"))
HTTP_INGEST_URL = os.getenv("HTTP_INGEST_URL", "http://api:8000/v1/iot/ingest")

# Seasonal baseline (current month gives approximate season)
def seasonal_baseline():
    month = datetime.now().month
    # Kharif (Jun-Oct): hot, humid
    if 6 <= month <= 10:
        return {"temp": 30, "moisture": 65, "humidity": 78, "npk": 1.6}
    # Rabi (Nov-Mar): cool, dry
    elif month <= 3 or month >= 11:
        return {"temp": 20, "moisture": 40, "humidity": 55, "npk": 1.3}
    # Zaid (Apr-May): hot, dry
    else:
        return {"temp": 35, "moisture": 30, "humidity": 45, "npk": 1.1}

# Add daily and short-term noise
def sensor_value(base: float, std: float, min_val: float, max_val: float, t: float) -> float:
    diurnal = math.sin(2 * math.pi * (t / 86400)) * std * 0.5
    noise = random.gauss(0, std * 0.3)
    val = base + diurnal + noise
    return round(max(min_val, min(max_val, val)), 2)

def generate_readings(farm_id: str, baseline: dict, t: float) -> list:
    ts = datetime.utcnow().isoformat() + "Z"
    return [
        {
            "farm_id": farm_id,
            "sensor_type": "moisture",
            "value": sensor_value(baseline["moisture"], 8, 10, 100, t),
            "unit": "%",
            "timestamp": ts,
        },
        {
            "farm_id": farm_id,
            "sensor_type": "temperature",
            "value": sensor_value(baseline["temp"], 4, 5, 50, t),
            "unit": "°C",
            "timestamp": ts,
        },
        {
            "farm_id": farm_id,
            "sensor_type": "humidity",
            "value": sensor_value(baseline["humidity"], 10, 20, 100, t),
            "unit": "%",
            "timestamp": ts,
        },
        {
            "farm_id": farm_id,
            "sensor_type": "npk",
            "value": sensor_value(baseline["npk"], 0.15, 0.3, 3.0, t),
            "unit": "g/kg",
            "timestamp": ts,
        },
    ]


def on_connect(client, userdata, flags, rc, properties=None):
    if rc == 0:
        print(f"[MQTT] Connected to {MQTT_BROKER}:{MQTT_PORT}")
    else:
        print(f"[MQTT] Connection failed: rc={rc}")


def create_client() -> mqtt.Client:
    client = mqtt.Client(client_id=f"agri-simulator-{uuid.uuid4().hex[:8]}", protocol=mqtt.MQTTv5)
    client.on_connect = on_connect
    if MQTT_USERNAME:
        client.username_pw_set(MQTT_USERNAME, MQTT_PASSWORD)
    return client


def main():
    print(f"[AgriAI IoT Simulator] Starting for farms: {FARM_IDS}")
    print(f"[MQTT] Broker: {MQTT_BROKER}:{MQTT_PORT}")

    client = create_client()

    try:
        client.connect(MQTT_BROKER, MQTT_PORT, keepalive=60)
        client.loop_start()
    except Exception as e:
        print(f"[MQTT] Cannot connect: {e}. Will retry via HTTP ingest.")
        client = None

    # Also try HTTP ingest as fallback
    try:
        import httpx
        http_client = httpx.Client(base_url="http://localhost:8000", timeout=5)
    except Exception:
        http_client = None

    print(f"[Simulator] Publishing every {PUBLISH_INTERVAL}s...")
    iteration = 0

    while True:
        t = time.time()
        baseline = seasonal_baseline()

        for farm_id in FARM_IDS:
            readings = generate_readings(farm_id, baseline, t)

            for reading in readings:
                payload = json.dumps(reading)
                topic = f"agri/{farm_id}/sensors/{reading['sensor_type']}"

                if client and client.is_connected():
                    result = client.publish(topic, payload, qos=1)
                    if result.rc != 0:
                        print(f"[MQTT] Publish failed for {topic}")

                if http_client:
                    try:
                        http_client.post("/v1/iot/ingest", json=reading)
                    except Exception:
                        pass

        if iteration % 6 == 0:  # Log every minute
            print(
                f"[{datetime.now().strftime('%H:%M:%S')}] Published {len(readings)} readings "
                f"for {len(FARM_IDS)} farm(s). "
                f"Baseline: T={baseline['temp']}°C, M={baseline['moisture']}%, "
                f"H={baseline['humidity']}%, NPK={baseline['npk']}g/kg"
            )

        iteration += 1
        time.sleep(PUBLISH_INTERVAL)


if __name__ == "__main__":
    main()
