# prompt_engineering_project
update daily income and outcome as doing in this project and must push-into git at finally to add your updates in this github then everyone can see!! so update it.
# use this prompt for push in git
You are helping me upload my existing **SkillGap** project folder to our team's GitHub repository.

## GitHub Repository

```text
https://github.com/kalaikannan0181/prompt_engineering_project.git
```

## Task

I already have the SkillGap project folder on my computer.

I want to push/upload this existing project into the above GitHub repository **without deleting, overwriting, or damaging existing team members' work**.

### Before doing anything

1. Inspect the current project folder.
2. Check whether Git is already initialized.
3. Check the current Git remote.
4. Check the current branch.
5. Check the repository status.
6. Check whether there are existing uncommitted changes.
7. Do NOT reset, force-push, delete branches, or overwrite existing work.
8. Do NOT use `git push --force`.

### Repository

Use:

```bash
git remote -v
```

The expected remote is:

```text
https://github.com/kalaikannan0181/prompt_engineering_project.git
```

If no remote exists, add it:

```bash
git remote add origin https://github.com/kalaikannan0181/prompt_engineering_project.git
```

If an incorrect `origin` already exists, do NOT immediately replace it. Show me the existing remote first and explain what needs to be changed.

### Check Git status

Run:

```bash
git status
git branch
git remote -v
```

If the project is not initialized:

```bash
git init
```

Then configure the repository safely.

### Important files to ignore

Before committing, make sure sensitive/unnecessary files are not uploaded.

Do NOT commit:

```text
.env
.env.local
.env.*.local
node_modules/
dist/
build/
__pycache__/
*.pyc
.vscode/
.idea/
```

Create or update `.gitignore` if necessary.

Never upload:

```text
GROQ_API_KEY
SERPER_API_KEY
passwords
tokens
secret keys
```

If API keys exist in `.env`, keep them local.

Create `.env.example` with placeholder values if appropriate.

Example:

```text
GROQ_API_KEY=your_groq_api_key
SERPER_API_KEY=your_serper_api_key
```

### Check existing team work

Before committing, run:

```bash
git status
git log --oneline -5
```

Do not remove or modify existing files belonging to other team members.

Only add my SkillGap changes.

### Stage the changes

Use:

```bash
git add .
```

Then inspect exactly what will be committed:

```bash
git status
git diff --cached
```

If sensitive files or unrelated files are staged, remove them from staging before continuing.

### Commit

Use this commit message:

```text
Add SkillGap onboarding and home page
```

Command:

```bash
git commit -m "Add SkillGap onboarding and home page"
```

### Before pushing

First fetch the latest remote changes:

```bash
git fetch origin
```

Check the current branch:

```bash
git branch --show-current
```

If the remote branch contains newer changes, do NOT overwrite them.

Safely integrate the remote changes using the appropriate method, preferably:

```bash
git pull --rebase origin <branch-name>
```

If conflicts occur:

1. Stop.
2. Show me the conflicting files.
3. Do not automatically delete or choose another person's code.
4. Ask me before resolving important conflicts.

### Push

After everything is clean and synchronized:

```bash
git push origin <branch-name>
```

Do NOT use:

```bash
git push --force
```

### Final verification

After pushing, run:

```bash
git status
git log --oneline -3
git remote -v
```

Confirm that:

* My SkillGap changes were committed.
* Existing team work was preserved.
* No API keys/secrets were committed.
* The push succeeded.
* The correct GitHub repository was used.

## Important Safety Rule

**Never force-push. Never reset the repository. Never delete existing team work. Never overwrite another member's changes.**

If Git reports a conflict, authentication problem, rejected push, unrelated histories, or any situation where continuing could risk existing work, stop and explain the issue instead of guessing.
