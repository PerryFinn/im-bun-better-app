import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { cp, mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { spawnSync } from "bun";
import { join, resolve } from "pathe";

test("Drizzle Kit 使用服务端的相对路径，允许用绝对路径覆盖", async () => {
  // 即使路径解析退化，迁移也只能写入隔离目录中的测试库。
  const root = await mkdtemp(join(tmpdir(), "im-bun-db-"));
  const dbDir = join(root, "packages/db");
  const serverDir = join(root, "apps/server");
  try {
    await mkdir(serverDir, { recursive: true });
    await mkdir(dbDir, { recursive: true });
    await writeFile(join(serverDir, ".env"), "DB_FILE_NAME=./test.db");
    const files = ["drizzle.config.ts", "package.json", "src", "db-migrations"];
    await Promise.all(
      files.map((path) =>
        cp(resolve(import.meta.dir, "..", path), join(dbDir, path), {
          recursive: true,
        })
      )
    );
    await symlink(
      resolve(import.meta.dir, "../node_modules"),
      join(dbDir, "node_modules"),
      "junction"
    );

    for (const filename of [undefined, join(root, "override #1.db")]) {
      const result = spawnSync([process.execPath, "run", "db:migrate"], {
        cwd: dbDir,
        env: { ...process.env, DB_FILE_NAME: filename },
      });
      expect(result.exitCode, `${result.stdout}\n${result.stderr}`).toBe(0);
      using db = new Database(filename ?? join(serverDir, "test.db"), {
        readonly: true,
      });
      expect(db.query("SELECT * FROM todo").all()).toEqual([]);
    }
  } finally {
    await rm(root, { force: true, recursive: true });
  }
});
