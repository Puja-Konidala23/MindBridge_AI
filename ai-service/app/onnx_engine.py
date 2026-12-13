from pathlib import Path
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

ROOT = Path(__file__).resolve().parents[1]
MODEL_DIR = ROOT / "models_onnx" / "quantized"

options = ort.SessionOptions()
options.intra_op_num_threads = 1
options.inter_op_num_threads = 1
options.enable_cpu_mem_arena = False
options.enable_mem_pattern = False
options.graph_optimization_level = (
    ort.GraphOptimizationLevel.ORT_ENABLE_BASIC
)

options.add_session_config_entry(
    "session.disable_prepacking", "1"
)
session = ort.InferenceSession(
    str(MODEL_DIR / "model.onnx"),
    sess_options=options,
    providers=["CPUExecutionProvider"]
)

tokenizer = Tokenizer.from_file(
    str(MODEL_DIR / "tokenizer.json")
)

tokenizer.enable_truncation(max_length=128)
tokenizer.enable_padding()

input_names = {
    item.name for item in session.get_inputs()
}


class ONNXEncoder:

    def encode(
        self,
        sentences,
        normalize_embeddings=False,
        batch_size=8,
        **kwargs
    ):
        single = isinstance(sentences, str)

        if single:
            sentences = [sentences]

        embeddings = []

        for start in range(0, len(sentences), batch_size):

            batch = sentences[start:start + batch_size]
            encoded = tokenizer.encode_batch(batch)

            ids = np.array(
                [e.ids for e in encoded],
                dtype=np.int64
            )

            mask = np.array(
                [e.attention_mask for e in encoded],
                dtype=np.int64
            )

            inputs = {
                "input_ids": ids,
                "attention_mask": mask
            }

            if "token_type_ids" in input_names:
                inputs["token_type_ids"] = np.array(
                    [e.type_ids for e in encoded],
                    dtype=np.int64
                )

            hidden = session.run(
                ["last_hidden_state"], inputs
            )[0]

            expanded = mask[..., None]

            pooled = (
                (hidden * expanded).sum(axis=1)
                / np.maximum(expanded.sum(axis=1), 1e-9)
            ).astype(np.float32)

            if normalize_embeddings:
                pooled /= np.maximum(
                    np.linalg.norm(
                        pooled, axis=1, keepdims=True
                    ),
                    1e-12
                )

            embeddings.append(pooled)

        result = np.concatenate(embeddings, axis=0)

        return result[0] if single else result


model = ONNXEncoder()