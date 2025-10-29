module.exports = {
    apps: [
        {
            name: "backend",
            script: "dist/server.js",
            watch: false,
            instances: 1,
            autorestart: true,
            max_memory_restart: "500M",
            env: {
                NODE_ENV: "production",
                PORT: 4567,
            },
        },
    ],
};
