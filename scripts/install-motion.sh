#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$root/.motion"
"$root/.voices/venv/bin/hf" download onnx-community/depth-anything-v2-small onnx/model_q4.onnx --local-dir "$root/.motion/src"
cp "$root/.motion/src/onnx/model_q4.onnx" "$root/.motion/depth.onnx"
echo "Depth Anything V2 Small is in .motion/depth.onnx"
