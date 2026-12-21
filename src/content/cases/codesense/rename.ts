/** Real output from CodeSense's rename tool, shortened to one change from each file. */
export const renameDiff = [
  { file: "backend/app/core/rate_limit.py", edits: 3, removed: "def client_ip(request: Request) -> str:", added: "def visitor_ip(request: Request) -> str:" },
  { file: "backend/app/demo/guests.py", edits: 3, removed: "from app.core.rate_limit import client_ip", added: "from app.core.rate_limit import visitor_ip" },
  { file: "backend/tests/test_usage_and_health.py", edits: 4, removed: "from app.core.rate_limit import client_ip, login_key", added: "from app.core.rate_limit import visitor_ip, login_key" },
];

export const renameEdits = renameDiff.reduce((sum, change) => sum + change.edits, 0);
