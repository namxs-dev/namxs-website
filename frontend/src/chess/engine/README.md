# chess-engine (generated)

`chess-engine.js` and `chess-engine.wasm` are build output of
[chess-nn-eval](https://github.com/namxs-dev/chess-nn-eval), committed because the site
host has no Emscripten. Do not edit them, or `chess-engine.d.ts`, by hand.

- Source commit: `e115111`
- Emscripten (emsdk): 7.0.5
- SHA-256 of `chess-engine.wasm`: `7951ef4ecb5470be1cde20c10717c9b13610b1fc64fe2f99d6d51cb13a278bfd`

To rebuild, check out the source commit with emsdk 7.0.5 active and run:

```bash
emcmake cmake -S . -B build/wasm -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build/wasm
```

Copy `build/wasm/chess-engine.{js,wasm}` and `wasm/chess-engine.d.ts` here, then update
this file. Do not load network weights yet: see issue #18 in that repository.
