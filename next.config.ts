import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Autorise ton PC et ton téléphone pour le dev
  allowedDevOrigins: [
    "http://192.168.2.142:3000", // ton téléphone
    "http://localhost:3000"       // ton PC
  ],
};

export default nextConfig;