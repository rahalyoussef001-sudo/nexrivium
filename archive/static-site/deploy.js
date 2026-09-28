const ftp = require("basic-ftp");
const path = require("path");
const fs = require("fs");

async function deploy() {
    const host = process.env.FTP_SERVER;
    const user = process.env.FTP_USERNAME;
    const password = process.env.FTP_PASSWORD;

    if (!host || !user || !password) {
        console.error("❌ Deployment error: Missing required environment variables (FTP_SERVER, FTP_USERNAME, FTP_PASSWORD).");
        process.exit(1);
    }

    const client = new ftp.Client();
    client.ftp.verbose = true;

    // Files and folders to exclude from FTP upload
    const EXCLUDED_ITEMS = new Set([
        ".git",
        ".github",
        ".agents",
        "node_modules",
        "site",
        "graphify-out",
        "deploy.js",
        "package.json",
        "package-lock.json",
        ".gitignore",
        "cluster-plan.json",
        "cluster-plan.md",
        "gaming07_release.zip",
        "cpanel_deploy_key",
        "cpanel_deploy_key.pub"
    ]);

    try {
        console.log(`Connecting to FTP server: ${host}`);
        await client.access({
            host,
            user,
            password,
            secure: false // plain FTP to bypass cPanel secure TLS connection blocks
        });

        console.log("Connected successfully! Starting sequential upload...");

        // Target directory on cPanel
        await client.ensureDir("public_html");

        // Recursive sequential uploader
        async function uploadDir(localDirPath, remoteDirPath) {
            await client.ensureDir(remoteDirPath);
            const items = fs.readdirSync(localDirPath);

            for (const item of items) {
                if (EXCLUDED_ITEMS.has(item)) {
                    continue;
                }

                const localPath = path.join(localDirPath, item);
                const remotePath = `${remoteDirPath}/${item}`;
                const stat = fs.statSync(localPath);

                if (stat.isDirectory()) {
                    await uploadDir(localPath, remotePath);
                } else {
                    console.log(`Uploading: ${localPath} --> ${remotePath}`);
                    await client.uploadFrom(localPath, remotePath);
                }
            }
        }

        await uploadDir(".", "public_html");
        console.log("🎉 All files synced successfully to cPanel!");
    } catch (err) {
        console.error("❌ Deployment failed:", err);
        process.exit(1);
    } finally {
        client.close();
    }
}

deploy();
