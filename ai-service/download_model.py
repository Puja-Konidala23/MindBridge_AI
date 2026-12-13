import os
import json
import urllib.request
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent

TOKEN = os.environ["GITHUB_TOKEN"]
REPO = "Puja-Konidala23/MindBridge_AI"

headers = {
    "Authorization": f"Bearer {TOKEN}",
    "Accept": "application/vnd.github+json"
}

url = f"https://api.github.com/repos/{REPO}/releases/tags/v1.0.0"

request = urllib.request.Request(url, headers=headers)

with urllib.request.urlopen(request) as response:
    release = json.load(response)

files = {
    "model.onnx": ROOT / "models_onnx/quantized/model.onnx",
    "tokenizer.json": ROOT / "models_onnx/quantized/tokenizer.json",
    "classifier.npz": ROOT / "models_onnx/classifier.npz"
}

assets = {
    asset["name"]: asset
    for asset in release["assets"]
}

for name, destination in files.items():
    destination.parent.mkdir(parents=True, exist_ok=True)

    asset = assets[name]

    request = urllib.request.Request(
        asset["url"],
        headers={
            "Authorization": f"Bearer {TOKEN}",
            "Accept": "application/octet-stream"
        }
    )

    print("Downloading:", name)

    with urllib.request.urlopen(request) as response:
        with open(destination, "wb") as output:
            shutil.copyfileobj(response, output)

    if destination.stat().st_size != asset["size"]:
        raise RuntimeError(f"Incomplete download: {name}")

    print("Downloaded:", name)

print("All model files downloaded successfully!")