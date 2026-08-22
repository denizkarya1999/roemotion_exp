# RoEmo Experiment Platform

## 1. Set up the project

### Step 1: Install Dependency

Need Python3 and Flask:

```bash
pip3 install flask
```
or install the requirement.txt

### Step 2: Download 2 video folders to the project directory

- **baseline** (baseline videos): https://drive.google.com/drive/u/0/folders/1Is7a9dDQXhR3dHssEbl8IRQCqxlQ7I10
- **emotion** (emotion videos): https://drive.google.com/drive/u/0/folders/1z0erd_B68YaWhtqlbaCCz_cEzgrHNpal

and unzip if they are zipped.

The project directory needs to look like this:

```
RoEmo_Exp/
  app.py
  README.md
  templates/
    index.html
  static/
    script.js
    style.css
  baseline/
    bl1_colorbars.mp4
    ...
  emotion/  
    v01_fear_hannibal.mp4
    ...
  data/
  roemo_video_list.xlsx             
```

### Step 3: Run the app

```bash
cd RoEmo_Exp_Platform
python3 app.py
```

Then open **http://localhost:5000** or the generated link in your browser. 

When you start the app it also prints how many baseline/main videos it found, so you can sanity-check before running a real participant.

## 2. Where the self-assessment data goes

Each completed session is saved to `data/<participant>_<timestamp>.csv`
(one row per trial) plus a matching `.json` with the raw payload, inside
the `roemotion_exp/data/` folder. 

Columns: participant, trial_number,
baseline_video, main_video, emotion_label, arousal, valence, dominance,
predictability, familiarity, trial_start_time, trial_end_time.

## 3. How trials are randomized

- All 18 main videos are shown once each, in a random order.
- Each of the 6 baseline videos is used exactly 3 times (18 trials / 6
  baseline videos), randomly paired with the main videos. This keeps
  baseline exposure balanced across the session. If you'd rather have
  baseline videos picked completely at random (with repeats allowed
  unevenly), let me know and I can change this in one line.

