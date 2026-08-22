# RoEmo Experiment Platform

## 1. Setup

Need Python3 and Flask:

```bash
pip3 install flask
```

or install the requirement.txt

## 2. Project Directory

```
RoEmo_Exp/
  app.py
  README.md
  templates/
    index.html
  static/
    script.js
    style.css
  baseline/     # baseline videos
    bl1_colorbars.mp4
    ...
  emotion/     # emotion videos     
    v01_fear_hannibal.mp4
    ...
  data/
  roemo_video_list.xlsx # videos used in the experiment             
```

## 3. Run the app

```bash
cd RoEmo_Exp_Platform
python3 app.py
```

Then open **http://localhost:5000** in your browser. When you start the app it also prints how many baseline/main videos it found, so you can sanity-check before running a real participant.

## 4. How trials are randomized

- All 18 main videos are shown once each, in a random order.
- Each of the 6 baseline videos is used exactly 3 times (18 trials / 6
  baseline videos), randomly paired with the main videos. This keeps
  baseline exposure balanced across the session. If you'd rather have
  baseline videos picked completely at random (with repeats allowed
  unevenly), let me know and I can change this in one line.

## 5. Where the data goes

Each completed session is saved to `data/<participant>_<timestamp>.csv`
(one row per trial) plus a matching `.json` with the raw payload, inside
the `RoEmo_Exp_Platform/data/` folder. 

Columns: participant, trial_number,
baseline_video, main_video, emotion_label, arousal, valence, dominance,
predictability, familiarity, trial_start_time, trial_end_time.

## 6. About the rating guidance icons

The sliders show simple original icon sets (not the copyrighted
Self-Assessment Manikin/SAM images) as a visual guide for each scale. If
you have a license to use real SAM pictograms, you can swap them in by
editing the `SCALES` array in `static/script.js` and pointing `icons` at
image files instead of inline SVGs.
