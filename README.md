# namxs-website

My portfolio: systems projects in C++, and a chess engine you can play in the browser.

![The site's name, logo and tagline](frontend/public/og.png)

## What is in it

- **Chess:** my C++ engine, [chess-nn-eval](https://github.com/namxs-dev/chess-nn-eval), compiled to WebAssembly and running in a Web Worker. It shows its search live and has a benchmark you can run on your own machine.
- **Projects:** the chess engine, a Raft key-value store, a relational database engine and my homelab, each with a diagram you can explore. Every number says how it was measured.
- **No trackers, cookies or third-party requests.**

## Run it

Node.js 22.12 or newer.

```sh
cd frontend
npm ci
npm run dev
```

The stack, code layout and other commands are in [frontend/README.md](frontend/README.md).

## License

[MIT](LICENSE)
