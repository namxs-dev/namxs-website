# chess-engine (generated)

`chess-engine.js` and `chess-engine.wasm` are build output of
[chess-nn-eval](https://github.com/namxs-dev/chess-nn-eval), committed because the site
host has no Emscripten. Do not edit them, or `chess-engine.d.ts`, by hand.

- Source commit: `563fb14` on branch `feat/search-pv` (not yet merged into `main`)
- Engine API version: 2 (the search callback reports the principal variation)
- Emscripten (emsdk): 7.0.5
- SHA-256 of `chess-engine.wasm`: `798bca463892639bf9fcbb30cbb50f9e3f069badfba226f3ca6a83713a1e0f3d`
- SHA-256 of `chess-engine.js` (as built, LF line endings): `78a329b6809d285ab49bec5a860fe28b308ae5ddb56a669f971c9a31085d8a2a`

To rebuild, check out the source commit with emsdk 7.0.5 active and run:

```bash
emcmake cmake -S . -B build/wasm -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build build/wasm
```

Copy `build/wasm/chess-engine.{js,wasm}` and `wasm/chess-engine.d.ts` here, then update
this file. Do not load network weights yet: see issue #18 in that repository.
