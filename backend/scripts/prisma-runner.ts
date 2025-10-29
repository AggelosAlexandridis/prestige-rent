import dotenv from "dotenv";
import path from "path";
import { execSync } from "child_process";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const args = process.argv.slice(2).join(" ");
execSync(`pnpm exec prisma ${args}`, { stdio: "inherit" });
