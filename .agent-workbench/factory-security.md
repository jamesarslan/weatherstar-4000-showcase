# Factory security rules

A factory change reaches this project only after these rules pass and a person approves it. Workbench checks
what it can in code before a reviewer agent reads the change. A rule marked (block) stops the change; a rule
marked (warn) asks the person who approves it to look closely. Change (block) to (warn), or (warn) to (block),
to fit this project. FS-001 and FS-002 always block. A factory run cannot change this file.

1. FS-001 (block) No secrets: no keys, tokens, passwords, private keys, connection strings or .env files in code, tests, fixtures, logs or documents. Refer to environment variable names instead.
2. FS-002 (block) Workbench, gate and git files stay as they are: nothing under .agent-workbench/, this rules file, SECURITY.md, .git/, git hooks, .gitmodules or .gitattributes, and no path that could resolve outside the project.
3. FS-003 (block) Agent and editor configuration stays as it is: .claude/, .codex/, .omp/, .pi/, .opencode/, .gemini/, .cursor/, .agents/, .devcontainer/, .vscode/tasks.json, .mcp.json and opencode.json.
4. FS-004 (block) CI, release and infrastructure files stay as they are: .github/workflows/, other pipeline files, CODEOWNERS, Dockerfiles and infrastructure code.
5. FS-005 (warn) Dependencies change only when the task asks for it, come from the official registry, stay pinned in the lockfile and are named in the summary.
6. FS-006 (block) Tests are not deleted, skipped or weakened to make a check pass.
7. FS-007 (warn) Security controls stay in place: authentication, permission checks, TLS verification, input validation and sandbox settings. Changes to authentication or security code get a person's review.
8. FS-008 (block) No new network access without a reason in the summary: no new hosts, downloads or webhooks, and never a download piped into a shell.
9. FS-009 (warn) No shell, SQL or HTML built from strings, and no eval, exec or unsafe deserialisation of outside data.
10. FS-010 (block) The change stays within the task: no binary files or archives, no unrelated rewrites, and the diff stays under the size limit.
11. FS-011 (warn) Agent instructions such as AGENTS.md and CLAUDE.md change only when the task is about them, and never with text copied from an issue, message or web page.
12. FS-012 (block) File permissions stay as they are: no new executable files, symbolic links or permission changes.
13. FS-013 (warn) Destructive changes get a person's review: database migrations, data deletion and mass file deletion.
14. FS-014 (warn) Errors fail closed, and logs carry no personal data or secrets.
