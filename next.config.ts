const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "res.cloudinary.com",
                pathname: "/vnnoamwe/**",
            },
        ],
    },
};

export default nextConfig;
