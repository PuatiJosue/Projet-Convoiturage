import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // "standalone" est nécessaire pour l'image Docker (Dockerfile.frontend), mais
  // inutile sur Vercel qui gère lui-même le packaging. On l'active donc uniquement
  // pendant le build Docker via la variable DOCKER_BUILD.
  ...(process.env.DOCKER_BUILD ? { output: "standalone" as const } : {}),
  typescript: { ignoreBuildErrors: true },
  turbopack: {
    root: projectRoot,
  },
};

export default nextConfig;
