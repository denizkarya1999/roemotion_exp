# CLAUDE.md

Guidance for Claude Code when working in this repository. The README explains how to get the
videos and how trials are randomized.

## What this is

The RoEmo Experiment Platform: a Flask app that runs an emotion experiment in the browser.
A participant fills in a short form, then each trial plays a baseline video, a main video
and a rating form. The answers are saved on the computer that runs the app.

This repository is a fork of `amelia-ng/roemotion_exp` on GitHub. Work is pushed to the fork
(the `origin` remote), not to the upstream repository.

## Commands

```bash
pip3 install -r requirements.txt   # Flask 3.0.3
python3 app.py                     # then open http://localhost:5000
```

`requirements-lock.txt` lists the exact versions of the environment that was last verified
(made with `pip freeze` on Python 3.14). Its header says how to rebuild that environment in
`.venv`. There are no automated tests. At start, `app.py` prints how many videos it found;
it expects 6 baseline and 18 main videos.

## Where things are

- `app.py`: the whole backend. It lists and serves the videos and saves results.
- `templates/index.html`: the three screens (intro, trial, end).
- `static/script.js`: the rating scales (`SCALES`, `EMOTIONS`), trial order and the save call.
- `data/`: one CSV and one JSON file for each session. `baseline/` and `emotion/`: the videos.

## Things to know before changing code

- **The videos are not in the repository.** `.gitignore` ignores `baseline/*.mp4` and
  `emotion/*.mp4`, and the README links to the download. Only `.mp4` is ignored, although
  `app.py` also accepts `.mov`, `.m4v` and `.webm`. Never commit a video.
- **`.venv/` is not in `.gitignore`**, so it must not be added to a commit. Add files by
  name instead of adding everything.
- **`data/` holds personal data.** A session file has the participant's name, gender, age,
  health condition and substance use. `data/` is not ignored, and one test session is
  committed. Never commit a real session, and ask the user before you delete, move or
  rewrite anything in `data/`.
- **A new rating needs three changes:** the scale in `SCALES`, the response object in the
  `btn-next` handler of `static/script.js`, and `fieldnames` in `app.py`. The `Liking` scale
  is shown today but is not saved. Ask the user before you change the saved columns.
- **Python version.** `.python-version` says 3.7.17, but the lock file was made on Python
  3.14. The lock file describes the environment that was tested.
- **The README is partly out of date.** It calls the folder `RoEmo_Exp`, and its column
  list leaves out the participant columns. Trust `app.py`.
- `app.py` starts Flask with `debug=True`. That suits a lab computer, not a public server.

## Writing style

Upstream subjects are short ("Update README.md", "Update title"). The fork's own commit is
a full imperative sentence: "Add requirements-lock.txt with the exact versions of the tested
environment". Use that style for new work.
