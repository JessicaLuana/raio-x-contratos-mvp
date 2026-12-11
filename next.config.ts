import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // unpdf/pdfjs rodam no Node; evita empacotar no bundle serverless
  serverExternalPackages: ["unpdf"],
};

export default nextConfig;
