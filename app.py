import os
import csv
import json
from datetime import datetime
from flask import Flask, render_template, jsonify, request, send_from_directory

# ---------------------------------------------------------------------------
# CONFIG — edit this if your folder is somewhere else, or if the automatic
# baseline/main detection below guesses wrong for your filenames.
# ---------------------------------------------------------------------------
# Videos live in the same folder as this app.py file, split into two
# subfolders: baseline/ and emotion/
VIDEO_FOLDER = os.path.dirname(os.path.abspath(__file__))
BASELINE_FOLDER = os.path.join(VIDEO_FOLDER, "baseline")
EMOTION_FOLDER = os.path.join(VIDEO_FOLDER, "emotion")
VIDEO_EXTENSIONS = (".mp4", ".mov", ".m4v", ".webm")
DATA_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")

os.makedirs(DATA_FOLDER, exist_ok=True)

app = Flask(__name__)


def list_videos_in(folder, prefix):
    """Return sorted 'prefix/filename' paths for video files in `folder`."""
    if not os.path.isdir(folder):
        return []
    files = sorted(
        f for f in os.listdir(folder)
        if f.lower().endswith(VIDEO_EXTENSIONS)
        and os.path.isfile(os.path.join(folder, f))
    )
    return [f"{prefix}/{f}" for f in files]


def get_video_lists():
    """Scan baseline/ and emotion/ subfolders for video files."""
    baseline = list_videos_in(BASELINE_FOLDER, "baseline")
    main = list_videos_in(EMOTION_FOLDER, "emotion")
    return baseline, main


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/init")
def api_init():
    baseline, main = get_video_lists()
    return jsonify({
        "baseline": baseline,
        "main": main,
        "video_folder_found": os.path.isdir(BASELINE_FOLDER) and os.path.isdir(EMOTION_FOLDER),
    })


@app.route("/videos/<path:filename>")
def serve_video(filename):
    # filename comes in as "baseline/xxx.mp4" or "emotion/xxx.mp4"
    return send_from_directory(VIDEO_FOLDER, filename)


@app.route("/api/save", methods=["POST"])
def api_save():
    payload = request.get_json(force=True)
    participant = payload.get("participant", "unknown").strip() or "unknown"
    participant_info = payload.get("participantInfo", {})
    responses = payload.get("responses", [])
    completed = payload.get("completed", True)

    safe_name = "".join(c for c in participant if c.isalnum() or c in ("-", "_")) or "unknown"
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    status_tag = "" if completed else "_INCOMPLETE"
    filename = f"{safe_name}_{timestamp}{status_tag}.csv"
    filepath = os.path.join(DATA_FOLDER, filename)

    fieldnames = [
        "participant", "gender", "age", "health_condition", "substance_use_within_1hr",
        "substance_use_detail",
        "trial_number", "baseline_video", "main_video",
        "emotion_label", "arousal", "valence", "dominance", "predictability",
        "familiarity", "trial_start_time", "trial_end_time",
    ]

    with open(filepath, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for row in responses:
            row["participant"] = participant
            row["gender"] = participant_info.get("gender", "")
            row["age"] = participant_info.get("age", "")
            row["health_condition"] = participant_info.get("health_condition", "")
            row["substance_use_within_1hr"] = participant_info.get("substance_use_within_1hr", "")
            row["substance_use_detail"] = participant_info.get("substance_use_detail", "")
            writer.writerow({k: row.get(k, "") for k in fieldnames})

    # also keep a raw JSON copy, handy for re-processing later
    with open(filepath.replace(".csv", ".json"), "w") as f:
        json.dump(payload, f, indent=2)

    return jsonify({"status": "ok", "file": filename})


if __name__ == "__main__":
    baseline, main = get_video_lists()
    print(f"Video folder: {VIDEO_FOLDER}")
    print(f"Found {len(baseline)} baseline videos, {len(main)} main videos.")
    if len(baseline) != 6 or len(main) != 18:
        print("WARNING: expected 6 baseline + 18 main videos — check VIDEO_FOLDER "
              "and filenames (baseline files should contain 'baseline').")
    app.run(debug=True, port=5000)
