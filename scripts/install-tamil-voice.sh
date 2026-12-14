#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
python3 -m venv "$root/.voices/venv"
"$root/.voices/venv/bin/pip" install -q torch --index-url https://download.pytorch.org/whl/cpu
"$root/.voices/venv/bin/pip" install -q numpy soundfile onnxruntime safetensors cmudict 'uraikal>=0.1,<0.2' scipy huggingface_hub
"$root/.voices/venv/bin/hf" download zhagaramlabs/kuyil-20m --local-dir "$root/.voices/kuyil-20m"
echo "Kuyil 20M is in .voices/kuyil-20m"
