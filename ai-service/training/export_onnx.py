from pathlib import Path
from optimum.onnxruntime import ORTModelForFeatureExtraction
from transformers import AutoTokenizer

ROOT = Path(__file__).resolve().parents[1]

MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"

OUTPUT = ROOT / "models_onnx" / "original"
OUTPUT.mkdir(parents=True, exist_ok=True)

print("Exporting model to ONNX...")

model = ORTModelForFeatureExtraction.from_pretrained(
    MODEL,
    export=True,
    provider="CPUExecutionProvider"
)

tokenizer = AutoTokenizer.from_pretrained(MODEL)

model.save_pretrained(OUTPUT)
tokenizer.save_pretrained(OUTPUT)

print("ONNX export successful!")
print("Saved to:", OUTPUT)