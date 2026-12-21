import { createHash } from "node:crypto";
import fs, { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ok, strictEqual } from "node:assert/strict";
import inventory from "./preview-inventory.json" with { type: "json" };

export function verifyExport(root) {
  const pending = new Set(Object.keys(inventory.inputs));
  pending.delete(".amplifyignore");
  function visit(folder, prefix) {
    ok(fs.lstatSync(folder).isDirectory(), "Expected a real directory");
    for (const item of readdirSync(folder)) {
      const name = prefix + item;
      const path = join(folder, item);
      const stat = fs.lstatSync(path);
      if (stat.isDirectory()) {
        ok(
          [...pending].some((p) => p.startsWith(name + "/")),
          "Unexpected directory",
        );
        visit(path, name + "/");
      } else {
        ok(
          stat.isFile() && stat.nlink === 1 && pending.delete(name),
          "Unexpected file or link",
        );
        const bytes = readFileSync(path);
        const id = createHash("sha1")
          .update("blob " + bytes.length + "\0")
          .update(bytes)
          .digest("hex");
        strictEqual(
          id,
          inventory.inputs[name],
          "Changed preview input " + name,
        );
      }
    }
  }
  visit(root, "");
  strictEqual(pending.size, 0, "Missing preview inputs");
}
