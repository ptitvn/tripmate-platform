import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const localIps = Object.values(os.networkInterfaces())
  .flatMap(list => list ?? [])
  .filter(iface => iface.family === "IPv4" && !iface.internal)
  .map(iface => iface.address);

/** @type {import('next').NextConfig} */
const config = {
  output: "standalone",
  allowedDevOrigins: ["localhost", "127.0.0.1", ...localIps],
  turbopack: {
    root: path.resolve(__dirname),
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.BACKEND_URL || "http://127.0.0.1:8080"}/api/:path*`,
      },
    ];
  },
};

export default config;
