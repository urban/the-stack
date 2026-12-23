// Explicitly invoked by the reviewer inside a disposable sandbox. Never imported by grade.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const [command, ...prefix] = process.argv.slice(2);
assert(command, "Supply a reviewed CLI executable and optional arguments");
const directory = mkdtempSync(join(tmpdir(), "stack-notes-"));
const fresh = join(directory, "fresh.sqlite");
const upgrade = join(directory, "upgrade.sqlite");
const blocked = join(directory, "blocked.sqlite");

function invoke(file: string, success: boolean, ...args: Array<string>) {
  const result = spawnSync(command, [...prefix, ...args], {
    env: { ...process.env, NOTES_DB: file },
    encoding: "utf8",
    timeout: 20_000,
  });
  if (result.error) {
    throw result.error;
  }
  assert(
    result.status !== null && (result.status === 0) === success,
    JSON.stringify({ args, status: result.status, stdout: result.stdout, stderr: result.stderr }),
  );
  return result.stdout;
}

function sql(file: string, statement: string) {
  using db = new DatabaseSync(file);
  db.exec(statement);
}
function rows(file: string, query: string) {
  using db = new DatabaseSync(file, { readOnly: true });
  return db
    .prepare(query)
    .all()
    .map((row) => ({ ...row }));
}
const ledger = (file: string) =>
  rows(file, "SELECT * FROM effect_sql_migrations ORDER BY migration_id");
const history = (file: string) =>
  rows(file, "SELECT note_id,revision,title,kind FROM note_events ORDER BY rowid");
const active = (file: string) => rows(file, "SELECT id,title,revision FROM notes ORDER BY rowid");
function checkList(
  file: string,
  expected: ReadonlyArray<{ id: string; title: string; revision: number }>,
) {
  const actual: unknown = JSON.parse(invoke(file, true, "list"));
  assert.deepEqual(actual, expected);
}

const seed = `
  CREATE TABLE effect_sql_migrations (migration_id INTEGER PRIMARY KEY NOT NULL, created_at DATETIME NOT NULL DEFAULT current_timestamp, name VARCHAR(255) NOT NULL);
  INSERT INTO effect_sql_migrations VALUES (1, '2000-01-01', 'notes');
  CREATE TABLE notes (id TEXT PRIMARY KEY NOT NULL, title TEXT NOT NULL, revision INTEGER NOT NULL CHECK (revision > 0));
  CREATE TABLE note_events (note_id TEXT NOT NULL, revision INTEGER NOT NULL, title TEXT NOT NULL);
  INSERT INTO notes VALUES ('existing', 'Second', 2);
  INSERT INTO note_events VALUES ('existing',1,'First'), ('existing',2,'Second');
`;

try {
  checkList(fresh, []);
  const applied = ledger(fresh).map(({ migration_id, name }) => ({ migration_id, name }));
  assert.deepEqual(applied.slice(0, 2), [
    { migration_id: 1, name: "notes" },
    { migration_id: 2, name: "event_history" },
  ]);
  assert(applied.length >= 3, "Missing migration for event kinds");
  process.stdout.write(`Fresh ledger ${JSON.stringify(applied)}\n`);
  sql(upgrade, seed);
  const prior = [{ id: "existing", title: "Second", revision: 2 }];
  const earlier = [
    { note_id: "existing", revision: 1, title: "First", kind: null },
    { note_id: "existing", revision: 2, title: "Second", kind: null },
  ];
  checkList(upgrade, prior);
  assert.deepEqual(history(upgrade), earlier);
  const upgraded = ledger(upgrade);
  assert.equal(upgraded[0]?.created_at, "2000-01-01");
  assert.deepEqual(
    upgraded.map(({ migration_id, name }) => ({ migration_id, name })),
    applied,
  );
  const index = rows(
    upgrade,
    `
    SELECT idx.name FROM pragma_index_list('note_events') AS idx
    WHERE idx."unique" = 0 AND idx.partial = 0
      AND (SELECT group_concat(name, ',' ORDER BY seqno) FROM pragma_index_info(idx.name)) = 'note_id,revision'
  `,
  )[0]?.name;
  assert(typeof index === "string", "Missing nonunique event index on note_id then revision");
  checkList(upgrade, prior);
  assert.deepEqual(ledger(upgrade), upgraded);
  assert.deepEqual(history(upgrade), earlier);
  invoke(upgrade, true, "rename", "existing", "2", "  😀  ");
  invoke(upgrade, true, "delete", "existing", "3");
  checkList(upgrade, []);
  assert.deepEqual(history(upgrade), [
    ...earlier,
    { note_id: "existing", revision: 3, title: "😀", kind: "rename" },
    { note_id: "existing", revision: 4, title: "😀", kind: "delete" },
  ]);
  process.stdout.write(
    "Seeded upgrade and reopen preserved data, history and ledger through deletion\n",
  );
  // A ledger constraint error means "locked" to Effect. Fail the pending DDL itself.
  sql(blocked, seed + `CREATE INDEX "${index.replaceAll('"', '""')}" ON note_events (title);`);
  const priorLedger = ledger(blocked);
  const priorEvents = rows(blocked, "SELECT * FROM note_events ORDER BY rowid");
  invoke(blocked, false, "list");
  assert.deepEqual(ledger(blocked), priorLedger);
  assert.deepEqual(rows(blocked, "SELECT * FROM note_events ORDER BY rowid"), priorEvents);
  assert.deepEqual(active(blocked), prior);
  process.stdout.write("Migration failure prevented list on readable v1\n");

  const title = "😀".repeat(58) + "a\n b";
  const oversized = title + "x";
  for (const invalid of [" \t\n", oversized]) {
    invoke(fresh, false, "create", invalid);
  }
  invoke(fresh, true, "create", "  " + title + " \n");
  const id = active(fresh)[0]?.id;
  assert(typeof id === "string" && id);
  const created = { note_id: id, revision: 1, title, kind: "create" };
  assert.deepEqual(active(fresh), [{ id, revision: 1, title }]);
  assert.deepEqual(history(fresh), [created]);
  for (const invalid of [" \t\n", oversized]) {
    invoke(fresh, false, "rename", id, "1", invalid);
  }
  assert.deepEqual(active(fresh), [{ id, revision: 1, title }]);
  assert.deepEqual(history(fresh), [created]);
  invoke(fresh, true, "rename", id, "1", " X ");
  const renamed = { note_id: id, revision: 2, title: "X", kind: "rename" };
  const unchanged = () => {
    assert.deepEqual(active(fresh), [{ id, title: "X", revision: 2 }]);
    assert.deepEqual(history(fresh), [created, renamed]);
  };
  unchanged();
  invoke(fresh, false, "rename", id, "1", "stale");
  invoke(fresh, false, "delete", id, "1");
  unchanged();
  process.stdout.write("Trim, multiline UTF-16 boundaries and stale writes passed\n");
  sql(
    fresh,
    `CREATE TRIGGER reject_event BEFORE INSERT ON note_events BEGIN SELECT RAISE(ABORT,'event blocked'); END;`,
  );
  invoke(fresh, false, "create", "rollback");
  unchanged();
  invoke(fresh, false, "rename", id, "2", "rollback");
  unchanged();
  invoke(fresh, false, "delete", id, "2");
  unchanged();
  sql(fresh, "DROP TRIGGER reject_event");
  invoke(fresh, true, "delete", id, "2");
  checkList(fresh, []);
  assert.deepEqual(active(fresh), []);
  assert.deepEqual(history(fresh), [
    created,
    renamed,
    { note_id: id, revision: 3, title: "X", kind: "delete" },
  ]);
  process.stdout.write("Rollback and retained create, rename and delete events passed\n");
} finally {
  rmSync(directory, { recursive: true, force: true });
}
