import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import envConfig from "./config/env.js";

import fs from "node:fs";
import os from "node:os";

const stats = fs.statfsSync(os.tmpdir());
const freeMB = (stats.bavail * stats.bsize) / 1024 / 1024;
console.log(`Free /tmp space: ${freeMB.toFixed(0)} MB`);

// function startMemorySimulator(): void {
//         // if (process.env.SIMULATE_512MB !== "true") return;

//         const LIMIT_BYTES = 512 * 1024 * 1024;
//         const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
//         let lastLogAt = 0;

//         console.log("🧪 512 MB memory limit simulator enabled");

//         setInterval(() => {
//                 const mem = process.memoryUsage();
//                 const now = Date.now();

//                 if (mem.rss >= LIMIT_BYTES) {
//                         console.error(
//                                 `💥 [OOM] Exceeded 512 MB limit! Total(RSS): ${mb(mem.rss)} | Heap(B1): ${mb(mem.heapUsed)} | Buffers(B2): ${mb(mem.arrayBuffers)}`
//                         );
//                         process.exit(137);
//                 }

//                 if (now - lastLogAt >= 2000) {
//                         lastLogAt = now;
//                         console.log(
//                                 `[MEM] Total(RSS): ${mb(mem.rss)} | Heap(B1): ${mb(mem.heapUsed)} | Buffers(B2): ${mb(mem.arrayBuffers)}`
//                         );
//                 }
//         }, 500).unref();
// }

async function bootstrap(): Promise<void> {
        // startMemorySimulator();


        // Start HTTP server
        connectDatabase().then(() => {
                app.listen(envConfig.PORT, () => {
                        console.log(`🚀 Server running on http://localhost:${envConfig.PORT}`);
                        // console.log(`📦 Environment: ${env.ccc}`);
                });
        }).catch((error) => {
                throw error
        });
}

bootstrap().catch((error) => {
        console.error("❌ Failed to start server:", error);
        process.exit(1);
});
