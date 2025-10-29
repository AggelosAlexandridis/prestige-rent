import dotenv from "dotenv";
import path from "path";
import { execSync } from "child_process";

// Load environment variables manually
dotenv.config({ path: path.resolve(__dirname, "../.env") });

console.log("✅ Loaded .env for Prisma db push");

try {
    execSync("pnpm exec prisma db push --schema=prisma/schema.prisma", {
        stdio: "inherit",
    });
} catch (err) {
    console.error("❌ Failed to push schema to database");
    process.exit(1);
}
