from pathlib import Path
from shutil import copy2
from onnxruntime.quantization import quantize_dynamic, QuantType

ROOT = Path(__file__).resolve().parents[1]

SOURCE = ROOT / "models_onnx" / "original"
OUTPUT = ROOT / "models_onnx" / "quantized"

OUTPUT.mkdir(parents=True, exist_ok=True)

original = SOURCE / "model.onnx"
quantized = OUTPUT / "model.onnx"

print("Quantizing model...")

quantize_dynamic(
    model_input=str(original),
    model_output=str(quantized),
    weight_type=QuantType.QInt8,
    per_channel=True,
    op_types_to_quantize=["MatMul", "Gather"]
)

for file in SOURCE.iterdir():
    if file.is_file() and file.suffix in [
        ".json", ".txt", ".model"
    ]:
        copy2(file, OUTPUT / file.name)

before = original.stat().st_size / (1024 ** 2)
after = quantized.stat().st_size / (1024 ** 2)

print("\nQuantization successful!")
print(f"Original size: {before:.2f} MB")
print(f"Quantized size: {after:.2f} MB")
print(f"Size reduction: {(1-after/before)*100:.2f}%")
print("Saved to:", OUTPUT)