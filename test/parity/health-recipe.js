// Small repository with one busy, complex directory and two quiet ones.
const branchy = (name, n) => {
  let s = `def ${name}(x):\n`;
  for (let i = 0; i < n; i++) s += `    if x == ${i}:\n        return ${i}\n`;
  return s + "    return -1\n";
};

export const HEALTH_RECIPE = {
  ops: [
    { op: "commit", date: "2026-03-01T10:00:00Z", author: "a1", msg: "start",
      files: { "core/engine.py": branchy("run", 30), "core/util.py": branchy("helper", 2), "ui/view.py": branchy("view", 3), "README.md": 3 } },
    ...Array.from({ length: 8 }, (_, i) => ({
      op: "commit", date: `2026-0${4 + Math.floor(i / 4)}-${10 + i}T10:00:00Z`, author: `a${(i % 4) + 1}`, msg: `engine change ${i}`,
      files: { "core/engine.py": branchy("run", 31 + i), "core/util.py": branchy("helper", 3 + i) },
    })),
    { op: "commit", date: "2026-06-01T10:00:00Z", author: "a1", msg: "view tweak", files: { "ui/view.py": branchy("view", 4) } },
    { op: "commit", date: "2026-06-02T10:00:00Z", author: "a1", msg: "tests", files: { "tests/test_engine.py": "def test_x():\n    assert True\n" } },
  ],
};

