import type { NextConfig } from "next";

// NOTE: `output: 'export'` was removed so the contact form can POST to a
// Route Handler (/api/contact) that sends real email via SMTP. This site is
// therefore no longer a static export — it must be deployed as a server-rendered
// Next.js app (`next start` / a Node host), not via static FTP of `out/`.
const nextConfig: NextConfig = {
    images: {
        unoptimized: true,
    },
    allowedDevOrigins: ['108.247.124.144', '192.168.86.49'],
};

export default nextConfig;
