# Family Tree Generator

Simple Flask app that stores family members in a SQLite database and renders a tree using D3.js.

Quick start

1. Create and activate a virtual environment (optional but recommended):

```bash
python3 -m venv .venv
source .venv/bin/activate
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Run the app:

```bash
python app.py
```

4. Open http://127.0.0.1:5000 in your browser.

Preparing to push to GitHub

1. Initialize git, add files, commit:

```bash
git init
git add .
git commit -m "Initial commit: make family tree app runnable"
```

2. Create a repository on GitHub and add a remote, then push:

```bash
git remote add origin git@github.com:YOUR_USER/YOUR_REPO.git
git branch -M main
git push -u origin main
```

If you prefer HTTPS, use the HTTPS remote URL and provide credentials when prompted.
