# Depth model for tools/depth-maker.html

`depth-anything-v2-small-q8.onnx` (35 MB) is **Depth Anything V2 Small**, licensed Apache-2.0
(`LICENSE-Depth-Anything-V2.txt`). Only the Small model is Apache-2.0; the Base, Large and Giant
checkpoints are CC-BY-NC-4.0 and must not be added here.

Provenance and modifications (December 6, 2026):

1. Downloaded `depth_anything_v2_vits.onnx` (99,373,606 bytes) from the GitHub release
   `fabio-sim/Depth-Anything-ONNX` v2.0.0 (repository licence Apache-2.0), an ONNX export of
   `DepthAnything/Depth-Anything-V2` Small.
2. Inlined its local ONNX functions (`onnx.inliner.inline_local_functions`), applied ONNX Runtime
   basic graph optimisation, and dynamically quantised MatMul/Gemm weights to 8 bits
   (`onnxruntime.quantization.quantize_dynamic`, QUInt8).
3. Check: on a Bible Wall test image the quantised output correlates 0.9995 with the full model.

Input `l_x_` float32 [1,3,518,518] (RGB, ImageNet mean/std); output [1,518,518] relative inverse depth
(larger = nearer). Runs in the browser with `vendor/onnxruntime-web-1.31.1` (MIT), WebAssembly, one thread.
