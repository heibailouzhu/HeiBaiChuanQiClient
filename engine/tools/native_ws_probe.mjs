// Node 原生 WebSocket 对照探针 (复现上一轮 Incorrect hash 报错)
const ws = new WebSocket("ws://127.0.0.1:9001");
ws.binaryType = "arraybuffer";
ws.onopen = () => { console.log("native open"); ws.send(new Uint8Array([0xff, 0xff, 0x0f, 0xca])); };
ws.onmessage = e => { console.log("native msg", Buffer.from(e.data).toString("hex")); ws.close(); };
ws.onerror = e => console.log("native error", e.message || e.type);
ws.onclose = e => console.log("native close", e.code);
setTimeout(() => process.exit(0), 4000);
