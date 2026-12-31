import { execFileSync } from "node:child_process";
import fs from "node:fs";

const forbiddenTrackedPathPatterns = [
  /(^|\/)node_modules(\/|$)/,
  /(^|\/)dist(\/|$)/,
  /(^|\/)build(\/|$)/,
  /(^|\/)\.idea(\/|$)/,
  /(^|\/)\.gradle(\/|$)/,
  /(^|\/)DerivedData(\/|$)/,
  /(^|\/)coverage(\/|$)/,
  /(^|\/)\.codex(\/|$)/,
  /(^|\/)AGENTS\.md$/,
  /(^|\/)local\.properties$/,
  /(^|\/)\.env(\.local)?$/,
  /对话记录/,
  /\.(zip|apk|aab|xcarchive|log)$/i
];

const secretPatterns = [
  /sk-[A-Za-z0-9_-]{20,}/,
  // A blank assignment on the next line is another setting, not a wrapped key.
  /\b(?:DASHSCOPE_API_KEY|QWEN_API_KEY)\s*=(?![ \t]*\r?\n[ \t]*[A-Za-z_]\w*[ \t]*=[ \t]*\r?$)\s*["']?[A-Za-z0-9_-]{16,}/m,
  /\b(?:password|secret)\s*[:=]\s*["'][^"']{8,}["']/i,
  /BEGIN (?:RSA|OPENSSH|PRIVATE) KEY/
];

const ref = process.argv[2];
const secretHits = [];
const unreadable = [];

function git(args, options = {}) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024, ...options });
}

function inspect(file, content) {
  for (const pattern of secretPatterns) {
    if (pattern.test(content)) {
      secretHits.push(`${JSON.stringify(file)} -> ${pattern}`);
    }
  }
}

function inspectBatch(batch, bytes) {
  // Only object IDs go over the line-based protocol. Contents can include arbitrary bytes.
  try {
    const data = git(["cat-file", "--batch"], {
      input: batch.map(({ oid }) => oid + "\n").join(""),
      encoding: null,
      maxBuffer: bytes + batch.length * 128
    });
    let offset = 0;
    for (const { file, oid, size } of batch) {
      const header = `${oid} blob ${size}\n`;
      const start = offset + header.length;
      const end = start + size;
      if (data.toString("ascii", offset, start) !== header || data[end] !== 10) {
        throw new Error("Incomplete Git blob");
      }
      inspect(file, data.toString("utf8", start, end));
      offset = end + 1;
    }
  } catch {
    // Do not print errors that may carry a partial stdout buffer with repository contents.
    for (const { file } of batch) unreadable.push(file);
  }
}

function inspectTree(ref) {
  const tree = git(["rev-parse", "--verify", "--end-of-options", `${ref}^{tree}`]).trim();
  const records = git(["ls-tree", "-r", "-l", "-z", tree]).split("\0").filter(Boolean);
  const files = [];
  let batch = [];
  let bytes = 0;
  for (const record of records) {
    const tab = record.indexOf("\t");
    const [mode, type, oid, length] = record.slice(0, tab).split(/ +/);
    const file = record.slice(tab + 1);
    files.push(file);
    const size = Number(length);
    if (tab < 0 || !mode.startsWith("100") || type !== "blob" || !Number.isSafeInteger(size)) {
      unreadable.push(file);
      continue;
    }
    if (batch.length && (bytes + size > 8 * 1024 * 1024 || batch.length >= 512)) {
      inspectBatch(batch, bytes);
      batch = [];
      bytes = 0;
    }
    batch.push({ file, oid, size });
    bytes += size;
  }
  if (batch.length) inspectBatch(batch, bytes);
  return files;
}

function inspectWorkingTree() {
  // NUL framing keeps Git from quoting Unicode paths and preserves whitespace.
  const files = git(["ls-files", "-z"]).split("\0").filter(Boolean);
  for (const file of files) {
    try {
      if (!fs.lstatSync(file).isFile()) throw new Error("Expected a regular file");
      inspect(file, fs.readFileSync(file, "utf8"));
    } catch {
      unreadable.push(file);
    }
  }
  return files;
}

const trackedFiles = ref ? inspectTree(ref) : inspectWorkingTree();
const badPaths = trackedFiles.filter((file) => forbiddenTrackedPathPatterns.some((pattern) => pattern.test(file)));

if (badPaths.length > 0 || secretHits.length > 0 || unreadable.length > 0) {
  console.error("Repository hygiene check failed.");
  if (unreadable.length > 0) {
    console.error("Could not inspect these tracked files:");
    for (const file of unreadable) {
      console.error(`- ${JSON.stringify(file)}`);
    }
  }
  if (badPaths.length > 0) {
    console.error("Forbidden tracked files:");
    for (const file of badPaths) {
      console.error(`- ${JSON.stringify(file)}`);
    }
  }
  if (secretHits.length > 0) {
    console.error("Potential secret hits:");
    for (const hit of secretHits) {
      console.error(`- ${hit}`);
    }
  }
  process.exit(1);
}

console.log("Repository hygiene check passed.");
console.log(`- Target checked: ${ref ?? "working tree tracked files"}`);
console.log(`- Tracked files checked: ${trackedFiles.length}`);
console.log("- No tracked secrets, local configs, IDE files, build outputs, archives, logs, or conversation records found.");
