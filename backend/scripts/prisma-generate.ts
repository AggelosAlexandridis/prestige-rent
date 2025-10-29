import dotenv from "dotenv";
import path from "path";
import { execSync } from "child_process";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

execSync("pnpm exec prisma generate --schema=prisma/schema.prisma", { stdio: "inherit" });
