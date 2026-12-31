import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const checker = fileURLToPath(new URL("./check-repository.mjs", import.meta.url));
const sample = "synthetic-test-value-only";
const assignment = `QWEN_API_KEY=${sample}`;

function assertDetected(result) {
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Potential secret hits/);
  assert.doesNotMatch(result.stderr, /Could not inspect/);
  assert.ok(!(result.stdout + result.stderr).includes(sample));
}

function fixture(t, file, contents) {
  const cwd = fs.mkdtempSync(path.join(tmpdir(), "qwen-check-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  git("init", "-q");
  git("config", "core.quotePath", "true");
  fs.mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
  fs.writeFileSync(path.join(cwd, file), contents);
  git("add", "--", file);
  const tree = git("write-tree");
  const check = (...args) => spawnSync(process.execPath, [checker, ...args], { cwd, encoding: "utf8" });
  return { check, tree, cwd, git };
}

test("checks Unicode file contents in both the working tree and a Git tree", (t) => {
  const { check, tree } = fixture(t, "项目 设置.txt", assignment + "\n");
  for (const result of [check(), check(tree)]) {
    assertDetected(result);
    assert.match(result.stderr, /项目 设置\.txt/);
  }
});

test("applies the existing conversation-record policy to unquoted Chinese filenames", (t) => {
  const { check, tree } = fixture(t, "对话记录示例.md", "synthetic text");
  for (const result of [check(), check(tree)]) {
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Forbidden tracked files/);
    assert.match(result.stderr, /对话记录示例\.md/);
  }
});

test("reports incomplete reads and checks the selected tree independently", (t) => {
  const file = "说明.md";
  const { check, tree, cwd } = fixture(t, file, "ordinary text");
  assert.equal(check().status, 0);
  fs.renameSync(path.join(cwd, file), path.join(cwd, "renamed.md"));
  const missing = check();
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /Could not inspect/);
  assert.match(missing.stderr, /说明\.md/);
  assert.equal(check(tree).status, 0);
});

test("checks the example configuration without flagging its empty keys", (t) => {
  const file = "apps/server/.env.example";
  const { check, tree, cwd, git } = fixture(t, file, "QWEN_API_KEY=\r\nDASHSCOPE_API_KEY=\r\n");
  assert.equal(check().status, 0);
  assert.equal(check(tree).status, 0);
  fs.writeFileSync(path.join(cwd, file), "QWEN_API_KEY= \n  DASHSCOPE_API_KEY =  ");
  assert.equal(check().status, 0);
  fs.writeFileSync(path.join(cwd, file), `QWEN_API_KEY=\nDASHSCOPE_API_KEY=${sample}\n`);
  assertDetected(check());
  fs.writeFileSync(path.join(cwd, file), `DASHSCOPE_API_KEY=\n${assignment}\n`);
  git("add", "--", file);
  for (const result of [check(), check(git("write-tree"))]) {
    assertDetected(result);
    assert.match(result.stderr, /apps\/server\/\.env\.example/);
  }
  assert.equal(check(tree).status, 0);
});

test("checks a key wrapped onto the next line in source code", (t) => {
  const { check, tree } = fixture(t, "config.js", `const DASHSCOPE_API_KEY =\n  "${sample}";`);
  for (const result of [check(), check(tree)]) assertDetected(result);
});

test("keeps byte boundaries across empty, binary and multibyte Git blobs", (t) => {
  const { check, cwd, git } = fixture(t, "a.txt", "");
  fs.writeFileSync(path.join(cwd, "b.bin"), Buffer.from([255, 0, 10, 128]));
  fs.writeFileSync(path.join(cwd, "c.txt"), "模拟数据\n".repeat(90000));
  fs.writeFileSync(path.join(cwd, "d.txt"), assignment);
  git("add", "--", "b.bin", "c.txt", "d.txt");
  const result = check(git("write-tree"));
  assertDetected(result);
  assert.match(result.stderr, /"d\.txt" ->/);
});
