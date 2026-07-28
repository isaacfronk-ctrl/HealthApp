(() => {
  "use strict";

  const APP_KEY = "liftlog_v2_data";
  const OLD_APP_KEY = "liftlog_data_v1";
  const SCHEMA_VERSION = 4;
  const APP_VERSION = "4.0.0";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clone = value => JSON.parse(JSON.stringify(value));
  const uid = () => (globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  const number = value => Number.isFinite(Number(value)) ? Number(value) : 0;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const escapeHtml = (value = "") => String(value).replace(/[&<>'"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  })[char]);
  const localDate = (date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };
  const localTime = (date = new Date()) => `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  const parseLocalDate = value => {
    if (!value) return new Date();
    const [y, m, d] = value.split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  const formatDate = (value, options = { month: "short", day: "numeric", year: "numeric" }) => parseLocalDate(value).toLocaleDateString(undefined, options);
  const formatCompactDate = value => formatDate(value, { month: "short", day: "numeric" });
  const formatTime = value => {
    if (!value) return "";
    const [h, m] = value.split(":").map(Number);
    const date = new Date(); date.setHours(h, m, 0, 0);
    return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  };
  const formatDuration = seconds => {
    const total = Math.max(0, Math.floor(number(seconds)));
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}` : `${minutes}:${String(secs).padStart(2, "0")}`;
  };
  const formatNumber = value => Math.round(number(value)).toLocaleString();
  const e1rm = (weight, reps) => {
    const w = number(weight), r = number(reps);
    if (!w || !r) return 0;
    return r === 1 ? w : w * (1 + r / 30);
  };
  const hasLoggedReps = set => String(set?.reps ?? "").trim().length > 0;
  const parseTargetReps = value => {
    const match = String(value || "").match(/\d+/);
    return match ? number(match[0]) : 0;
  };
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const DEFAULT_EXERCISES = [
    ["Back Squat", "Lower Body", "Barbell"], ["Front Squat", "Lower Body", "Barbell"], ["Box Squat", "Lower Body", "Barbell"],
    ["Deadlift", "Lower Body", "Barbell"], ["Trap Bar Deadlift", "Lower Body", "Trap Bar"], ["Romanian Deadlift", "Lower Body", "Barbell"],
    ["Good Morning", "Lower Body", "Barbell"], ["Barbell Hip Thrust", "Lower Body", "Barbell"], ["Bulgarian Split Squat", "Lower Body", "Dumbbell"],
    ["Reverse Lunge", "Lower Body", "Dumbbell"], ["Walking Lunge", "Lower Body", "Dumbbell"], ["Step-Up", "Lower Body", "Dumbbell"],
    ["Leg Press", "Lower Body", "Machine"], ["Pendulum Squat", "Lower Body", "Machine"], ["Hack Squat", "Lower Body", "Machine"],
    ["Leg Extension", "Lower Body", "Machine"], ["Seated Hamstring Curl", "Lower Body", "Machine"], ["Lying Hamstring Curl", "Lower Body", "Machine"],
    ["Calf Raise", "Lower Body", "Machine"], ["Nordic Hamstring Curl", "Lower Body", "Bodyweight"],
    ["Bench Press", "Upper Body", "Barbell"], ["Incline Bench Press", "Upper Body", "Barbell"], ["Close-Grip Bench Press", "Upper Body", "Barbell"],
    ["Overhead Press", "Upper Body", "Barbell"], ["Push Press", "Upper Body", "Barbell"], ["Barbell Row", "Upper Body", "Barbell"],
    ["Dumbbell Bench Press", "Upper Body", "Dumbbell"], ["Incline Dumbbell Press", "Upper Body", "Dumbbell"], ["Dumbbell Shoulder Press", "Upper Body", "Dumbbell"],
    ["One-Arm Dumbbell Row", "Upper Body", "Dumbbell"], ["Chest-Supported Row", "Upper Body", "Dumbbell"], ["Lat Pulldown", "Upper Body", "Machine"],
    ["Seated Cable Row", "Upper Body", "Cable"], ["Single-Arm Cable Row", "Upper Body", "Cable"], ["Face Pull", "Upper Body", "Cable"],
    ["Cable Fly", "Upper Body", "Cable"], ["Lateral Raise", "Upper Body", "Dumbbell"], ["Rear Delt Fly", "Upper Body", "Dumbbell"],
    ["Pull-Up", "Upper Body", "Bodyweight"], ["Chin-Up", "Upper Body", "Bodyweight"], ["Dip", "Upper Body", "Bodyweight"],
    ["Push-Up", "Upper Body", "Bodyweight"], ["Barbell Curl", "Upper Body", "Barbell"], ["Dumbbell Curl", "Upper Body", "Dumbbell"],
    ["Hammer Curl", "Upper Body", "Dumbbell"], ["Triceps Pushdown", "Upper Body", "Cable"], ["Skull Crusher", "Upper Body", "Barbell"],
    ["Power Clean", "Olympic / Power", "Barbell"], ["Hang Power Clean", "Olympic / Power", "Barbell"], ["Clean Pull", "Olympic / Power", "Barbell"],
    ["Power Snatch", "Olympic / Power", "Barbell"], ["Hang Power Snatch", "Olympic / Power", "Barbell"], ["Snatch Pull", "Olympic / Power", "Barbell"],
    ["High Pull", "Olympic / Power", "Barbell"], ["Jump Squat", "Olympic / Power", "Barbell"], ["Box Jump", "Olympic / Power", "Bodyweight"],
    ["Broad Jump", "Olympic / Power", "Bodyweight"], ["Kettlebell Swing", "Olympic / Power", "Kettlebell"],
    ["Standing Discus Drill", "Throws", "Discus"], ["South African Discus Drill", "Throws", "Discus"], ["Full Discus Throw", "Throws", "Discus"],
    ["Standing Shot Put", "Throws", "Shot Put"], ["Full Shot Put Throw", "Throws", "Shot Put"], ["Rotational Medicine Ball Throw", "Throws", "Medicine Ball"],
    ["Medicine Ball Scoop Toss", "Throws", "Medicine Ball"], ["Overhead Backward Medicine Ball Throw", "Throws", "Medicine Ball"],
    ["Pallof Press", "Core", "Cable"], ["Cable Chop", "Core", "Cable"], ["Cable Lift", "Core", "Cable"],
    ["Ab Wheel Rollout", "Core", "Ab Wheel"], ["Hanging Leg Raise", "Core", "Bodyweight"], ["Plank", "Core", "Bodyweight"],
    ["Side Plank", "Core", "Bodyweight"], ["Dead Bug", "Core", "Bodyweight"], ["Bird Dog", "Core", "Bodyweight"],
    ["Bike", "Conditioning", "Cardio"], ["Row Erg", "Conditioning", "Cardio"], ["Treadmill", "Conditioning", "Cardio"],
    ["Sled Push", "Conditioning", "Sled"], ["Farmer Carry", "Conditioning", "Dumbbell"], ["Tempo Run", "Conditioning", "Running"],
    ["Hip Mobility", "Mobility / Recovery", "Bodyweight"], ["Thoracic Rotation", "Mobility / Recovery", "Bodyweight"],
    ["Shoulder Mobility", "Mobility / Recovery", "Band"], ["Band External Rotation", "Mobility / Recovery", "Band"],
    ["Foam Rolling", "Mobility / Recovery", "Foam Roller"]
  ];

  const ADDITIONAL_EXERCISES = [
    [
      "Pause Squat",
      "Lower Body",
      "Barbell"
    ],
    [
      "Tempo Squat",
      "Lower Body",
      "Barbell"
    ],
    [
      "Safety Bar Squat",
      "Lower Body",
      "Safety Bar"
    ],
    [
      "Goblet Squat",
      "Lower Body",
      "Dumbbell"
    ],
    [
      "Belt Squat",
      "Lower Body",
      "Machine"
    ],
    [
      "Sumo Deadlift",
      "Lower Body",
      "Barbell"
    ],
    [
      "Single-Leg Romanian Deadlift",
      "Lower Body",
      "Dumbbell"
    ],
    [
      "Stiff-Leg Deadlift",
      "Lower Body",
      "Barbell"
    ],
    [
      "45-Degree Back Extension",
      "Lower Body",
      "Machine"
    ],
    [
      "Reverse Hyperextension",
      "Lower Body",
      "Machine"
    ],
    [
      "Glute Bridge",
      "Lower Body",
      "Barbell"
    ],
    [
      "Cable Pull-Through",
      "Lower Body",
      "Cable"
    ],
    [
      "Front-Foot Elevated Split Squat",
      "Lower Body",
      "Dumbbell"
    ],
    [
      "Forward Lunge",
      "Lower Body",
      "Dumbbell"
    ],
    [
      "Lateral Lunge",
      "Lower Body",
      "Dumbbell"
    ],
    [
      "Cossack Squat",
      "Lower Body",
      "Bodyweight"
    ],
    [
      "Single-Leg Press",
      "Lower Body",
      "Machine"
    ],
    [
      "Smith Machine Squat",
      "Lower Body",
      "Smith Machine"
    ],
    [
      "Single-Leg Extension",
      "Lower Body",
      "Machine"
    ],
    [
      "Standing Hamstring Curl",
      "Lower Body",
      "Machine"
    ],
    [
      "Glute-Ham Raise",
      "Lower Body",
      "Machine"
    ],
    [
      "Standing Calf Raise",
      "Lower Body",
      "Machine"
    ],
    [
      "Seated Calf Raise",
      "Lower Body",
      "Machine"
    ],
    [
      "Tibialis Raise",
      "Lower Body",
      "Bodyweight"
    ],
    [
      "Hip Abduction",
      "Lower Body",
      "Machine"
    ],
    [
      "Hip Adduction",
      "Lower Body",
      "Machine"
    ],
    [
      "Pause Bench Press",
      "Chest",
      "Barbell"
    ],
    [
      "Decline Bench Press",
      "Chest",
      "Barbell"
    ],
    [
      "Spoto Press",
      "Chest",
      "Barbell"
    ],
    [
      "Floor Press",
      "Chest",
      "Barbell"
    ],
    [
      "Smith Machine Bench Press",
      "Chest",
      "Smith Machine"
    ],
    [
      "Smith Machine Incline Press",
      "Chest",
      "Smith Machine"
    ],
    [
      "Decline Dumbbell Press",
      "Chest",
      "Dumbbell"
    ],
    [
      "Dumbbell Floor Press",
      "Chest",
      "Dumbbell"
    ],
    [
      "Neutral-Grip Dumbbell Press",
      "Chest",
      "Dumbbell"
    ],
    [
      "Machine Chest Press",
      "Chest",
      "Machine"
    ],
    [
      "Incline Machine Press",
      "Chest",
      "Machine"
    ],
    [
      "Plate-Loaded Chest Press",
      "Chest",
      "Machine"
    ],
    [
      "Low-to-High Cable Fly",
      "Chest",
      "Cable"
    ],
    [
      "High-to-Low Cable Fly",
      "Chest",
      "Cable"
    ],
    [
      "Pec Deck",
      "Chest",
      "Machine"
    ],
    [
      "Dumbbell Fly",
      "Chest",
      "Dumbbell"
    ],
    [
      "Deficit Push-Up",
      "Chest",
      "Bodyweight"
    ],
    [
      "Weighted Push-Up",
      "Chest",
      "Bodyweight"
    ],
    [
      "Pendlay Row",
      "Back",
      "Barbell"
    ],
    [
      "Meadows Row",
      "Back",
      "Barbell"
    ],
    [
      "T-Bar Row",
      "Back",
      "Machine"
    ],
    [
      "Chest-Supported T-Bar Row",
      "Back",
      "Machine"
    ],
    [
      "Seal Row",
      "Back",
      "Barbell"
    ],
    [
      "Machine High Row",
      "Back",
      "Machine"
    ],
    [
      "Machine Low Row",
      "Back",
      "Machine"
    ],
    [
      "Wide-Grip Cable Row",
      "Back",
      "Cable"
    ],
    [
      "Wide-Grip Lat Pulldown",
      "Back",
      "Machine"
    ],
    [
      "Neutral-Grip Lat Pulldown",
      "Back",
      "Machine"
    ],
    [
      "Single-Arm Lat Pulldown",
      "Back",
      "Cable"
    ],
    [
      "Straight-Arm Pulldown",
      "Back",
      "Cable"
    ],
    [
      "Dumbbell Pullover",
      "Back",
      "Dumbbell"
    ],
    [
      "Machine Pullover",
      "Back",
      "Machine"
    ],
    [
      "Weighted Pull-Up",
      "Back",
      "Bodyweight"
    ],
    [
      "Neutral-Grip Pull-Up",
      "Back",
      "Bodyweight"
    ],
    [
      "Inverted Row",
      "Back",
      "Bodyweight"
    ],
    [
      "Preacher Pull",
      "Back",
      "Cable"
    ],
    [
      "Preacher Pulls",
      "Back",
      "Cable"
    ],
    [
      "Seated Barbell Press",
      "Shoulders",
      "Barbell"
    ],
    [
      "Arnold Press",
      "Shoulders",
      "Dumbbell"
    ],
    [
      "Machine Shoulder Press",
      "Shoulders",
      "Machine"
    ],
    [
      "Landmine Press",
      "Shoulders",
      "Barbell"
    ],
    [
      "Single-Arm Landmine Press",
      "Shoulders",
      "Barbell"
    ],
    [
      "Cable Lateral Raise",
      "Shoulders",
      "Cable"
    ],
    [
      "Machine Lateral Raise",
      "Shoulders",
      "Machine"
    ],
    [
      "Lean-Away Lateral Raise",
      "Shoulders",
      "Cable"
    ],
    [
      "Front Raise",
      "Shoulders",
      "Dumbbell"
    ],
    [
      "Reverse Pec Deck",
      "Shoulders",
      "Machine"
    ],
    [
      "Cable Rear Delt Fly",
      "Shoulders",
      "Cable"
    ],
    [
      "Upright Row",
      "Shoulders",
      "Barbell"
    ],
    [
      "Dumbbell Shrug",
      "Shoulders",
      "Dumbbell"
    ],
    [
      "Barbell Shrug",
      "Shoulders",
      "Barbell"
    ],
    [
      "EZ-Bar Curl",
      "Biceps",
      "EZ Bar"
    ],
    [
      "Alternating Dumbbell Curl",
      "Biceps",
      "Dumbbell"
    ],
    [
      "Incline Dumbbell Curl",
      "Biceps",
      "Dumbbell"
    ],
    [
      "Cross-Body Hammer Curl",
      "Biceps",
      "Dumbbell"
    ],
    [
      "Rope Hammer Curl",
      "Biceps",
      "Cable"
    ],
    [
      "Preacher Curl",
      "Biceps",
      "EZ Bar"
    ],
    [
      "Dumbbell Preacher Curl",
      "Biceps",
      "Dumbbell"
    ],
    [
      "Single-Arm Preacher Curl",
      "Biceps",
      "Dumbbell"
    ],
    [
      "Machine Preacher Curl",
      "Biceps",
      "Machine"
    ],
    [
      "Cable Preacher Curl",
      "Biceps",
      "Cable"
    ],
    [
      "Spider Curl",
      "Biceps",
      "EZ Bar"
    ],
    [
      "Concentration Curl",
      "Biceps",
      "Dumbbell"
    ],
    [
      "Bayesian Cable Curl",
      "Biceps",
      "Cable"
    ],
    [
      "High Cable Curl",
      "Biceps",
      "Cable"
    ],
    [
      "Reverse Curl",
      "Biceps",
      "EZ Bar"
    ],
    [
      "Zottman Curl",
      "Biceps",
      "Dumbbell"
    ],
    [
      "Drag Curl",
      "Biceps",
      "Barbell"
    ],
    [
      "Rope Pushdown",
      "Triceps",
      "Cable"
    ],
    [
      "Reverse-Grip Pushdown",
      "Triceps",
      "Cable"
    ],
    [
      "Single-Arm Pushdown",
      "Triceps",
      "Cable"
    ],
    [
      "Overhead Cable Triceps Extension",
      "Triceps",
      "Cable"
    ],
    [
      "Dumbbell Overhead Triceps Extension",
      "Triceps",
      "Dumbbell"
    ],
    [
      "JM Press",
      "Triceps",
      "Barbell"
    ],
    [
      "Tate Press",
      "Triceps",
      "Dumbbell"
    ],
    [
      "Rolling Dumbbell Triceps Extension",
      "Triceps",
      "Dumbbell"
    ],
    [
      "Triceps Kickback",
      "Triceps",
      "Dumbbell"
    ],
    [
      "Bench Dip",
      "Triceps",
      "Bodyweight"
    ],
    [
      "Close-Grip Push-Up",
      "Triceps",
      "Bodyweight"
    ],
    [
      "Clean High Pull",
      "Olympic / Power",
      "Barbell"
    ],
    [
      "Muscle Clean",
      "Olympic / Power",
      "Barbell"
    ],
    [
      "Clean and Jerk",
      "Olympic / Power",
      "Barbell"
    ],
    [
      "Push Jerk",
      "Olympic / Power",
      "Barbell"
    ],
    [
      "Split Jerk",
      "Olympic / Power",
      "Barbell"
    ],
    [
      "Trap Bar Jump",
      "Olympic / Power",
      "Trap Bar"
    ],
    [
      "Seated Box Jump",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Countermovement Box Jump",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Single-Leg Box Jump",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Lateral Box Jump",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Depth Jump",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Drop Jump",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Depth Drop",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Standing Triple Jump",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Hurdle Hop",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Continuous Hurdle Hop",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Pogo Jump",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Single-Leg Pogo",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Lateral Pogo",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Tuck Jump",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Split Squat Jump",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Skater Jump",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Lateral Bound",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Single-Leg Bound",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Alternating Bound",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Power Skip",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Medicine Ball Chest Pass",
      "Plyometrics",
      "Medicine Ball"
    ],
    [
      "Medicine Ball Overhead Slam",
      "Plyometrics",
      "Medicine Ball"
    ],
    [
      "Plyometric Push-Up",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "Depth Push-Up",
      "Plyometrics",
      "Bodyweight"
    ],
    [
      "10-Yard Sprint",
      "Plyometrics",
      "Running"
    ],
    [
      "20-Yard Sprint",
      "Plyometrics",
      "Running"
    ],
    [
      "Half-Turn Discus Drill",
      "Throws",
      "Discus"
    ],
    [
      "Wheel Drill",
      "Throws",
      "Discus"
    ],
    [
      "Entry Drill",
      "Throws",
      "Discus"
    ],
    [
      "Middle-to-Finish Discus Drill",
      "Throws",
      "Discus"
    ],
    [
      "Non-Reverse Discus Throw",
      "Throws",
      "Discus"
    ],
    [
      "Reverse Discus Throw",
      "Throws",
      "Discus"
    ],
    [
      "Light Discus Throw",
      "Throws",
      "Discus"
    ],
    [
      "Heavy Discus Throw",
      "Throws",
      "Discus"
    ],
    [
      "Discus Line Drill",
      "Throws",
      "Discus"
    ],
    [
      "Discus Release Drill",
      "Throws",
      "Discus"
    ],
    [
      "Power Position Shot Put",
      "Throws",
      "Shot Put"
    ],
    [
      "Half-Turn Shot Put Drill",
      "Throws",
      "Shot Put"
    ],
    [
      "South African Shot Put Drill",
      "Throws",
      "Shot Put"
    ],
    [
      "Rotational Shot Put Drill",
      "Throws",
      "Shot Put"
    ],
    [
      "Glide Shot Put Drill",
      "Throws",
      "Shot Put"
    ],
    [
      "Light Shot Put Throw",
      "Throws",
      "Shot Put"
    ],
    [
      "Heavy Shot Put Throw",
      "Throws",
      "Shot Put"
    ],
    [
      "Step-Behind Medicine Ball Throw",
      "Throws",
      "Medicine Ball"
    ],
    [
      "Shot-Put Medicine Ball Throw",
      "Throws",
      "Medicine Ball"
    ],
    [
      "Underhand Forward Medicine Ball Throw",
      "Throws",
      "Medicine Ball"
    ],
    [
      "Kneeling Rotational Medicine Ball Throw",
      "Throws",
      "Medicine Ball"
    ],
    [
      "Seated Rotational Medicine Ball Throw",
      "Throws",
      "Medicine Ball"
    ],
    [
      "Tall-Kneeling Pallof Press",
      "Core",
      "Cable"
    ],
    [
      "Half-Kneeling Pallof Press",
      "Core",
      "Cable"
    ],
    [
      "Landmine Rotation",
      "Core",
      "Barbell"
    ],
    [
      "Russian Twist",
      "Core",
      "Medicine Ball"
    ],
    [
      "Hanging Knee Raise",
      "Core",
      "Bodyweight"
    ],
    [
      "Reverse Crunch",
      "Core",
      "Bodyweight"
    ],
    [
      "Cable Crunch",
      "Core",
      "Cable"
    ],
    [
      "Decline Sit-Up",
      "Core",
      "Bodyweight"
    ],
    [
      "Copenhagen Plank",
      "Core",
      "Bodyweight"
    ],
    [
      "Suitcase Carry",
      "Core",
      "Dumbbell"
    ],
    [
      "Front Rack Carry",
      "Core",
      "Kettlebell"
    ],
    [
      "Assault Bike",
      "Conditioning",
      "Cardio"
    ],
    [
      "Ski Erg",
      "Conditioning",
      "Cardio"
    ],
    [
      "Incline Treadmill Walk",
      "Conditioning",
      "Cardio"
    ],
    [
      "Sled Drag",
      "Conditioning",
      "Sled"
    ],
    [
      "Backward Sled Drag",
      "Conditioning",
      "Sled"
    ],
    [
      "Hill Sprint",
      "Conditioning",
      "Running"
    ],
    [
      "Jump Rope",
      "Conditioning",
      "Jump Rope"
    ],
    [
      "90/90 Hip Switch",
      "Mobility / Recovery",
      "Bodyweight"
    ],
    [
      "Hip Flexor Stretch",
      "Mobility / Recovery",
      "Bodyweight"
    ],
    [
      "Adductor Rockback",
      "Mobility / Recovery",
      "Bodyweight"
    ],
    [
      "Ankle Mobility",
      "Mobility / Recovery",
      "Bodyweight"
    ],
    [
      "Open Book Rotation",
      "Mobility / Recovery",
      "Bodyweight"
    ],
    [
      "Band Pull-Apart",
      "Mobility / Recovery",
      "Band"
    ],
    [
      "Scapular Push-Up",
      "Mobility / Recovery",
      "Bodyweight"
    ],
    [
      "Easy Recovery Walk",
      "Mobility / Recovery",
      "Walking"
    ]
  ];


  const V4_EXERCISES = [
    ["Hammer Throw", "Throws", "Hammer"], ["Full Hammer Throw", "Throws", "Hammer"], ["Hammer Winds", "Throws", "Hammer"],
    ["Hammer Entry Drill", "Throws", "Hammer"], ["One-Turn Hammer Drill", "Throws", "Hammer"], ["Two-Turn Hammer Drill", "Throws", "Hammer"],
    ["Three-Turn Hammer Drill", "Throws", "Hammer"], ["Hammer Release Drill", "Throws", "Hammer"], ["Heel-Toe Turn Drill", "Throws", "Hammer"],
    ["Weight Throw", "Throws", "Weight"], ["Full Weight Throw", "Throws", "Weight"], ["Weight Throw Winds", "Throws", "Weight"],
    ["One-Turn Weight Drill", "Throws", "Weight"], ["Two-Turn Weight Drill", "Throws", "Weight"], ["Weight Throw Release Drill", "Throws", "Weight"],
    ["Weight Throw Stand Throw", "Throws", "Weight"], ["Hammer Counter Drill", "Throws", "Hammer"], ["Hammer Orbit Drill", "Throws", "Hammer"],
    ["Discus Power Throw", "Throws", "Discus"], ["Shot Put Power Throw", "Throws", "Shot Put"], ["Competition Throws", "Throws", "Mixed"],
    ["Low Box Jump", "Plyometrics", "Bodyweight"], ["High Box Jump", "Plyometrics", "Bodyweight"], ["Depth Drop to Box Jump", "Plyometrics", "Bodyweight"],
    ["Cable Preacher Curl", "Biceps", "Cable"], ["Single-Arm Preacher Curl", "Biceps", "Dumbbell"], ["Spider Curl", "Biceps", "Dumbbell"],
    ["JM Press", "Triceps", "Barbell"], ["Cross-Body Cable Extension", "Triceps", "Cable"], ["Machine Lateral Raise", "Shoulders", "Machine"]
  ];

  function buildExerciseLibrary() {
    const seen = new Set();
    return [...DEFAULT_EXERCISES, ...ADDITIONAL_EXERCISES, ...V4_EXERCISES]
      .filter(([name]) => {
        const key = name.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key); return true;
      })
      .map(([name, category, equipment]) => ({ id: uid(), name, category, equipment, custom: false }));
  }

  function findExerciseByNameIn(exercises, name) {
    return exercises.find(exercise => exercise.name.toLowerCase() === String(name || "").toLowerCase());
  }

  function liftItem(exercises, name, sets, reps, restSeconds, notes = "") {
    return { id: uid(), exerciseId: findExerciseByNameIn(exercises, name)?.id || null, exerciseName: name, sets, reps, restSeconds, notes };
  }

  function createLiftTemplates(exercises) {
    const i = (name, sets, reps, rest, notes = "") => liftItem(exercises, name, sets, reps, rest, notes);
    return [
      { id: uid(), builtIn: true, sessionType: "lift", category: "Strength", modeTags: ["work", "offseason"], name: "Your Bench 5×5 Day", description: "Built around the 5×5 bench work you commonly use, followed by balanced upper-body assistance.", duration: 70, exercises: [
        i("Bench Press", 5, "5", 180, "Use the suggested weight; stop adding load if sets become a struggle"), i("Barbell Row", 4, "8", 105), i("Incline Dumbbell Press", 3, "10", 90), i("Neutral-Grip Lat Pulldown", 3, "10", 75), i("Preacher Pull", 3, "10–15", 60), i("Rope Pushdown", 3, "12–15", 60)
      ]},
      { id: uid(), builtIn: true, sessionType: "lift", category: "Strength", modeTags: ["work", "offseason"], name: "Heavy Lower 3×5", description: "Three hard working sets on the main squat pattern—the setup you use most often—without turning every set into a max.", duration: 65, exercises: [
        i("Back Squat", 3, "5", 210), i("Romanian Deadlift", 3, "8", 150), i("Bulgarian Split Squat", 3, "8", 90, "Each leg"), i("Seated Hamstring Curl", 3, "12", 75), i("Ab Wheel Rollout", 3, "10", 60)
      ]},
      { id: uid(), builtIn: true, sessionType: "lift", category: "Power", modeTags: ["offseason"], name: "Thrower Power Lift", description: "Explosive work first, then strength and rotational support.", duration: 70, exercises: [
        i("Hang Power Clean", 5, "3", 150, "Fast, crisp reps"), i("Front Squat", 4, "5", 180), i("Push Press", 4, "4", 120), i("Chest-Supported Row", 3, "8", 90), i("Landmine Rotation", 3, "8", 60, "Each side")
      ]},
      { id: uid(), builtIn: true, sessionType: "lift", category: "Strength", modeTags: ["inseason"], name: "In-Season Maintenance Lift", description: "Lower-volume strength and power so the weight room supports throwing instead of draining it.", duration: 50, exercises: [
        i("Hang Power Clean", 4, "3", 150), i("Front Squat", 3, "3", 180), i("Bench Press", 3, "4", 150), i("Single-Arm Cable Row", 3, "8", 75, "Each side"), i("Pallof Press", 2, "10", 45, "Each side")
      ]},
      { id: uid(), builtIn: true, sessionType: "lift", category: "Strength", modeTags: ["work"], name: "Construction Week Full Body", description: "A compact full-body session for a physically demanding work week.", duration: 50, exercises: [
        i("Trap Bar Deadlift", 3, "5", 180), i("Dumbbell Bench Press", 3, "8", 90), i("Chest-Supported Row", 3, "8", 90), i("Reverse Lunge", 2, "8", 75, "Each leg"), i("Pallof Press", 2, "10", 45)
      ]},
      { id: uid(), builtIn: true, sessionType: "lift", category: "Strength", modeTags: ["exam"], name: "Exam Week 30-Minute Lift", description: "One lower movement, one press, one pull, and core—done before study time disappears.", duration: 30, exercises: [
        i("Front Squat", 3, "5", 120), i("Bench Press", 3, "5", 120), i("Chest-Supported Row", 3, "8", 75), i("Pallof Press", 2, "10", 45)
      ]},
      { id: uid(), builtIn: true, sessionType: "lift", category: "Strength", modeTags: ["exam", "work"], name: "Condensed Strength 20", description: "A very short maintenance lift for a heavy homework or long-work day.", duration: 20, exercises: [
        i("Trap Bar Deadlift", 3, "3", 105), i("Dumbbell Bench Press", 3, "6", 75), i("Chest-Supported Row", 2, "8", 60)
      ]},
      { id: uid(), builtIn: true, sessionType: "lift", category: "Hypertrophy", modeTags: ["offseason"], name: "Upper Bodybuilding", description: "Chest, back, shoulders, and arms with preacher work.", duration: 70, exercises: [
        i("Incline Dumbbell Press", 4, "8–12", 90), i("Chest-Supported T-Bar Row", 4, "8–12", 90), i("Machine Chest Press", 3, "10–15", 75), i("Neutral-Grip Lat Pulldown", 3, "10–15", 75), i("Cable Lateral Raise", 4, "12–20", 45), i("Machine Preacher Curl", 3, "10–15", 60), i("Rope Pushdown", 3, "10–15", 60)
      ]},
      { id: uid(), builtIn: true, sessionType: "lift", category: "Hypertrophy", modeTags: ["offseason"], name: "Back + Biceps Bodybuilding", description: "Back thickness, lat work, preacher pulls, and curls.", duration: 65, exercises: [
        i("Barbell Row", 4, "6–10", 120), i("Neutral-Grip Lat Pulldown", 4, "8–12", 90), i("Chest-Supported T-Bar Row", 3, "10–12", 90), i("Straight-Arm Pulldown", 3, "12–15", 60), i("Preacher Pull", 3, "10–15", 60), i("Preacher Curl", 3, "8–12", 60), i("Hammer Curl", 3, "10–15", 60)
      ]},
      { id: uid(), builtIn: true, sessionType: "lift", category: "Hypertrophy", modeTags: ["offseason"], name: "Lower Bodybuilding", description: "Quads, hamstrings, glutes, and calves without the fatigue of another maximal strength day.", duration: 65, exercises: [
        i("Hack Squat", 4, "8–12", 120), i("Romanian Deadlift", 4, "8–10", 120), i("Leg Press", 3, "12–15", 90), i("Leg Extension", 3, "12–20", 60), i("Seated Hamstring Curl", 3, "10–15", 60), i("Seated Calf Raise", 4, "10–15", 60)
      ]},
      { id: uid(), builtIn: true, sessionType: "lift", category: "Plyometrics", modeTags: ["offseason"], name: "Thrower Plyometrics", description: "Low-rep jumps and medicine-ball throws with full recovery between efforts.", duration: 45, exercises: [
        i("Box Jump", 5, "3", 90, "Stick the landing"), i("Broad Jump", 4, "3", 90), i("Lateral Bound", 3, "5", 60, "Each side"), i("Plyometric Push-Up", 4, "5", 75), i("Rotational Medicine Ball Throw", 4, "4", 75, "Each side")
      ]},
      { id: uid(), builtIn: true, sessionType: "lift", category: "Recovery", modeTags: ["all"], name: "Recovery + Mobility", description: "Easy movement, hips, thoracic rotation, shoulders, and tissue work.", duration: 30, exercises: [
        i("Bike", 1, "10–15 min", 0, "Easy pace"), i("90/90 Hip Switch", 2, "8", 30), i("Adductor Rockback", 2, "8", 30), i("Open Book Rotation", 2, "8", 30), i("Band Pull-Apart", 2, "15", 30), i("Foam Rolling", 1, "8 min", 0)
      ]}
    ];
  }

  function throwBlock(name, implement, min, max, cue = "", optional = false) {
    return { id: uid(), name, implement, targetMin: min, targetMax: max, cue, optional };
  }

  function createThrowTemplates() {
    return [
      { id: uid(), builtIn: true, sessionType: "throws", category: "Throws", modeTags: ["offseason", "outdoor"], name: "Off-Season Discus Technique", description: "Higher-volume technical practice: entry, middle, and delivery. Most blocks use 4–8 quality attempts instead of gym-style sets and reps.", duration: 70, implement: "Discus", venue: "outdoor", blocks: [
        throwBlock("Entry / line drill", "Discus", 4, 8, "Balanced sweep and patient left side"), throwBlock("South African throws", "Discus", 4, 8, "Build rhythm into the middle"), throwBlock("Non-reverse full throws", "Discus", 4, 8, "Stay grounded through delivery"), throwBlock("Full throws", "Discus", 4, 8, "One cue only; record the best mark")
      ]},
      { id: uid(), builtIn: true, sessionType: "throws", category: "Throws", modeTags: ["offseason", "outdoor"], name: "Off-Season Discus Power", description: "Power-position work, short turns, and a controlled full-throw finish.", duration: 60, implement: "Discus", venue: "outdoor", blocks: [
        throwBlock("Standing power throws", "Discus", 4, 8, "Long arm and finish through the sector"), throwBlock("Middle-to-finish throws", "Discus", 4, 8, "Land balanced and turn the right side"), throwBlock("South African throws", "Discus", 4, 6, "Connect speed without rushing"), throwBlock("Full throws", "Discus", 4, 6, "Quality over quantity")
      ]},
      { id: uid(), builtIn: true, sessionType: "throws", category: "Throws", modeTags: ["work", "outdoor"], name: "Work-Week Discus Short", description: "A 35–45 minute practice for construction weeks when fatigue and time are real constraints.", duration: 40, implement: "Discus", venue: "outdoor", blocks: [
        throwBlock("Standing power throws", "Discus", 4, 6, "Find the finish"), throwBlock("South African throws", "Discus", 4, 6, "Smooth rhythm"), throwBlock("Full throws", "Discus", 4, 6, "Stop when quality drops")
      ]},
      { id: uid(), builtIn: true, sessionType: "throws", category: "Throws", modeTags: ["inseason", "outdoor"], name: "In-Season Discus Quality", description: "Lower-volume practice that protects freshness and emphasizes meet-ready rhythm.", duration: 45, implement: "Discus", venue: "outdoor", blocks: [
        throwBlock("Standing throws", "Discus", 3, 5, "Easy power"), throwBlock("South African throws", "Discus", 3, 5, "Competition rhythm"), throwBlock("Full throws", "Discus", 4, 6, "Finish on a confident throw")
      ]},
      { id: uid(), builtIn: true, sessionType: "throws", category: "Throws", modeTags: ["exam", "outdoor"], name: "Exam Week Throws 25", description: "A short technical touch so exams do not turn into a full week away from the ring.", duration: 25, implement: "Discus", venue: "outdoor", blocks: [
        throwBlock("Standing throws", "Discus", 4, 5, "Relaxed delivery"), throwBlock("South African throws", "Discus", 4, 5, "One technical cue"), throwBlock("Full throws", "Discus", 3, 5, "Leave while movement is sharp")
      ]},
      { id: uid(), builtIn: true, sessionType: "throws", category: "Throws", modeTags: ["offseason", "indoor"], name: "Indoor Weight Throw Technique", description: "Winds, turns, and controlled full throws for indoor season preparation.", duration: 60, implement: "Weight Throw", venue: "indoor", blocks: [
        throwBlock("Weight throw winds", "Weight Throw", 4, 8, "Long orbit and relaxed arms"), throwBlock("One-turn weight drills", "Weight Throw", 4, 8, "Patient entry"), throwBlock("Two-turn weight drills", "Weight Throw", 4, 8, "Accelerate through each turn"), throwBlock("Full weight throws", "Weight Throw", 4, 8, "Balance before speed")
      ]},
      { id: uid(), builtIn: true, sessionType: "throws", category: "Throws", modeTags: ["inseason", "indoor"], name: "Indoor Weight Throw Quality", description: "Meet-season weight practice with lower volume and complete recovery between full throws.", duration: 45, implement: "Weight Throw", venue: "indoor", blocks: [
        throwBlock("Winds and entry", "Weight Throw", 3, 5, "Smooth orbit"), throwBlock("Two-turn throws", "Weight Throw", 3, 5, "Stay centered"), throwBlock("Full weight throws", "Weight Throw", 4, 6, "Competition rhythm")
      ]},
      { id: uid(), builtIn: true, sessionType: "throws", category: "Throws", modeTags: ["offseason", "outdoor"], name: "Hammer Technique Builder", description: "Winds, turns, and full hammer throws tracked attempt by attempt.", duration: 70, implement: "Hammer", venue: "outdoor", blocks: [
        throwBlock("Hammer winds", "Hammer", 4, 8, "Relaxed arms and consistent low point"), throwBlock("One-turn hammer drills", "Hammer", 4, 8, "Heel-toe timing"), throwBlock("Two-turn hammer drills", "Hammer", 4, 8, "Stay connected to the ball"), throwBlock("Full hammer throws", "Hammer", 4, 8, "Build speed gradually")
      ]},
      { id: uid(), builtIn: true, sessionType: "throws", category: "Throws", modeTags: ["inseason", "outdoor"], name: "Hammer Competition Quality", description: "A shorter hammer session for high-quality complete throws.", duration: 50, implement: "Hammer", venue: "outdoor", blocks: [
        throwBlock("Winds + entry", "Hammer", 3, 5, "Set the orbit"), throwBlock("Two-turn throws", "Hammer", 3, 5, "Balanced acceleration"), throwBlock("Full hammer throws", "Hammer", 4, 6, "Competition intent")
      ]},
      { id: uid(), builtIn: true, sessionType: "throws", category: "Throws", modeTags: ["offseason", "outdoor"], name: "Rotational Shot Put Practice", description: "Power position, partial turns, and full rotational throws.", duration: 60, implement: "Shot Put", venue: "outdoor", blocks: [
        throwBlock("Standing power throws", "Shot Put", 4, 8, "Block hard and finish tall"), throwBlock("Half-turn throws", "Shot Put", 4, 8, "Sweep into the middle"), throwBlock("South African throws", "Shot Put", 4, 6, "Connect lower and upper body"), throwBlock("Full rotational throws", "Shot Put", 4, 8, "Record best mark")
      ]},
      { id: uid(), builtIn: true, sessionType: "throws", category: "Throws", modeTags: ["all"], name: "Throws Recovery Technique", description: "Low-intensity drill work for low-readiness days. No chasing distance.", duration: 25, implement: "Mixed", venue: "outdoor", blocks: [
        throwBlock("Easy standing throws", "Mixed", 3, 5, "About 60–70% effort"), throwBlock("Footwork / turn drills", "Mixed", 4, 6, "Smooth and controlled"), throwBlock("Optional full throws", "Mixed", 2, 4, "Stop if timing worsens", true)
      ]}
    ];
  }

  function builtInTemplates(exercises) {
    return [...createLiftTemplates(exercises), ...createThrowTemplates()];
  }

  function defaultSettings() {
    return {
      unit: "lb", theme: "system", defaultRestSeconds: 120, autoStartRest: true,
      difficultyTracking: true, autoWeightSuggestions: true, trainingMode: "work", venueMode: "outdoor"
    };
  }

  function initialState() {
    const exercises = buildExerciseLibrary();
    return {
      schemaVersion: SCHEMA_VERSION, createdAt: new Date().toISOString(), settings: defaultSettings(), exercises,
      templates: builtInTemplates(exercises), workouts: [], draft: null, readinessLogs: [], goals: [], planOverrides: {}
    };
  }

  function difficultyFromRpe(rpe) {
    const value = number(rpe);
    if (!value) return "";
    if (value <= 6) return "easy";
    if (value <= 7.5) return "medium";
    if (value <= 9) return "heavy";
    if (value < 10) return "struggle";
    return "fail";
  }

  function normalizeSet(set = {}) {
    return { id: set.id || uid(), type: set.type || "working", weight: set.weight ?? "", reps: set.reps ?? "", targetReps: set.targetReps ?? "", difficulty: set.difficulty || difficultyFromRpe(set.rpe), rpe: set.rpe ?? "", done: Boolean(set.done) };
  }

  function normalizeWorkout(workout) {
    const sessionType = workout.sessionType || (Array.isArray(workout.blocks) ? "throws" : "lift");
    if (sessionType === "throws") {
      return {
        ...workout, sessionType: "throws", id: workout.id || uid(), blocks: (workout.blocks || []).map(block => ({
          ...block, id: block.id || uid(), targetMin: number(block.targetMin) || 4, targetMax: number(block.targetMax) || 8,
          attempts: (block.attempts || []).map(attempt => ({ id: attempt.id || uid(), mark: attempt.mark ?? "", result: attempt.result || "clean", quality: attempt.quality || "", note: attempt.note || "", done: Boolean(attempt.done) }))
        }))
      };
    }
    return {
      ...workout, sessionType: "lift", id: workout.id || uid(), exercises: (workout.exercises || []).map(exercise => ({
        ...exercise, id: exercise.id || uid(), sets: (exercise.sets || []).map(normalizeSet)
      }))
    };
  }

  function normalizeState(raw = {}) {
    const base = initialState();
    const existingExercises = Array.isArray(raw.exercises) ? raw.exercises.map(item => ({ ...item })) : [];
    const mergedExercises = existingExercises.length ? existingExercises : [];
    base.exercises.forEach(exercise => { if (!findExerciseByNameIn(mergedExercises, exercise.name)) mergedExercises.push(exercise); });
    const defaults = builtInTemplates(mergedExercises);
    const legacyThrowTemplateNames = new Set([
      "discus technique — entry",
      "discus technique — finish",
      "discus full throws",
      "shot put — rotational"
    ]);
    const rawSchemaVersion = Number(raw.schemaVersion || 0);
    const existingTemplates = (Array.isArray(raw.templates) ? raw.templates : [])
      .map(template => ({ ...template, sessionType: template.sessionType || "lift" }))
      .filter(template => !(rawSchemaVersion < 4 && legacyThrowTemplateNames.has(String(template.name || "").toLowerCase())));
    defaults.forEach(template => {
      if (!existingTemplates.some(item => String(item.name || "").toLowerCase() === template.name.toLowerCase())) existingTemplates.push(template);
    });
    const settings = { ...base.settings, ...(raw.settings || {}) };
    if (raw.settings?.showRpe === false) settings.difficultyTracking = false;
    return {
      ...base, ...raw, schemaVersion: SCHEMA_VERSION, settings, exercises: mergedExercises, templates: existingTemplates,
      workouts: Array.isArray(raw.workouts) ? raw.workouts.map(normalizeWorkout) : [],
      draft: raw.draft ? normalizeWorkout(raw.draft) : null,
      readinessLogs: Array.isArray(raw.readinessLogs) ? raw.readinessLogs : [], goals: Array.isArray(raw.goals) ? raw.goals : [],
      planOverrides: raw.planOverrides && typeof raw.planOverrides === "object" ? raw.planOverrides : {}
    };
  }

  function migrateV1(old) {
    const base = initialState();
    base.workouts = (old.workouts || []).map(workout => normalizeWorkout({
      id: workout.id || uid(), sessionType: "lift", name: workout.name || "Workout", date: workout.date || localDate(), startTime: workout.time || "",
      startedAt: workout.finishedAt || new Date().toISOString(), finishedAt: workout.finishedAt || new Date().toISOString(), durationSec: 0,
      bodyWeight: workout.bodyWeight || "", sleep: workout.sleep || "", energy: workout.energy || "", soreness: "", notes: workout.notes || "",
      exercises: (workout.exercises || []).map(entry => {
        let exercise = findExerciseByNameIn(base.exercises, entry.name);
        if (!exercise) { exercise = { id: uid(), name: entry.name || "Exercise", category: "Custom", equipment: "Other", custom: true }; base.exercises.push(exercise); }
        return { id: entry.id || uid(), exerciseId: exercise.id, name: exercise.name, category: exercise.category, notes: entry.notes || "", restSeconds: 120,
          sets: (entry.sets || []).map(set => ({ id: uid(), type: "working", weight: set.weight || "", reps: set.reps || "", targetReps: "", difficulty: difficultyFromRpe(set.rpe), done: set.done !== false })) };
      })
    }));
    return base;
  }

  let migrationOccurred = false;
  function loadState() {
    try {
      const raw = localStorage.getItem(APP_KEY);
      if (raw) return normalizeState(JSON.parse(raw));
      const oldRaw = localStorage.getItem(OLD_APP_KEY);
      if (oldRaw) {
        migrationOccurred = true;
        const migrated = normalizeState(migrateV1(JSON.parse(oldRaw)));
        localStorage.setItem(APP_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch (error) { console.error("Could not load LiftLog data", error); }
    return initialState();
  }

  let state = loadState();
  const runtime = {
    view: "home", workout: null, workoutTick: null, templateDraft: null,
    exercisePickerMode: "workout", exercisePickerQuery: "", exercisePickerCategory: "All",
    recommendedTemplateId: null,
    timer: { duration: state.settings.defaultRestSeconds, remaining: state.settings.defaultRestSeconds, running: false, endAt: 0, interval: null }
  };
  let saveTimer = null;

  function saveState(immediate = false) {
    const commit = () => {
      try { localStorage.setItem(APP_KEY, JSON.stringify(state)); }
      catch (error) { console.error(error); toast("Storage is full. Export a backup before continuing.", "danger", 5000); }
    };
    clearTimeout(saveTimer);
    if (immediate) commit(); else saveTimer = setTimeout(commit, 180);
  }

  function unitLabel() { return state.settings.unit === "kg" ? "kg" : "lb"; }

  function toast(message, type = "", duration = 2600) {
    const region = $("#toastRegion");
    const item = document.createElement("div");
    item.className = `toast ${type}`.trim(); item.textContent = message; region.appendChild(item);
    setTimeout(() => { item.classList.add("leaving"); setTimeout(() => item.remove(), 180); }, duration);
  }

  function openModal(eyebrow, title, html) {
    $("#modalEyebrow").textContent = eyebrow || "";
    $("#modalTitle").textContent = title || "";
    $("#modalContent").innerHTML = html;
    $("#modalBackdrop").hidden = false;
    document.body.classList.add("modal-open");
  }
  function closeModal() { $("#modalBackdrop").hidden = true; document.body.classList.remove("modal-open"); }
  function openConfirmModal(title, text, callback, confirmLabel = "Confirm") {
    window.__liftlogConfirm = callback;
    openModal("PLEASE CONFIRM", title, `<p>${escapeHtml(text)}</p><div class="modal-actions"><button class="button danger-ghost" data-action="confirm-modal">${escapeHtml(confirmLabel)}</button><button class="button secondary" data-action="close-modal">Cancel</button></div>`);
  }

  function applyTheme() {
    const theme = state.settings.theme || "system";
    const resolved = theme === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : theme;
    document.documentElement.dataset.theme = resolved;
    const themeColor = resolved === "bears" ? "#07101f" : resolved === "valpo" ? "#331a00" : resolved === "light" ? "#edf2f8" : "#070b12";
    $("meta[name='theme-color']")?.setAttribute("content", themeColor);
  }

  function sessionTypeOf(session) { return session?.sessionType === "throws" ? "throws" : "lift"; }
  function workoutSets(workout, onlyCompleted = false) {
    if (sessionTypeOf(workout) !== "lift") return [];
    return (workout.exercises || []).flatMap(exercise => (exercise.sets || []).filter(set => !onlyCompleted || set.done));
  }
  function workoutVolume(workout) { return workoutSets(workout, true).reduce((sum, set) => sum + number(set.weight) * number(set.reps), 0); }
  function workoutCompletedSets(workout) { return workoutSets(workout, true).filter(hasLoggedReps).length; }
  function practiceAttempts(practice, onlyCompleted = false) {
    if (sessionTypeOf(practice) !== "throws") return [];
    return (practice.blocks || []).flatMap(block => (block.attempts || []).filter(attempt => !onlyCompleted || attempt.done));
  }
  function completedThrows(practice) { return practiceAttempts(practice, true).length; }
  function dateDaysAgo(days) { const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - days); return date; }
  function isOnOrAfter(dateValue, boundary) { return parseLocalDate(dateValue).getTime() >= boundary.getTime(); }

  function switchView(view) {
    runtime.view = view;
    const titles = { home: "Dashboard", coach: "Adaptive Coach", train: runtime.workout?.sessionType === "throws" ? "Throws Practice" : "Workout", plans: "Plans", history: "History", progress: "Progress" };
    $$(".view").forEach(section => section.classList.toggle("active", section.dataset.view === view));
    $$(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.nav === view));
    $("#headerTitle").textContent = titles[view] || "LiftLog";
    $("#headerEyebrow").textContent = view === "train" && runtime.workout ? "SESSION IN PROGRESS" : "LIFTLOG V4";
    window.scrollTo({ top: 0, behavior: "auto" });
    if (view === "home") renderHome();
    if (view === "coach") renderCoach();
    if (view === "train") renderTrain();
    if (view === "plans") renderTemplates();
    if (view === "history") renderHistory();
    if (view === "progress") { renderProgress(); setTimeout(() => { renderProgressChart(); renderBodyWeightChart(); }, 30); }
    $("#mainContent").focus({ preventScroll: true });
  }

  function emptyBlock(title, text) { return `<div class="empty-state"><div class="empty-icon">○</div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></div>`; }

  function latestReadiness() {
    return state.readinessLogs.find(log => log.date === localDate()) || state.readinessLogs[0] || null;
  }

  function readinessBand(score) {
    if (score >= 82) return { label: "Ready", className: "good", message: "You are set up for a full-quality session." };
    if (score >= 65) return { label: "Solid", className: "solid", message: "Train as planned, but keep the last hard effort optional." };
    if (score >= 48) return { label: "Limited", className: "warning", message: "Use a shorter plan and avoid grinding or failed reps." };
    return { label: "Recovery", className: "danger", message: "Choose technique, mobility, or a very short maintenance session." };
  }

  function computeReadiness(input) {
    let score = 65;
    const sleep = number(input.sleep);
    if (sleep >= 8.5) score += 16; else if (sleep >= 7.5) score += 11; else if (sleep >= 6.5) score += 4; else if (sleep >= 5.5) score -= 8; else if (sleep > 0) score -= 20; else score -= 5;
    score += ({ 1: -16, 2: -8, 3: 0, 4: 7, 5: 11 })[number(input.energy)] || 0;
    score += ({ 1: 4, 2: 1, 3: -5, 4: -11, 5: -17 })[number(input.soreness)] || 0;
    score += ({ 1: 4, 2: 1, 3: -5, 4: -11, 5: -16 })[number(input.stress)] || 0;
    const work = number(input.workHours);
    if (work > 10) score -= 14; else if (work > 8) score -= 8; else if (work > 6) score -= 3; else if (work <= 3) score += 3;
    const desserts = number(input.desserts);
    if (desserts > 2) score -= Math.min(6, (desserts - 2) * 2);
    score -= Math.min(30, number(input.alcohol) * 10);
    return clamp(Math.round(score), 0, 100);
  }

  function modeDescription(mode = state.settings.trainingMode) {
    return {
      offseason: ["Off-season", "Build strength, muscle, power, and technical volume. The schedule includes more total work and longer throws practices."],
      inseason: ["In-season", "Keep intensity, reduce volume, protect throwing quality, and arrive fresh for meets."],
      work: ["Work / construction", "Built around long physical workdays: no lifting Monday or Wednesday, heavy lifts Tuesday and Thursday, throws Friday/Saturday, and flexible Sunday work."],
      exam: ["Exam week", "Use 20–30 minute maintenance sessions, one short throws touch, and more recovery so studying does not become an all-or-nothing week."]
    }[mode] || ["Custom", "Choose the mode that best matches your current schedule."];
  }

  function weeklyProgram(mode = state.settings.trainingMode, venue = state.settings.venueMode) {
    const throwTech = venue === "indoor" ? "Indoor Weight Throw Technique" : "Off-Season Discus Technique";
    const throwQuality = venue === "indoor" ? "Indoor Weight Throw Quality" : "In-Season Discus Quality";
    const workThrows = venue === "indoor" ? "Indoor Weight Throw Technique" : "Work-Week Discus Short";
    const programs = {
      work: [
        ["Recovery + Mobility", "Recovery", 30], ["Recovery + Mobility", "Recovery / class night", 25], ["Your Bench 5×5 Day", "Lift", 70],
        ["Recovery + Mobility", "Recovery / class night", 25], ["Heavy Lower 3×5", "Lift", 65], [workThrows, "Throws", 40],
        [venue === "indoor" ? "Indoor Weight Throw Technique" : "Off-Season Discus Technique", "Throws + optional plyos", 70]
      ],
      offseason: [
        ["Recovery + Mobility", "Recovery", 30], [throwTech, "Throws technique", 70], ["Heavy Lower 3×5", "Lift", 65],
        ["Your Bench 5×5 Day", "Lift", 70], ["Thrower Plyometrics", "Power", 45], ["Thrower Power Lift", "Lift", 70],
        [venue === "indoor" ? "Indoor Weight Throw Technique" : "Off-Season Discus Power", "Throws", 65]
      ],
      inseason: [
        ["Recovery + Mobility", "Recovery", 30], ["In-Season Maintenance Lift", "Lift", 50], [throwQuality, "Throws technique", 45],
        ["Recovery + Mobility", "Recovery", 25], ["Thrower Plyometrics", "Short power primer", 30], [throwQuality, "Pre-meet throws", 35],
        ["Recovery + Mobility", "Meet / recovery", 25]
      ],
      exam: [
        ["Recovery + Mobility", "Plan + recover", 25], ["Exam Week 30-Minute Lift", "Lift", 30], ["Recovery + Mobility", "Study / recovery", 20],
        [venue === "indoor" ? "Indoor Weight Throw Quality" : "Exam Week Throws 25", "Throws", 25], ["Recovery + Mobility", "Study / recovery", 20], ["Condensed Strength 20", "Lift", 20],
        ["Recovery + Mobility", "Optional recovery", 25]
      ]
    };
    return programs[mode] || programs.work;
  }

  function findTemplateByName(name) { return state.templates.find(template => template.name === name); }

  function recentMissedCarryover() {
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const entry = state.planOverrides[localDate(yesterday)];
    return entry?.status === "missed" ? entry : null;
  }

  function todayRecommendation() {
    const checkin = latestReadiness();
    const score = checkin?.score ?? 65;
    const time = number(checkin?.timeAvailable) || 45;
    const day = new Date().getDay();
    const base = weeklyProgram()[day];
    let templateName = base[0], reason = `${base[1]} scheduled for ${dayNames[day]}.`, adjusted = false;
    const override = state.planOverrides[localDate()];
    const carry = recentMissedCarryover();
    if (override?.status === "homework") { templateName = base[1].toLowerCase().includes("throw") ? "Exam Week Throws 25" : "Condensed Strength 20"; reason = "Heavy-homework mode selected: the session has been compressed."; adjusted = true; }
    else if (override?.status === "missed") { templateName = "Recovery + Mobility"; reason = "Today was marked missed. The plan will carry forward without stacking two hard sessions together."; adjusted = true; }
    else if (score < 48) { templateName = base[1].toLowerCase().includes("throw") ? "Throws Recovery Technique" : "Recovery + Mobility"; reason = "Readiness is low, so volume and intensity were reduced."; adjusted = true; }
    else if (time <= 25) { templateName = base[1].toLowerCase().includes("throw") ? (state.settings.venueMode === "indoor" ? "Indoor Weight Throw Quality" : "Exam Week Throws 25") : "Condensed Strength 20"; reason = `The plan was condensed to fit about ${time} minutes.`; adjusted = true; }
    else if (carry && base[1].toLowerCase().includes("recovery")) { templateName = carry.planName?.includes("Throw") || carry.planType?.includes("Throw") ? (state.settings.venueMode === "indoor" ? "Indoor Weight Throw Quality" : "Work-Week Discus Short") : "Construction Week Full Body"; reason = `Carrying forward yesterday’s missed ${carry.planType || "session"} in a condensed form.`; adjusted = true; }
    const template = findTemplateByName(templateName) || state.templates[0];
    return { template, reason, score, time, adjusted, base };
  }

  function nutritionPlanHtml() {
    const mode = state.settings.trainingMode;
    const rec = todayRecommendation();
    const plans = {
      work: [
        ["Before work", "Carbohydrate + protein breakfast: oatmeal and eggs, cereal and yogurt, or a breakfast sandwich with fruit."],
        ["Job-site cooler", "A real lunch plus easy snacks: turkey sandwiches, yogurt, fruit, pretzels, cheese, or a beef stick. Bring enough water for the full shift."],
        ["Pre-training", "Use a quick carbohydrate snack 30–90 minutes before training, especially after a long shift."],
        ["After training", "Eat a normal dinner with protein, a carbohydrate source, vegetables or fruit, and fluids."]
      ],
      offseason: [
        ["Daily base", "Three balanced meals and one or two snacks. Include a protein source and carbohydrate source at each main meal."],
        ["Before training", "Choose familiar, easy-to-digest carbohydrates and some protein."],
        ["After training", "Have a full meal within a reasonable window; consistency matters more than a perfect shake."],
        ["Dessert", "Dessert can fit. Track it to notice patterns, not to punish yourself or compensate with extra exercise."]
      ],
      inseason: [
        ["Meet-week base", "Keep meals familiar and regular. Do not suddenly cut food or experiment with extreme diets."],
        ["Carbohydrates", "Keep carbohydrates around practices and meets so speed and power stay available."],
        ["Hydration", "Drink steadily through the day and include normal salty foods when sweating heavily."],
        ["After competition", "Refuel with a full meal containing protein, carbohydrates, fluids, and produce."]
      ],
      exam: [
        ["Make it automatic", "Use simple repeatable meals: sandwiches, microwave rice, rotisserie chicken, yogurt, fruit, cereal, frozen vegetables, or leftovers."],
        ["Study snacks", "Keep filling options nearby so studying does not turn into skipping meals."],
        ["Caffeine", "Avoid using caffeine to replace sleep or meals."],
        ["Training days", "Eat before the short session and return to studying instead of adding extra work to make up for lost time."]
      ]
    };
    return `<div class="fuel-grid">${(plans[mode] || plans.work).map(([title, text]) => `<div class="fuel-item"><strong>${escapeHtml(title)}</strong><p>${escapeHtml(text)}</p></div>`).join("")}</div><div class="safety-note"><strong>Today:</strong> ${escapeHtml(rec.template?.sessionType === "throws" ? "Fuel for speed and concentration; do not start practice underfed." : "Fuel enough to complete the planned work without chasing exhaustion.")}</div>`;
  }

  function renderCoach() {
    const log = latestReadiness();
    if (log?.date === localDate()) {
      $("#coachSleepInput").value = log.sleep ?? ""; $("#coachEnergyInput").value = log.energy || 3; $("#coachSorenessInput").value = log.soreness || 2;
      $("#coachStressInput").value = log.stress || 2; $("#coachWorkInput").value = log.workHours ?? ""; $("#coachTimeInput").value = String(log.timeAvailable || 45);
      $("#coachDessertInput").value = log.desserts || 0; $("#coachAlcoholInput").value = log.alcohol || 0;
    }
    $("#trainingModeSelect").value = state.settings.trainingMode;
    $("#venueModeSelect").value = state.settings.venueMode;
    const score = log?.score;
    const band = readinessBand(score ?? 0);
    $("#readinessScoreBadge").className = `score-badge ${score == null ? "" : band.className}`;
    $("#readinessScoreBadge").innerHTML = `<strong>${score == null ? "—" : score}</strong><span>/100</span>`;
    $("#readinessMeterFill").style.width = `${score ?? 0}%`;
    $("#readinessSummary").textContent = score == null ? "Complete a quick check-in and LiftLog will scale today’s plan to your time and recovery." : `${band.label}: ${band.message}`;
    const [modeTitle, modeText] = modeDescription();
    $("#modeDescription").innerHTML = `<strong>${escapeHtml(modeTitle)}</strong><p>${escapeHtml(modeText)}</p>`;
    const rec = todayRecommendation();
    runtime.recommendedTemplateId = rec.template?.id || null;
    $("#todayPlanDuration").textContent = `${Math.min(number(rec.template?.duration) || rec.base[2], rec.time || 99)} min`;
    $("#todayPlanContent").innerHTML = rec.template ? `<div class="plan-highlight"><div><span class="pill">${escapeHtml(rec.template.sessionType === "throws" ? "Throws practice" : "Lift")}</span>${rec.adjusted ? `<span class="pill">Adjusted</span>` : ""}<h3>${escapeHtml(rec.template.name)}</h3><p>${escapeHtml(rec.reason)}</p><p class="muted small">${escapeHtml(rec.template.description || "")}</p></div></div>` : emptyBlock("No plan found", "Choose a session from Plans.");
    const program = weeklyProgram();
    $("#weeklyPlanList").innerHTML = program.map((entry, index) => {
      const date = new Date(); date.setDate(date.getDate() + (index - date.getDay()));
      const key = localDate(date); const override = state.planOverrides[key];
      return `<div class="week-row ${index === new Date().getDay() ? "today" : ""}"><div class="week-day"><strong>${dayNames[index].slice(0,3)}</strong><small>${formatCompactDate(key)}</small></div><div class="grow"><strong>${escapeHtml(entry[0])}</strong><div class="list-meta">${escapeHtml(entry[1])} · about ${entry[2]} min${override ? ` · ${escapeHtml(override.status)}` : ""}</div></div></div>`;
    }).join("");
    $("#nutritionPlan").innerHTML = nutritionPlanHtml();
    renderGoals();
  }

  function saveReadiness() {
    const input = {
      id: uid(), date: localDate(), createdAt: new Date().toISOString(), sleep: $("#coachSleepInput").value,
      energy: $("#coachEnergyInput").value, soreness: $("#coachSorenessInput").value, stress: $("#coachStressInput").value,
      workHours: $("#coachWorkInput").value, timeAvailable: $("#coachTimeInput").value,
      desserts: $("#coachDessertInput").value, alcohol: $("#coachAlcoholInput").value
    };
    input.score = computeReadiness(input);
    state.readinessLogs = state.readinessLogs.filter(log => log.date !== input.date);
    state.readinessLogs.unshift(input); saveState(true); renderCoach(); renderHome(); toast(`Readiness: ${input.score}/100`, "good");
  }

  function setTrainingMode() {
    state.settings.trainingMode = $("#trainingModeSelect").value;
    state.settings.venueMode = $("#venueModeSelect").value;
    saveState(true); renderCoach(); renderTemplates();
  }

  function markPlan(status) {
    const rec = todayRecommendation();
    state.planOverrides[localDate()] = { status, planName: rec.template?.name || rec.base[0], planType: rec.base[1], updatedAt: new Date().toISOString() };
    saveState(true); renderCoach(); toast(status === "missed" ? "Marked missed. Tomorrow will adjust without stacking hard sessions." : "Short-time mode applied.");
  }

  function startRecommended() {
    const rec = todayRecommendation();
    if (rec.template) startTemplate(rec.template.id); else switchView("plans");
  }

  function renderHome() {
    const thisWeek = dateDaysAgo(6);
    const weekSessions = state.workouts.filter(workout => isOnOrAfter(workout.date, thisWeek));
    const allSets = state.workouts.reduce((sum, workout) => sum + workoutCompletedSets(workout), 0);
    const allThrows = state.workouts.reduce((sum, workout) => sum + completedThrows(workout), 0);
    $("#homeMetricGrid").innerHTML = [
      [weekSessions.length, "Sessions this week"], [formatNumber(allSets), "Completed lift sets"], [formatNumber(allThrows), "Completed throws"]
    ].map(([value, label]) => `<div class="metric-card"><strong>${value}</strong><span>${escapeHtml(label)}</span></div>`).join("");
    const draftType = state.draft?.sessionType === "throws" ? "practice" : "workout";
    $("#resumeDraftCard").innerHTML = `${latestReadiness() ? readinessHomeCard() : readinessPromptCard()}${state.draft ? `<article class="card" style="border-color:var(--accent);background:var(--accent-soft)"><div class="list-row"><div><p class="eyebrow">SAVED DRAFT</p><h2>${escapeHtml(state.draft.name || "Session in progress")}</h2><p class="muted small">${draftType} · last saved ${new Date(state.draft.updatedAt || state.draft.startedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</p></div><button class="button primary" data-action="resume-draft">Resume</button></div></article>` : ""}`;
    const activityDates = new Set(state.workouts.map(workout => workout.date));
    const days = [];
    for (let index = 13; index >= 0; index--) { const date = dateDaysAgo(index); const key = localDate(date); days.push({ key, date, active: activityDates.has(key) }); }
    const activeCount = days.filter(day => day.active).length;
    $("#activitySummary").textContent = `${activeCount} training day${activeCount === 1 ? "" : "s"}`;
    $("#activityStrip").innerHTML = days.map(day => `<div class="activity-day ${day.active ? "active" : ""}" title="${formatDate(day.key)}"><div class="activity-block"></div><small>${day.date.toLocaleDateString(undefined, { weekday: "narrow" })}</small></div>`).join("");
    const recent = state.workouts.slice(0, 4);
    $("#recentWorkouts").innerHTML = recent.length ? recent.map(sessionListItem).join("") : emptyBlock("No sessions yet", "Start a lift or throws practice and it will appear here.");
  }

  function readinessPromptCard() {
    return `<article class="card readiness-home"><div class="list-row"><div><p class="eyebrow">ADAPTIVE COACH</p><h2>How ready are you today?</h2><p class="muted small">Sleep, work, stress, time, and recovery change the plan.</p></div><button class="button primary" data-action="open-coach">Check in</button></div></article>`;
  }
  function readinessHomeCard() {
    const log = latestReadiness(), band = readinessBand(log.score);
    return `<article class="card readiness-home"><div class="list-row"><div><p class="eyebrow">TODAY’S READINESS</p><h2>${log.score}/100 · ${band.label}</h2><p class="muted small">${escapeHtml(todayRecommendation().template?.name || "Open Coach for today’s plan")}</p></div><button class="button primary" data-action="open-coach">Coach</button></div></article>`;
  }

  function sessionListItem(session) {
    if (sessionTypeOf(session) === "throws") {
      return `<div class="list-item"><div class="list-row"><div class="grow"><p class="list-title">${escapeHtml(session.name || "Throws practice")}</p><div class="list-meta">${formatDate(session.date)}${session.startTime ? ` · ${formatTime(session.startTime)}` : ""}</div><div class="pill-row"><span class="pill">${escapeHtml(session.implement || "Throws")}</span><span class="pill">${completedThrows(session)} completed throws</span><span class="pill">${session.blocks?.length || 0} blocks</span></div></div><button class="button secondary compact" data-action="view-workout" data-id="${session.id}">Open</button></div></div>`;
    }
    return `<div class="list-item"><div class="list-row"><div class="grow"><p class="list-title">${escapeHtml(session.name || "Workout")}</p><div class="list-meta">${formatDate(session.date)}${session.startTime ? ` · ${formatTime(session.startTime)}` : ""}</div><div class="pill-row"><span class="pill">${session.exercises?.length || 0} exercises</span><span class="pill">${workoutCompletedSets(session)} sets</span><span class="pill">${formatNumber(workoutVolume(session))} ${unitLabel()}</span></div></div><button class="button secondary compact" data-action="view-workout" data-id="${session.id}">Open</button></div></div>`;
  }

  function createSet(type = "working", targetReps = "") { return { id: uid(), type, weight: "", reps: "", targetReps, difficulty: "", done: false }; }
  function newLift(name = "Workout") {
    const now = new Date(), readiness = latestReadiness();
    return { id: uid(), sessionType: "lift", name, date: localDate(now), startTime: localTime(now), endTime: "", startedAt: now.toISOString(), updatedAt: now.toISOString(), durationSec: 0,
      bodyWeight: "", sleep: readiness?.sleep || "", energy: readiness?.energy || "", soreness: readiness?.soreness || "", readinessScore: readiness?.score ?? "", notes: "", exercises: [] };
  }
  function newPractice(name = "Throws Practice") {
    const now = new Date(), readiness = latestReadiness();
    return { id: uid(), sessionType: "throws", name, date: localDate(now), startTime: localTime(now), endTime: "", startedAt: now.toISOString(), updatedAt: now.toISOString(), durationSec: 0,
      implement: state.settings.venueMode === "indoor" ? "Weight Throw" : "Discus", venue: state.settings.venueMode, markUnit: "ft", conditions: "", readinessScore: readiness?.score ?? "", notes: "", blocks: [] };
  }
  function exerciseRecord(exercise, prescription = null) {
    const setCount = clamp(number(prescription?.sets) || 1, 1, 20);
    return { id: uid(), exerciseId: exercise.id, name: exercise.name, category: exercise.category, notes: prescription?.notes || "", restSeconds: number(prescription?.restSeconds) || state.settings.defaultRestSeconds,
      sets: Array.from({ length: setCount }, () => createSet("working", prescription?.reps || "")) };
  }
  function attemptRecord() { return { id: uid(), mark: "", result: "clean", quality: "", note: "", done: false }; }
  function practiceBlockRecord(block) {
    const min = clamp(number(block.targetMin) || 4, 1, 20), max = clamp(number(block.targetMax) || 8, min, 24);
    return { id: uid(), name: block.name || "Throw block", implement: block.implement || "Mixed", targetMin: min, targetMax: max, cue: block.cue || "", optional: Boolean(block.optional), attempts: Array.from({ length: min }, attemptRecord) };
  }

  function beginSession(session) {
    runtime.workout = normalizeWorkout(session); state.draft = runtime.workout; saveState(true); startWorkoutClock(); closeModal(); switchView("train"); renderTrain();
  }
  function startBlankWorkout() {
    const start = () => beginSession(newLift("Workout"));
    if (state.draft && !runtime.workout) openConfirmModal("Replace saved draft?", "Starting a new lift will replace the current draft.", start, "Replace draft"); else start();
  }
  function startBlankPractice() {
    const practice = newPractice(); practice.blocks = [practiceBlockRecord({ name: "Power throws", implement: practice.implement, targetMin: 4, targetMax: 8, cue: "Choose one technical cue" })];
    const start = () => beginSession(practice);
    if (state.draft && !runtime.workout) openConfirmModal("Replace saved draft?", "Starting a new practice will replace the current draft.", start, "Replace draft"); else start();
  }
  function resumeDraft() { if (state.draft) beginSession(state.draft); }
  function startTemplate(templateId) {
    const template = state.templates.find(item => item.id === templateId); if (!template) return;
    let session;
    if (template.sessionType === "throws") {
      session = newPractice(template.name); session.implement = template.implement || session.implement; session.venue = template.venue || state.settings.venueMode; session.blocks = (template.blocks || []).map(practiceBlockRecord);
    } else {
      session = newLift(template.name); session.exercises = (template.exercises || []).map(item => {
        const exercise = state.exercises.find(entry => entry.id === item.exerciseId) || findExerciseByNameIn(state.exercises, item.exerciseName) || { id: uid(), name: item.exerciseName || "Exercise", category: "Custom" };
        return exerciseRecord(exercise, item);
      });
    }
    const start = () => beginSession(session);
    if (state.draft && !runtime.workout) openConfirmModal("Replace saved draft?", "Starting this session will replace your saved draft.", start, "Start session"); else start();
  }

  function startWorkoutClock() {
    clearInterval(runtime.workoutTick);
    runtime.workoutTick = setInterval(() => {
      if (!runtime.workout || runtime.view !== "train") return;
      const elapsed = Math.max(0, (Date.now() - new Date(runtime.workout.startedAt).getTime()) / 1000);
      const target = runtime.workout.sessionType === "throws" ? $("#practiceDurationDisplay") : $("#workoutDurationDisplay");
      if (target) target.value = formatDuration(elapsed);
    }, 1000);
  }
  function autosaveSession() {
    if (!runtime.workout) return;
    runtime.workout.updatedAt = new Date().toISOString(); state.draft = runtime.workout; saveState();
    if (runtime.workout.sessionType === "throws") renderPracticeSummary(); else renderWorkoutSummary();
  }

  function renderTrain() {
    const active = Boolean(runtime.workout), isThrows = active && runtime.workout.sessionType === "throws";
    $("#trainEmptyState").hidden = active; $("#activeWorkoutArea").hidden = !active || isThrows; $("#activeThrowPracticeArea").hidden = !active || !isThrows;
    $("#headerTitle").textContent = isThrows ? "Throws Practice" : "Workout"; $("#headerEyebrow").textContent = active ? "SESSION IN PROGRESS" : "LIFTLOG V4";
    if (!active) return;
    if (isThrows) renderPractice(); else renderLift();
  }

  function renderLift() {
    const workout = runtime.workout;
    $("#workoutNameInput").value = workout.name || ""; $("#workoutDateInput").value = workout.date || localDate(); $("#workoutStartInput").value = workout.startTime || localTime();
    $("#bodyWeightInput").value = workout.bodyWeight || ""; $("#sleepInput").value = workout.sleep || ""; $("#energyInput").value = workout.energy || ""; $("#sorenessInput").value = workout.soreness || ""; $("#workoutNotesInput").value = workout.notes || "";
    $("#workoutDurationDisplay").value = formatDuration((Date.now() - new Date(workout.startedAt).getTime()) / 1000);
    renderActiveExercises(); renderWorkoutSummary();
  }

  function renderPractice() {
    const practice = runtime.workout;
    $("#practiceNameInput").value = practice.name || ""; $("#practiceDateInput").value = practice.date || localDate(); $("#practiceStartInput").value = practice.startTime || localTime();
    $("#practiceImplementInput").value = practice.implement || "Mixed"; $("#practiceVenueInput").value = practice.venue || state.settings.venueMode; $("#practiceMarkUnitInput").value = practice.markUnit || "ft";
    $("#practiceConditionsInput").value = practice.conditions || ""; $("#practiceNotesInput").value = practice.notes || ""; $("#practiceReadinessDisplay").value = practice.readinessScore !== "" ? `${practice.readinessScore}/100` : "Not checked";
    $("#practiceDurationDisplay").value = formatDuration((Date.now() - new Date(practice.startedAt).getTime()) / 1000);
    renderThrowBlocks(); renderPracticeSummary();
  }

  function previousPerformance(exerciseId, name) {
    for (const workout of state.workouts) {
      if (workout.sessionType === "throws") continue;
      const entry = workout.exercises?.find(exercise => exercise.exerciseId === exerciseId || exercise.name === name);
      const sets = entry?.sets?.filter(hasLoggedReps).slice(0, 4) || [];
      if (sets.length) return `${formatCompactDate(workout.date)}: ${sets.map(set => `${set.weight || 0}×${set.reps}${set.difficulty ? ` ${difficultyLabel(set.difficulty)}` : ""}`).join(", ")}`;
    }
    return "No previous performance yet";
  }

  function difficultyLabel(value) { return ({ easy: "Easy", medium: "Medium", heavy: "Heavy", struggle: "Struggle", fail: "Fail" })[value] || ""; }
  function weightIncrement(exercise) {
    const name = exercise.name.toLowerCase(), category = String(exercise.category || "").toLowerCase();
    if (name.includes("squat") || name.includes("deadlift") || name.includes("leg press") || name.includes("hip thrust")) return 10;
    if (category.includes("lower")) return 5;
    return 5;
  }
  function roundWeight(value, step = 2.5) { return Math.max(0, Math.round(number(value) / step) * step); }
  function adjustWeight(weight, difficulty, exercise) {
    const inc = weightIncrement(exercise);
    const delta = ({ easy: inc, medium: inc / 2, heavy: 0, struggle: -inc / 2, fail: -inc })[difficulty] ?? 0;
    return roundWeight(number(weight) + delta, 2.5);
  }
  function historicalExerciseSessions(exercise) {
    return state.workouts.filter(workout => workout.sessionType !== "throws").flatMap(workout => {
      const entry = workout.exercises?.find(item => item.exerciseId === exercise.exerciseId || item.name === exercise.name);
      if (!entry) return [];
      const sets = entry.sets.filter(set => set.done && number(set.weight) > 0 && number(set.reps) > 0);
      return sets.length ? [{ workout, sets }] : [];
    });
  }
  function weightSuggestion(exercise, setIndex = 0) {
    const previousCurrent = exercise.sets.slice(0, setIndex).reverse().find(set => set.done && number(set.weight) > 0);
    if (previousCurrent) return { weight: adjustWeight(previousCurrent.weight, previousCurrent.difficulty || "heavy", exercise), reason: `Based on the last set marked ${difficultyLabel(previousCurrent.difficulty) || "Heavy"}` };
    const sessions = historicalExerciseSessions(exercise);
    if (sessions.length < 2) return { weight: null, reason: `Learning your weights: ${sessions.length}/2 prior sessions logged` };
    const target = parseTargetReps(exercise.sets[setIndex]?.targetReps);
    const recent = sessions.slice(0, 4).flatMap(session => session.sets.map(set => ({ ...set, date: session.workout.date })));
    let candidates = target ? recent.filter(set => Math.abs(number(set.reps) - target) <= 2) : recent;
    if (!candidates.length) candidates = recent;
    const source = candidates[0];
    return { weight: adjustWeight(source.weight, source.difficulty || "heavy", exercise), reason: `From ${formatCompactDate(source.date)} at ${source.weight}×${source.reps} (${difficultyLabel(source.difficulty) || "Heavy"})` };
  }

  function renderActiveExercises() {
    const list = $("#activeExerciseList"); list.innerHTML = "";
    runtime.workout.exercises.forEach((exercise, exerciseIndex) => {
      const fragment = $("#exerciseCardTemplate").content.cloneNode(true);
      const card = $(".exercise-card", fragment); card.dataset.exerciseId = exercise.id;
      $(".exercise-category", fragment).textContent = exercise.category || "Exercise"; $(".exercise-name", fragment).textContent = exercise.name;
      $(".previous-performance", fragment).textContent = previousPerformance(exercise.exerciseId, exercise.name);
      const suggestion = weightSuggestion(exercise, exercise.sets.findIndex(set => !set.done));
      $(".weight-suggestion", fragment).innerHTML = suggestion.weight != null ? `<span>Suggested next weight: <strong>${suggestion.weight} ${unitLabel()}</strong></span><button class="text-button" data-action="apply-suggested-weight" data-exercise-id="${exercise.id}" data-weight="${suggestion.weight}">Use</button><small>${escapeHtml(suggestion.reason)}</small>` : `<small>${escapeHtml(suggestion.reason)}</small>`;
      const menu = $(".exercise-menu-button", fragment); menu.dataset.action = "exercise-menu"; menu.dataset.exerciseId = exercise.id; menu.dataset.exerciseIndex = exerciseIndex;
      const setList = $(".set-list", fragment);
      exercise.sets.forEach((set, index) => {
        const row = document.createElement("div"); row.className = `set-row ${set.done ? "completed" : ""}`; row.dataset.setId = set.id;
        row.innerHTML = `<span class="set-number">${index + 1}</span>
          <select data-exercise-id="${exercise.id}" data-set-id="${set.id}" data-set-field="type" aria-label="Set ${index + 1} type"><option value="warmup" ${set.type === "warmup" ? "selected" : ""}>Warm-up</option><option value="working" ${set.type === "working" ? "selected" : ""}>Working</option><option value="backoff" ${set.type === "backoff" ? "selected" : ""}>Backoff</option><option value="drop" ${set.type === "drop" ? "selected" : ""}>Drop</option></select>
          <input type="number" inputmode="decimal" min="0" step="0.5" value="${escapeHtml(set.weight)}" placeholder="${unitLabel()}" data-exercise-id="${exercise.id}" data-set-id="${set.id}" data-set-field="weight" aria-label="Set ${index + 1} weight">
          <input type="text" inputmode="numeric" value="${escapeHtml(set.reps)}" placeholder="${escapeHtml(set.targetReps || "reps")}" data-exercise-id="${exercise.id}" data-set-id="${set.id}" data-set-field="reps" aria-label="Set ${index + 1} repetitions">
          <select data-exercise-id="${exercise.id}" data-set-id="${set.id}" data-set-field="difficulty" aria-label="Set ${index + 1} difficulty" ${state.settings.difficultyTracking ? "" : "disabled"}><option value="">—</option><option value="easy" ${set.difficulty === "easy" ? "selected" : ""}>Easy</option><option value="medium" ${set.difficulty === "medium" ? "selected" : ""}>Medium</option><option value="heavy" ${set.difficulty === "heavy" ? "selected" : ""}>Heavy</option><option value="struggle" ${set.difficulty === "struggle" ? "selected" : ""}>Struggle</option><option value="fail" ${set.difficulty === "fail" ? "selected" : ""}>Fail</option></select>
          <button class="done-button ${set.done ? "done" : ""}" data-action="toggle-set" data-exercise-id="${exercise.id}" data-set-id="${set.id}" aria-label="${set.done ? "Mark set incomplete" : "Mark set complete"}">${set.done ? "✓" : ""}</button>`;
        setList.appendChild(row);
      });
      const add = $(".add-set-button", fragment); add.dataset.action = "add-set"; add.dataset.exerciseId = exercise.id;
      const remove = $(".remove-set-button", fragment); remove.dataset.action = "remove-last-set"; remove.dataset.exerciseId = exercise.id; remove.disabled = exercise.sets.length <= 1;
      const note = $(".exercise-note-input", fragment); note.value = exercise.notes || ""; note.dataset.exerciseId = exercise.id; note.dataset.exerciseField = "notes";
      list.appendChild(fragment);
    });
    if (!runtime.workout.exercises.length) list.innerHTML = `<article class="card empty-state"><div class="empty-icon">＋</div><h2>Add your first exercise</h2><p>Search the exercise library or create a custom movement.</p></article>`;
  }

  function renderWorkoutSummary() {
    if (!runtime.workout || runtime.workout.sessionType === "throws") return;
    const complete = workoutCompletedSets(runtime.workout), total = workoutSets(runtime.workout).length, volume = workoutVolume(runtime.workout);
    $("#workoutLiveSummary").textContent = complete ? `${complete} of ${total} sets complete · ${formatNumber(volume)} ${unitLabel()} volume` : `${total} planned set${total === 1 ? "" : "s"} · no completed sets yet`;
  }

  function renderThrowBlocks() {
    const list = $("#throwBlockList");
    list.innerHTML = runtime.workout.blocks.map((block, blockIndex) => {
      const done = block.attempts.filter(attempt => attempt.done).length;
      return `<article class="card throw-block" data-block-id="${block.id}"><div class="throw-block-header"><div class="grow"><p class="eyebrow">${escapeHtml(block.implement || runtime.workout.implement)}</p><h2>${escapeHtml(block.name)}</h2><p class="muted small">Target ${block.targetMin}–${block.targetMax} quality attempts${block.optional ? " · optional" : ""}${block.cue ? ` · ${escapeHtml(block.cue)}` : ""}</p></div><div class="attempt-count"><strong>${done}</strong><span>done</span></div></div>
        <div class="attempt-header"><span>#</span><span>MARK</span><span>RESULT</span><span>QUALITY</span><span>DONE</span></div>
        <div class="attempt-list">${block.attempts.map((attempt, index) => `<div class="attempt-row ${attempt.done ? "completed" : ""}"><span>${index + 1}</span><input type="number" inputmode="decimal" step="0.01" value="${escapeHtml(attempt.mark)}" placeholder="${escapeHtml(runtime.workout.markUnit || "ft")}" data-block-id="${block.id}" data-attempt-id="${attempt.id}" data-attempt-field="mark"><select data-block-id="${block.id}" data-attempt-id="${attempt.id}" data-attempt-field="result"><option value="clean" ${attempt.result === "clean" ? "selected" : ""}>Clean</option><option value="foul" ${attempt.result === "foul" ? "selected" : ""}>Foul</option><option value="skip" ${attempt.result === "skip" ? "selected" : ""}>Skip</option></select><select data-block-id="${block.id}" data-attempt-id="${attempt.id}" data-attempt-field="quality"><option value="">—</option><option value="smooth" ${attempt.quality === "smooth" ? "selected" : ""}>Smooth</option><option value="good" ${attempt.quality === "good" ? "selected" : ""}>Good</option><option value="forced" ${attempt.quality === "forced" ? "selected" : ""}>Forced</option><option value="miss" ${attempt.quality === "miss" ? "selected" : ""}>Miss</option></select><button class="done-button ${attempt.done ? "done" : ""}" data-action="toggle-attempt" data-block-id="${block.id}" data-attempt-id="${attempt.id}">${attempt.done ? "✓" : ""}</button></div>`).join("")}</div>
        <div class="throw-block-actions"><button class="button secondary compact" data-action="add-attempt" data-block-id="${block.id}" ${block.attempts.length >= block.targetMax ? "disabled" : ""}>＋ Throw</button><button class="button secondary compact" data-action="remove-attempt" data-block-id="${block.id}" ${block.attempts.length <= 1 ? "disabled" : ""}>− Last</button><button class="button danger-ghost compact" data-action="remove-throw-block" data-block-id="${block.id}">Remove block</button></div></article>`;
    }).join("");
    if (!runtime.workout.blocks.length) list.innerHTML = emptyBlock("No practice blocks", "Add a block such as standing throws, South Africans, winds, turns, or full throws.");
  }

  function renderPracticeSummary() {
    if (!runtime.workout || runtime.workout.sessionType !== "throws") return;
    const done = completedThrows(runtime.workout), total = practiceAttempts(runtime.workout).length;
    const clean = practiceAttempts(runtime.workout, true).filter(attempt => attempt.result === "clean").length;
    $("#practiceLiveSummary").textContent = done ? `${done} of ${total} attempts complete · ${clean} clean` : `${total} attempts planned · no completed throws yet`;
  }

  function findActiveExercise(id) { return runtime.workout?.exercises?.find(exercise => exercise.id === id); }
  function findThrowBlock(id) { return runtime.workout?.blocks?.find(block => block.id === id); }

  function addExerciseToWorkout(exercise) {
    if (!runtime.workout || runtime.workout.sessionType === "throws") beginSession(newLift("Workout"));
    runtime.workout.exercises.push(exerciseRecord(exercise)); autosaveSession(); closeModal(); renderActiveExercises(); toast(`${exercise.name} added`, "good");
  }
  function addSet(exerciseId) {
    const exercise = findActiveExercise(exerciseId); if (!exercise) return;
    const previous = exercise.sets.at(-1);
    const suggestion = weightSuggestion(exercise, exercise.sets.length);
    exercise.sets.push({ id: uid(), type: previous?.type || "working", weight: suggestion.weight ?? previous?.weight ?? "", reps: "", targetReps: previous?.reps || previous?.targetReps || "", difficulty: "", done: false });
    autosaveSession(); renderActiveExercises();
  }
  function removeLastSet(exerciseId) { const exercise = findActiveExercise(exerciseId); if (!exercise || exercise.sets.length <= 1) return toast("Keep at least one set."); exercise.sets.pop(); autosaveSession(); renderActiveExercises(); }
  function applySuggestedWeight(exerciseId, value) {
    const exercise = findActiveExercise(exerciseId); if (!exercise) return;
    const set = exercise.sets.find(item => !item.done) || exercise.sets.at(-1); set.weight = value; autosaveSession(); renderActiveExercises(); toast(`Suggested ${value} ${unitLabel()} applied.`, "good");
  }
  function toggleSet(exerciseId, setId) {
    const exercise = findActiveExercise(exerciseId), set = exercise?.sets.find(item => item.id === setId); if (!set) return;
    if (!set.done && !hasLoggedReps(set)) return toast("Enter reps before completing the set.", "danger");
    set.done = !set.done;
    if (set.done && state.settings.autoWeightSuggestions) {
      const index = exercise.sets.findIndex(item => item.id === set.id), next = exercise.sets.slice(index + 1).find(item => !item.done);
      if (next && !number(next.weight) && number(set.weight)) {
        next.weight = adjustWeight(set.weight, set.difficulty || "heavy", exercise);
        toast(`${difficultyLabel(set.difficulty) || "Heavy"} set: next weight suggested at ${next.weight} ${unitLabel()}.`);
      }
      if (set.difficulty === "fail") toast("Failed rep logged. The next suggestion is reduced; continuing is allowed, but do not repeat the same failed load.", "danger", 4200);
    }
    autosaveSession(); renderActiveExercises();
    if (set.done && state.settings.autoStartRest && number(exercise.restSeconds) > 0) startRestTimer(exercise.restSeconds);
  }

  function addAttempt(blockId) { const block = findThrowBlock(blockId); if (!block || block.attempts.length >= block.targetMax) return; block.attempts.push(attemptRecord()); autosaveSession(); renderThrowBlocks(); }
  function removeAttempt(blockId) { const block = findThrowBlock(blockId); if (!block || block.attempts.length <= 1) return; block.attempts.pop(); autosaveSession(); renderThrowBlocks(); }
  function toggleAttempt(blockId, attemptId) { const attempt = findThrowBlock(blockId)?.attempts.find(item => item.id === attemptId); if (!attempt) return; attempt.done = !attempt.done; autosaveSession(); renderThrowBlocks(); }
  function addThrowBlock() {
    openModal("PRACTICE BLOCK", "Add a throws block", `<label>Block name<input id="newBlockName" placeholder="Power throws"></label><div class="field-grid three"><label>Implement<select id="newBlockImplement"><option>Discus</option><option>Shot Put</option><option>Hammer</option><option>Weight Throw</option><option>Medicine Ball</option><option>Mixed</option></select></label><label>Minimum throws<input id="newBlockMin" type="number" min="1" max="20" value="4"></label><label>Maximum throws<input id="newBlockMax" type="number" min="1" max="24" value="8"></label></div><label>Main cue<input id="newBlockCue" placeholder="One technical focus"></label><div class="modal-actions"><button class="button primary" data-action="save-throw-block">Add block</button><button class="button secondary" data-action="close-modal">Cancel</button></div>`);
  }
  function saveThrowBlock() {
    const name = $("#newBlockName").value.trim(); if (!name) return toast("Name the practice block.", "danger");
    runtime.workout.blocks.push(practiceBlockRecord({ name, implement: $("#newBlockImplement").value, targetMin: $("#newBlockMin").value, targetMax: $("#newBlockMax").value, cue: $("#newBlockCue").value.trim() }));
    autosaveSession(); closeModal(); renderThrowBlocks();
  }
  function removeThrowBlock(id) { const block = findThrowBlock(id); openConfirmModal("Remove practice block?", `${block?.name || "This block"} and its attempts will be removed.`, () => { runtime.workout.blocks = runtime.workout.blocks.filter(item => item.id !== id); autosaveSession(); closeModal(); renderThrowBlocks(); }, "Remove"); }

  function openExerciseMenu(exerciseId) {
    const exercise = findActiveExercise(exerciseId), index = runtime.workout.exercises.findIndex(item => item.id === exerciseId); if (!exercise) return;
    openModal("EXERCISE", exercise.name, `<div class="menu-list"><button class="button secondary" data-action="move-exercise-up" data-id="${exerciseId}" ${index === 0 ? "disabled" : ""}>↑ Move up</button><button class="button secondary" data-action="move-exercise-down" data-id="${exerciseId}" ${index === runtime.workout.exercises.length - 1 ? "disabled" : ""}>↓ Move down</button><button class="button secondary" data-action="duplicate-exercise" data-id="${exerciseId}">Duplicate exercise</button><button class="button secondary" data-action="set-rest-time" data-id="${exerciseId}">Rest: ${formatDuration(exercise.restSeconds)}</button><button class="button danger-ghost" data-action="remove-exercise" data-id="${exerciseId}">Remove exercise</button></div>`);
  }
  function moveExercise(id, direction) { const index = runtime.workout.exercises.findIndex(item => item.id === id), next = index + direction; if (index < 0 || next < 0 || next >= runtime.workout.exercises.length) return; [runtime.workout.exercises[index], runtime.workout.exercises[next]] = [runtime.workout.exercises[next], runtime.workout.exercises[index]]; autosaveSession(); closeModal(); renderActiveExercises(); }
  function removeExercise(id) { const exercise = findActiveExercise(id); openConfirmModal("Remove exercise?", `${exercise?.name || "This exercise"} and its sets will be removed.`, () => { runtime.workout.exercises = runtime.workout.exercises.filter(item => item.id !== id); autosaveSession(); closeModal(); renderActiveExercises(); }, "Remove"); }

  function finishWorkout() {
    if (!runtime.workout || runtime.workout.sessionType === "throws") return;
    const logged = workoutSets(runtime.workout).filter(hasLoggedReps); if (!runtime.workout.exercises.length || !logged.length) return toast("Log at least one set before finishing.", "danger");
    const incomplete = logged.filter(set => !set.done).length;
    if (incomplete) return openConfirmModal("Finish with unchecked sets?", `${incomplete} logged set${incomplete === 1 ? " is" : "s are"} unchecked but will still be saved.`, completeSessionSave, "Finish workout");
    completeSessionSave();
  }
  function finishPractice() {
    if (!runtime.workout || runtime.workout.sessionType !== "throws") return;
    if (!completedThrows(runtime.workout)) return toast("Complete at least one throw before finishing.", "danger");
    completeSessionSave();
  }

  function detectPRs(workout) {
    if (workout.sessionType === "throws") return [];
    const results = [];
    for (const exercise of workout.exercises) {
      const currentSets = exercise.sets.filter(set => number(set.reps) > 0 && number(set.weight) > 0); if (!currentSets.length) continue;
      const previousSets = state.workouts.filter(item => item.sessionType !== "throws").flatMap(item => (item.exercises || []).filter(entry => entry.exerciseId === exercise.exerciseId || entry.name === exercise.name).flatMap(entry => entry.sets || [])).filter(set => number(set.reps) > 0 && number(set.weight) > 0);
      const oldMax = Math.max(0, ...previousSets.map(set => number(set.weight))), oldE = Math.max(0, ...previousSets.map(set => e1rm(set.weight, set.reps)));
      const curMax = Math.max(0, ...currentSets.map(set => number(set.weight))), curE = Math.max(0, ...currentSets.map(set => e1rm(set.weight, set.reps)));
      if (curMax > oldMax && oldMax > 0) results.push(`${exercise.name}: heaviest weight PR (${curMax} ${unitLabel()})`);
      if (curE > oldE * 1.005 && oldE > 0) results.push(`${exercise.name}: estimated 1RM PR (${Math.round(curE)} ${unitLabel()})`);
      if (!previousSets.length) results.push(`${exercise.name}: first logged performance`);
    }
    return [...new Set(results)];
  }

  function completeSessionSave() {
    closeModal(); const session = runtime.workout, now = new Date();
    session.name = session.name.trim() || (session.sessionType === "throws" ? "Throws Practice" : "Workout"); session.endTime = localTime(now); session.finishedAt = now.toISOString(); session.durationSec = Math.max(0, Math.round((now - new Date(session.startedAt)) / 1000));
    if (session.sessionType === "lift") session.exercises = session.exercises.map(exercise => ({ ...exercise, sets: exercise.sets.filter(set => hasLoggedReps(set) || number(set.weight) > 0 || set.done) })).filter(exercise => exercise.sets.length);
    else session.blocks = session.blocks.map(block => ({ ...block, attempts: block.attempts.filter(attempt => attempt.done || attempt.mark || attempt.note) })).filter(block => block.attempts.length);
    const prs = detectPRs(session); state.workouts.unshift(clone(session)); state.draft = null; runtime.workout = null; clearInterval(runtime.workoutTick); saveState(true); switchView("home");
    const metricHtml = session.sessionType === "throws" ? `<div class="metric-grid"><div class="metric-card"><strong>${completedThrows(session)}</strong><span>Throws</span></div><div class="metric-card"><strong>${session.blocks.length}</strong><span>Blocks</span></div><div class="metric-card"><strong>${formatDuration(session.durationSec)}</strong><span>Duration</span></div></div>` : `<div class="metric-grid"><div class="metric-card"><strong>${workoutCompletedSets(session)}</strong><span>Sets</span></div><div class="metric-card"><strong>${formatNumber(workoutVolume(session))}</strong><span>${unitLabel()} volume</span></div><div class="metric-card"><strong>${formatDuration(session.durationSec)}</strong><span>Duration</span></div></div>`;
    openModal("SESSION COMPLETE", session.name, `${metricHtml}${prs.length ? `<div class="pr-banner">🏆 ${prs.map(escapeHtml).join("<br>")}</div>` : `<p class="muted">Saved. The next plan will use this information.</p>`}<div class="modal-actions"><button class="button primary" data-action="close-modal">Done</button><button class="button secondary" data-action="view-workout" data-id="${session.id}">View session</button></div>`);
  }
  function saveDraftAction() { if (!runtime.workout) return; autosaveSession(); toast("Session draft saved.", "good"); switchView("home"); }
  function discardWorkout() { if (!runtime.workout) return; openConfirmModal("Discard session?", "This removes the current draft and cannot be undone.", () => { runtime.workout = null; state.draft = null; clearInterval(runtime.workoutTick); saveState(true); closeModal(); switchView("home"); }, "Discard"); }

  function renderTemplates() {
    const list = $("#templateList"), mode = state.settings.trainingMode, venue = state.settings.venueMode;
    const order = ["Recommended", "Strength", "Hypertrophy", "Power", "Throws", "Plyometrics", "Recovery", "Custom"];
    const groups = new Map();
    state.templates.forEach(template => {
      const category = template.category || "Custom"; if (!groups.has(category)) groups.set(category, []); groups.get(category).push(template);
    });
    const sorted = [...groups.entries()].sort((a,b) => (order.indexOf(a[0]) < 0 ? 99 : order.indexOf(a[0])) - (order.indexOf(b[0]) < 0 ? 99 : order.indexOf(b[0])) || a[0].localeCompare(b[0]));
    list.innerHTML = sorted.map(([category, templates]) => `<section class="template-group"><div class="template-group-heading"><span>${escapeHtml(category)}</span><small>${templates.length} plan${templates.length === 1 ? "" : "s"}</small></div>${templates.map(template => {
      const recommended = (template.modeTags || []).includes(mode) && ((template.modeTags || []).includes(venue) || template.sessionType !== "throws");
      const detail = template.sessionType === "throws" ? (template.blocks || []).map(block => `<li>${escapeHtml(block.name)} — ${block.targetMin}–${block.targetMax} attempts</li>`).join("") : (template.exercises || []).map(item => `<li>${escapeHtml(item.exerciseName)} — ${item.sets} × ${escapeHtml(item.reps || "—")}</li>`).join("");
      return `<div class="template-card ${recommended ? "recommended-template" : ""}"><div class="list-row"><div class="grow"><div class="pill-row"><span class="pill">${template.sessionType === "throws" ? "Practice tracker" : "Set tracker"}</span>${recommended ? `<span class="pill">Fits current mode</span>` : ""}</div><h3 class="list-title">${escapeHtml(template.name)}</h3><div class="list-meta">${escapeHtml(template.description || "")}</div></div><button class="button primary compact" data-action="start-template" data-id="${template.id}">Start</button></div><ol class="template-exercises">${detail}</ol><div class="template-actions">${template.sessionType === "lift" ? `<button class="button secondary compact" data-action="edit-template" data-id="${template.id}">Edit</button>` : ""}<button class="button secondary compact" data-action="duplicate-template" data-id="${template.id}">Duplicate</button>${template.builtIn ? "" : `<button class="button danger-ghost compact" data-action="delete-template" data-id="${template.id}">Delete</button>`}</div></div>`;
    }).join("")}</section>`).join("");
  }

  function chooseTemplateType() { openModal("NEW PLAN", "What are you building?", `<div class="choice-grid"><button class="choice-card" data-action="new-lift-template"><strong>Lift routine</strong><span>Exercises with sets, reps, weight, and difficulty</span></button><button class="choice-card" data-action="new-throw-template"><strong>Throws practice</strong><span>Practice blocks with 4–8 attempt tracking</span></button></div><div class="modal-actions"><button class="button secondary" data-action="close-modal">Cancel</button></div>`); }
  function openTemplateEditor(templateId = null) {
    const existing = state.templates.find(item => item.id === templateId);
    runtime.templateDraft = existing ? clone(existing) : { id: uid(), sessionType: "lift", name: "", category: "Custom", description: "", duration: 60, exercises: [] };
    if (runtime.templateDraft.sessionType === "throws") return renderThrowTemplateEditor();
    renderLiftTemplateEditor();
  }
  function renderLiftTemplateEditor() {
    const template = runtime.templateDraft;
    openModal("ROUTINE BUILDER", template.name || "New lift routine", `<div class="field-grid three"><label>Name<input id="templateNameInput" value="${escapeHtml(template.name)}" placeholder="Lower Strength"></label><label>Type<select id="templateCategoryInput">${["Strength","Hypertrophy","Power","Plyometrics","Recovery","Custom"].map(category => `<option ${category === (template.category || "Custom") ? "selected" : ""}>${category}</option>`).join("")}</select></label><label>Minutes<input id="templateDurationInput" type="number" min="10" max="180" value="${template.duration || 60}"></label></div><label>Description<textarea id="templateDescriptionInput" rows="2">${escapeHtml(template.description || "")}</textarea></label><div class="section-heading" style="margin-top:16px"><h3 style="margin:0">Exercises</h3><button class="button secondary compact" data-action="template-add-exercise">＋ Add</button></div><div id="templateExerciseRows">${template.exercises.length ? template.exercises.map((item,index) => `<div class="card mini-builder" data-template-item-id="${item.id}"><div class="list-row"><strong>${escapeHtml(item.exerciseName)}</strong><div><button class="icon-button" data-action="template-move-up" data-id="${item.id}" ${index===0?"disabled":""}>↑</button><button class="icon-button" data-action="template-move-down" data-id="${item.id}" ${index===template.exercises.length-1?"disabled":""}>↓</button><button class="icon-button" data-action="template-remove-exercise" data-id="${item.id}">✕</button></div></div><div class="field-grid three"><label>Sets<input type="number" min="1" max="20" value="${item.sets}" data-template-id="${item.id}" data-template-field="sets"></label><label>Reps<input value="${escapeHtml(item.reps)}" data-template-id="${item.id}" data-template-field="reps"></label><label>Rest sec<input type="number" min="0" max="900" value="${item.restSeconds}" data-template-id="${item.id}" data-template-field="restSeconds"></label></div><label>Note<input value="${escapeHtml(item.notes || "")}" data-template-id="${item.id}" data-template-field="notes"></label></div>`).join("") : `<p class="muted">No exercises yet.</p>`}</div><div class="modal-actions"><button class="button primary" data-action="save-template">Save routine</button><button class="button secondary" data-action="close-modal">Cancel</button></div>`);
  }
  function renderThrowTemplateEditor() {
    const template = runtime.templateDraft;
    openModal("PRACTICE BUILDER", template.name || "New throws practice", `<div class="field-grid three"><label>Name<input id="templateNameInput" value="${escapeHtml(template.name)}" placeholder="Hammer technique"></label><label>Implement<select id="throwTemplateImplement"><option ${template.implement==="Discus"?"selected":""}>Discus</option><option ${template.implement==="Shot Put"?"selected":""}>Shot Put</option><option ${template.implement==="Hammer"?"selected":""}>Hammer</option><option ${template.implement==="Weight Throw"?"selected":""}>Weight Throw</option><option ${template.implement==="Mixed"?"selected":""}>Mixed</option></select></label><label>Minutes<input id="templateDurationInput" type="number" min="10" max="180" value="${template.duration || 60}"></label></div><label>Description<textarea id="templateDescriptionInput" rows="2">${escapeHtml(template.description || "")}</textarea></label><div class="section-heading" style="margin-top:16px"><h3 style="margin:0">Practice blocks</h3><button class="button secondary compact" data-action="template-add-block">＋ Block</button></div>${(template.blocks || []).map((block,index) => `<div class="card mini-builder"><div class="list-row"><strong>Block ${index+1}</strong><button class="icon-button" data-action="template-remove-block" data-id="${block.id}">✕</button></div><label>Name<input value="${escapeHtml(block.name)}" data-block-template-id="${block.id}" data-block-template-field="name"></label><div class="field-grid three"><label>Min<input type="number" value="${block.targetMin}" data-block-template-id="${block.id}" data-block-template-field="targetMin"></label><label>Max<input type="number" value="${block.targetMax}" data-block-template-id="${block.id}" data-block-template-field="targetMax"></label><label>Implement<input value="${escapeHtml(block.implement || template.implement || "Mixed")}" data-block-template-id="${block.id}" data-block-template-field="implement"></label></div><label>Cue<input value="${escapeHtml(block.cue || "")}" data-block-template-id="${block.id}" data-block-template-field="cue"></label></div>`).join("")}<div class="modal-actions"><button class="button primary" data-action="save-template">Save practice</button><button class="button secondary" data-action="close-modal">Cancel</button></div>`);
  }
  function saveTemplate() {
    const draft = runtime.templateDraft; if (!draft) return;
    draft.name = $("#templateNameInput")?.value.trim() || draft.name; draft.description = $("#templateDescriptionInput")?.value.trim() || ""; draft.duration = clamp(number($("#templateDurationInput")?.value) || 60, 10, 180);
    if (draft.sessionType === "throws") { draft.implement = $("#throwTemplateImplement")?.value || draft.implement || "Mixed"; draft.category = "Throws"; draft.venue = ["Weight Throw"].includes(draft.implement) ? "indoor" : "outdoor"; if (!draft.blocks?.length) return toast("Add at least one practice block.", "danger"); }
    else { draft.category = $("#templateCategoryInput")?.value || "Custom"; if (!draft.exercises.length) return toast("Add at least one exercise.", "danger"); }
    if (!draft.name) return toast("Give the plan a name.", "danger"); draft.builtIn = false;
    const index = state.templates.findIndex(item => item.id === draft.id); if (index >= 0) state.templates[index] = clone(draft); else state.templates.push(clone(draft));
    saveState(true); closeModal(); renderTemplates(); toast("Plan saved.", "good");
  }
  function moveTemplateExercise(id, direction) { const list = runtime.templateDraft.exercises, index = list.findIndex(item => item.id === id), next = index + direction; if (index < 0 || next < 0 || next >= list.length) return; [list[index],list[next]]=[list[next],list[index]]; renderLiftTemplateEditor(); }
  function duplicateTemplate(id) { const source = state.templates.find(item => item.id === id); if (!source) return; const copy = clone(source); copy.id = uid(); copy.name += " Copy"; copy.builtIn = false; if (copy.exercises) copy.exercises = copy.exercises.map(item => ({...item,id:uid()})); if (copy.blocks) copy.blocks = copy.blocks.map(item => ({...item,id:uid()})); state.templates.push(copy); saveState(true); renderTemplates(); toast("Plan duplicated."); }
  function deleteTemplate(id) { const template = state.templates.find(item => item.id === id); openConfirmModal("Delete plan?", `${template?.name || "This plan"} will be deleted.`, () => { state.templates = state.templates.filter(item => item.id !== id); saveState(true); closeModal(); renderTemplates(); }, "Delete"); }

  function exerciseCategories() { return ["All", ...new Set(state.exercises.map(exercise => exercise.category).filter(Boolean))].sort((a,b) => a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b)); }
  function exercisePickerMatches() { const query = runtime.exercisePickerQuery.trim().toLowerCase(); return state.exercises.filter(exercise => (runtime.exercisePickerCategory === "All" || exercise.category === runtime.exercisePickerCategory) && (!query || `${exercise.name} ${exercise.category} ${exercise.equipment}`.toLowerCase().includes(query))).slice(0,100); }
  function exercisePickerRowsHtml() { const matches = exercisePickerMatches(); return matches.length ? matches.map(exercise => `<div class="picker-row"><div class="grow"><strong>${escapeHtml(exercise.name)}</strong><div class="list-meta">${escapeHtml(exercise.category)} · ${escapeHtml(exercise.equipment || "Other")}</div></div><button class="button primary compact" data-action="pick-exercise" data-id="${exercise.id}">Add</button></div>`).join("") : `<p class="muted">No exercises match your search.</p>`; }
  function openExercisePicker(mode = "workout") { runtime.exercisePickerMode = mode; runtime.exercisePickerQuery = ""; runtime.exercisePickerCategory = "All"; renderExercisePicker(); }
  function updateExercisePickerResults() { const results = $("#exercisePickerResults"); if (results) results.innerHTML = exercisePickerRowsHtml(); $$(".category-tab", $("#modalContent")).forEach(button => button.classList.toggle("active", button.dataset.category === runtime.exercisePickerCategory)); const count = $("#exercisePickerCount"); if (count) count.textContent = `${exercisePickerMatches().length} exercises`; }
  function renderExercisePicker() {
    openModal("EXERCISE LIBRARY", "Add exercise", `<label class="search-field"><span>⌕</span><input id="exercisePickerSearch" value="${escapeHtml(runtime.exercisePickerQuery)}" placeholder="Search exercises" autocomplete="off" autocorrect="off" spellcheck="false"></label><div class="picker-summary"><span id="exercisePickerCount">${exercisePickerMatches().length} exercises</span><span>Search stays focused while you type.</span></div><div class="category-tabs">${exerciseCategories().map(item => `<button class="category-tab ${item === runtime.exercisePickerCategory ? "active" : ""}" data-action="picker-category" data-category="${escapeHtml(item)}">${escapeHtml(item)}</button>`).join("")}</div><div class="exercise-picker-list" id="exercisePickerResults">${exercisePickerRowsHtml()}</div><div class="modal-actions"><button class="button secondary" data-action="new-custom-exercise">＋ Custom exercise</button><button class="button secondary" data-action="close-modal">Close</button></div>`);
    const search = $("#exercisePickerSearch"); search?.addEventListener("input", event => { runtime.exercisePickerQuery = event.target.value; updateExercisePickerResults(); }); setTimeout(() => search?.focus({ preventScroll:true }),80);
  }
  function chooseExercise(id) { const exercise = state.exercises.find(item => item.id === id); if (!exercise) return; if (runtime.exercisePickerMode === "template") { runtime.templateDraft.exercises.push({ id:uid(), exerciseId:exercise.id, exerciseName:exercise.name, sets:3, reps:"8", restSeconds:state.settings.defaultRestSeconds, notes:"" }); renderLiftTemplateEditor(); } else addExerciseToWorkout(exercise); }
  function openCustomExerciseForm() { openModal("CUSTOM EXERCISE", "Create exercise", `<label>Name<input id="customExerciseName"></label><label>Category<select id="customExerciseCategory">${exerciseCategories().filter(item=>item!=="All").map(item=>`<option>${escapeHtml(item)}</option>`).join("")}<option>Custom</option></select></label><label>Equipment<input id="customExerciseEquipment"></label><div class="modal-actions"><button class="button primary" data-action="save-custom-exercise">Create and add</button><button class="button secondary" data-action="close-modal">Cancel</button></div>`); }
  function saveCustomExercise() { const name=$("#customExerciseName").value.trim(); if(!name)return toast("Enter an exercise name.","danger"); if(findExerciseByNameIn(state.exercises,name))return toast("That exercise already exists.","danger"); const exercise={id:uid(),name,category:$("#customExerciseCategory").value||"Custom",equipment:$("#customExerciseEquipment").value.trim()||"Other",custom:true}; state.exercises.push(exercise); saveState(true); chooseExercise(exercise.id); }

  function renderHistory() {
    const monthSelect=$("#historyMonthFilter"), current=monthSelect.value||"all", months=[...new Set(state.workouts.map(workout=>workout.date.slice(0,7)))].sort().reverse();
    monthSelect.innerHTML=`<option value="all">All months</option>${months.map(month=>{const[y,m]=month.split("-").map(Number);return `<option value="${month}">${new Date(y,m-1,1).toLocaleDateString(undefined,{month:"long",year:"numeric"})}</option>`}).join("")}`; monthSelect.value=months.includes(current)?current:"all";
    const query=$("#historySearchInput").value.trim().toLowerCase(), month=monthSelect.value;
    const filtered=state.workouts.filter(session=>{const content=session.sessionType==="throws"?(session.blocks||[]).map(block=>block.name).join(" "):(session.exercises||[]).map(exercise=>exercise.name).join(" ");return(!query||`${session.name} ${content}`.toLowerCase().includes(query))&&(month==="all"||session.date.startsWith(month));});
    $("#historyList").innerHTML=filtered.length?filtered.map(sessionListItem).join(""):emptyBlock("No matching sessions","Try a different search or month.");
  }
  function viewWorkout(id) {
    const session=state.workouts.find(item=>item.id===id); if(!session)return;
    if(session.sessionType==="throws"){
      const best=Math.max(0,...practiceAttempts(session,true).filter(a=>a.result==="clean").map(a=>number(a.mark)));
      openModal("PRACTICE DETAILS",session.name,`<div class="list-meta">${formatDate(session.date)}${session.startTime?` · ${formatTime(session.startTime)}`:""}${session.durationSec?` · ${formatDuration(session.durationSec)}`:""}</div><div class="metric-grid"><div class="metric-card"><strong>${completedThrows(session)}</strong><span>Throws</span></div><div class="metric-card"><strong>${best||"—"}</strong><span>Best ${escapeHtml(session.markUnit||"")}</span></div><div class="metric-card"><strong>${session.blocks.length}</strong><span>Blocks</span></div></div>${session.blocks.map(block=>`<div class="detail-exercise"><strong>${escapeHtml(block.name)}</strong><div class="detail-set-grid">${block.attempts.filter(a=>a.done).map((a,index)=>`<span class="detail-set">${index+1}. ${a.result}${a.mark?` · ${escapeHtml(a.mark)} ${escapeHtml(session.markUnit)}`:""}${a.quality?` · ${escapeHtml(a.quality)}`:""}</span>`).join("")}</div></div>`).join("")}${session.notes?`<div class="warning-box"><strong>Practice notes</strong><p>${escapeHtml(session.notes)}</p></div>`:""}<div class="modal-actions"><button class="button primary" data-action="repeat-workout" data-id="${session.id}">Repeat practice</button><button class="button secondary" data-action="close-modal">Close</button><button class="button danger-ghost" data-action="delete-workout" data-id="${session.id}">Delete</button></div>`);
    } else {
      openModal("WORKOUT DETAILS",session.name,`<div class="list-meta">${formatDate(session.date)}${session.startTime?` · ${formatTime(session.startTime)}`:""}${session.durationSec?` · ${formatDuration(session.durationSec)}`:""}</div><div class="metric-grid"><div class="metric-card"><strong>${workoutCompletedSets(session)}</strong><span>Sets</span></div><div class="metric-card"><strong>${formatNumber(workoutVolume(session))}</strong><span>${unitLabel()} volume</span></div><div class="metric-card"><strong>${session.exercises.length}</strong><span>Exercises</span></div></div>${session.exercises.map(exercise=>`<div class="detail-exercise"><strong>${escapeHtml(exercise.name)}</strong><div class="detail-set-grid">${exercise.sets.map((set,index)=>`<span class="detail-set">${index+1}. ${escapeHtml(set.weight||"0")} × ${escapeHtml(set.reps||"0")}${set.difficulty?` · ${difficultyLabel(set.difficulty)}`:""}</span>`).join("")}</div>${exercise.notes?`<p class="muted small">${escapeHtml(exercise.notes)}</p>`:""}</div>`).join("")}${session.notes?`<div class="warning-box"><strong>Notes</strong><p>${escapeHtml(session.notes)}</p></div>`:""}<div class="modal-actions"><button class="button primary" data-action="repeat-workout" data-id="${session.id}">Repeat workout</button><button class="button secondary" data-action="close-modal">Close</button><button class="button danger-ghost" data-action="delete-workout" data-id="${session.id}">Delete</button></div>`);
    }
  }
  function repeatWorkout(id) { const source=state.workouts.find(item=>item.id===id); if(!source)return; let session;if(source.sessionType==="throws"){session=newPractice(source.name);session.implement=source.implement;session.venue=source.venue;session.markUnit=source.markUnit;session.blocks=source.blocks.map(block=>({...clone(block),id:uid(),attempts:Array.from({length:block.targetMin||4},attemptRecord)}));}else{session=newLift(source.name);session.exercises=source.exercises.map(entry=>({id:uid(),exerciseId:entry.exerciseId,name:entry.name,category:entry.category,notes:"",restSeconds:entry.restSeconds||120,sets:entry.sets.map(set=>({id:uid(),type:set.type||"working",weight:set.weight||"",reps:"",targetReps:set.reps||set.targetReps||"",difficulty:"",done:false}))}));}closeModal();beginSession(session);}
  function deleteWorkout(id){openConfirmModal("Delete session?","This session will be permanently removed.",()=>{state.workouts=state.workouts.filter(item=>item.id!==id);saveState(true);closeModal();renderHistory();renderHome();toast("Session deleted.");},"Delete");}

  function progressExerciseIds(){const ids=[],seen=new Set();state.workouts.filter(w=>w.sessionType!=="throws").forEach(workout=>(workout.exercises||[]).forEach(exercise=>{const key=exercise.exerciseId||exercise.name;if(!seen.has(key)){seen.add(key);ids.push({id:key,name:exercise.name});}}));return ids.sort((a,b)=>a.name.localeCompare(b.name));}
  function exerciseSessions(key){return state.workouts.filter(w=>w.sessionType!=="throws").slice().reverse().flatMap(workout=>{const entries=(workout.exercises||[]).filter(exercise=>(exercise.exerciseId||exercise.name)===key);const sets=entries.flatMap(exercise=>exercise.sets).filter(set=>number(set.reps)>0);if(!sets.length)return[];return[{date:workout.date,maxWeight:Math.max(0,...sets.map(set=>number(set.weight))),e1rm:Math.max(0,...sets.map(set=>e1rm(set.weight,set.reps))),volume:sets.reduce((sum,set)=>sum+number(set.weight)*number(set.reps),0),sets:sets.length,topSet:sets.slice().sort((a,b)=>e1rm(b.weight,b.reps)-e1rm(a.weight,a.reps))[0]}];});}
  function renderProgress(){const options=progressExerciseIds(),select=$("#progressExerciseSelect"),previous=select.value;select.innerHTML=options.length?options.map(item=>`<option value="${item.id}">${escapeHtml(item.name)}</option>`).join(""):`<option value="">No lift data yet</option>`;if(options.some(item=>item.id===previous))select.value=previous;renderProgressDetails();renderBodyWeightSummary();renderThrowProgress();}
  function renderProgressDetails(){const key=$("#progressExerciseSelect").value,sessions=exerciseSessions(key),cards=$("#progressMetricCards");if(!sessions.length){cards.innerHTML="";$("#progressSessionList").innerHTML=emptyBlock("No lift progress yet","Complete at least one weighted set.");renderProgressChart();return;}const bestWeight=Math.max(...sessions.map(s=>s.maxWeight)),bestE=Math.max(...sessions.map(s=>s.e1rm)),last=sessions.at(-1);cards.innerHTML=[[bestWeight,`Best ${unitLabel()}`],[Math.round(bestE),"Best estimated 1RM"],[last.sets,"Latest sets"]].map(([v,l])=>`<div class="metric-card"><strong>${v}</strong><span>${l}</span></div>`).join("");$("#progressSessionList").innerHTML=sessions.slice().reverse().slice(0,12).map(s=>`<div class="list-item"><div class="list-row"><strong>${formatDate(s.date)}</strong><span>${s.maxWeight} ${unitLabel()} · e1RM ${Math.round(s.e1rm)}</span></div></div>`).join("");renderProgressChart();}
  function canvasLine(canvas,points,label){if(!canvas)return;const rect=canvas.getBoundingClientRect(),ratio=devicePixelRatio||1,width=Math.max(300,rect.width||600),height=260;canvas.width=width*ratio;canvas.height=height*ratio;const ctx=canvas.getContext("2d");ctx.scale(ratio,ratio);ctx.clearRect(0,0,width,height);const style=getComputedStyle(document.documentElement),line=style.getPropertyValue("--line-strong"),accent=style.getPropertyValue("--accent"),text=style.getPropertyValue("--muted");ctx.strokeStyle=line;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(42,15);ctx.lineTo(42,height-35);ctx.lineTo(width-12,height-35);ctx.stroke();if(!points.length){ctx.fillStyle=text;ctx.font="14px system-ui";ctx.fillText("No data yet",55,60);return;}const vals=points.map(p=>p.value),min=Math.min(...vals),max=Math.max(...vals),range=Math.max(1,max-min);ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.beginPath();points.forEach((p,i)=>{const x=42+(i/Math.max(1,points.length-1))*(width-65),y=15+(1-(p.value-min)/range)*(height-60);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);});ctx.stroke();ctx.fillStyle=text;ctx.font="12px system-ui";ctx.fillText(label,45,13);ctx.fillText(String(Math.round(max)),5,22);ctx.fillText(String(Math.round(min)),5,height-38);}
  function renderProgressChart(){const key=$("#progressExerciseSelect").value,sessions=exerciseSessions(key),metric=$("#chartMetricSelect").value||"e1rm",label=metric==="e1rm"?"Estimated 1RM":metric==="maxWeight"?"Top weight":"Session volume";$("#chartTitle").textContent=label;$("#chartSubtitle").textContent=sessions.length?`${sessions.length} logged session${sessions.length===1?"":"s"}`:"";canvasLine($("#progressChart"),sessions.map(s=>({value:s[metric]})),label);}
  function bodyWeightPoints(){return state.workouts.filter(w=>w.sessionType!=="throws"&&number(w.bodyWeight)>0).slice().reverse().map(w=>({date:w.date,value:number(w.bodyWeight)}));}
  function renderBodyWeightChart(){canvasLine($("#bodyWeightChart"),bodyWeightPoints(),`Bodyweight (${unitLabel()})`);}
  function renderBodyWeightSummary(){const points=bodyWeightPoints();$("#bodyWeightSummary").textContent=points.length?`${points.length} entries · latest ${points.at(-1).value} ${unitLabel()}`:"Bodyweight is optional and is only used for your private trend chart.";}
  function renderThrowProgress(){const practices=state.workouts.filter(w=>w.sessionType==="throws"),events=new Map();practices.forEach(p=>practiceAttempts(p,true).filter(a=>a.result==="clean"&&number(a.mark)>0).forEach(a=>{const key=`${p.implement||"Throws"}|${p.markUnit||""}`,old=events.get(key)||0;events.set(key,Math.max(old,number(a.mark)));}));$("#throwProgressContent").innerHTML=practices.length?`<div class="metric-grid"><div class="metric-card"><strong>${practices.length}</strong><span>Practices</span></div><div class="metric-card"><strong>${practices.reduce((s,p)=>s+completedThrows(p),0)}</strong><span>Throws logged</span></div><div class="metric-card"><strong>${events.size}</strong><span>Events with marks</span></div></div>${[...events.entries()].map(([key,best])=>{const[event,unit]=key.split("|");return `<div class="list-item"><div class="list-row"><strong>${escapeHtml(event)}</strong><span class="pr">Best ${best} ${escapeHtml(unit)}</span></div></div>`}).join("")}`:emptyBlock("No throws data yet","Complete a practice and enter marks to see event bests.");}

  function openGoalEditor(id=null){const goal=state.goals.find(item=>item.id===id)||{id:uid(),title:"",category:"Throw distance",current:"",target:"",unit:"",deadline:"",done:false};openModal("GOAL TRACKER",goal.title||"New goal",`<label>Goal<input id="goalTitle" value="${escapeHtml(goal.title)}" placeholder="Throw 50 meters"></label><div class="field-grid two"><label>Category<select id="goalCategory">${["Throw distance","Lift PR","Consistency","Bodyweight","School / life","Other"].map(c=>`<option ${c===goal.category?"selected":""}>${c}</option>`).join("")}</select></label><label>Deadline<input id="goalDeadline" type="date" value="${escapeHtml(goal.deadline||"")}"></label></div><div class="field-grid three"><label>Current<input id="goalCurrent" type="number" step="0.01" value="${escapeHtml(goal.current)}"></label><label>Target<input id="goalTarget" type="number" step="0.01" value="${escapeHtml(goal.target)}"></label><label>Unit<input id="goalUnit" value="${escapeHtml(goal.unit)}" placeholder="m, lb, sessions"></label></div><div class="modal-actions"><button class="button primary" data-action="save-goal" data-id="${goal.id}">Save goal</button><button class="button secondary" data-action="close-modal">Cancel</button>${id?`<button class="button danger-ghost" data-action="delete-goal" data-id="${goal.id}">Delete</button>`:""}</div>`);}
  function saveGoal(id) {
    const goal = {
      id: id || uid(),
      title: $("#goalTitle").value.trim(),
      category: $("#goalCategory").value,
      current: $("#goalCurrent").value,
      target: $("#goalTarget").value,
      unit: $("#goalUnit").value.trim(),
      deadline: $("#goalDeadline").value,
      done: false
    };
    if (!goal.title) return toast("Name the goal.", "danger");
    const index = state.goals.findIndex(existing => existing.id === id);
    if (index >= 0) {
      goal.done = Boolean(state.goals[index].done);
      state.goals[index] = goal;
    } else {
      state.goals.push(goal);
    }
    saveState(true);
    closeModal();
    renderCoach();
  }
  function deleteGoal(id){state.goals=state.goals.filter(g=>g.id!==id);saveState(true);closeModal();renderCoach();}
  function toggleGoal(id){const goal=state.goals.find(g=>g.id===id);if(goal){goal.done=!goal.done;saveState(true);renderGoals();}}
  function renderGoals(){const box=$("#goalList");if(!state.goals.length){box.innerHTML=emptyBlock("No goals yet","Add a lift, throws, consistency, or school-life goal.");return;}box.innerHTML=state.goals.map(goal=>{const current=number(goal.current),target=number(goal.target),percent=target?clamp(current/target*100,0,100):goal.done?100:0;return `<div class="goal-card ${goal.done?"complete":""}"><div class="list-row"><div class="grow"><span class="pill">${escapeHtml(goal.category)}</span><h3>${escapeHtml(goal.title)}</h3><p class="muted small">${target?`${current||0} / ${target} ${escapeHtml(goal.unit||"")}`:"Manual goal"}${goal.deadline?` · due ${formatDate(goal.deadline)}`:""}</p></div><button class="icon-button" data-action="edit-goal" data-id="${goal.id}">✎</button></div><div class="goal-progress"><span style="width:${percent}%"></span></div><button class="text-button" data-action="toggle-goal" data-id="${goal.id}">${goal.done?"Mark active":"Mark complete"}</button></div>`;}).join("");}

  function exportBackup(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});downloadBlob(blob,`liftlog-v4-backup-${localDate()}.json`);}
  function exportCSV(){const rows=[["Session Type","Session","Date","Exercise / Block","Set / Attempt","Weight","Reps","Difficulty / Quality","Mark","Result","Completed","Notes"]];state.workouts.forEach(session=>{if(session.sessionType==="throws"){session.blocks.forEach(block=>block.attempts.forEach((a,index)=>rows.push(["Throws",session.name,session.date,block.name,index+1,"","",a.quality,a.mark,a.result,a.done,session.notes||""])))}else{session.exercises.forEach(exercise=>exercise.sets.forEach((set,index)=>rows.push(["Lift",session.name,session.date,exercise.name,index+1,set.weight,set.reps,set.difficulty,"","",set.done,session.notes||""])))}});const csv=rows.map(row=>row.map(value=>`"${String(value??"").replaceAll('"','""')}"`).join(",")).join("\n");downloadBlob(new Blob([csv],{type:"text/csv"}),`liftlog-v4-${localDate()}.csv`);}
  function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);}
  function importBackup(file){const reader=new FileReader();reader.onload=()=>{try{state=normalizeState(JSON.parse(reader.result));saveState(true);closeModal();applyTheme();renderHome();toast("Backup imported.","good");}catch{toast("That backup file is not valid.","danger");}};reader.readAsText(file);}

  function openSettings(){openModal("SETTINGS",`LiftLog V${APP_VERSION}`,`<div class="field-grid two"><label>Weight unit<select id="settingsUnit"><option value="lb" ${state.settings.unit==="lb"?"selected":""}>Pounds</option><option value="kg" ${state.settings.unit==="kg"?"selected":""}>Kilograms</option></select></label><label>Theme<select id="settingsTheme"><option value="system" ${state.settings.theme==="system"?"selected":""}>System</option><option value="dark" ${state.settings.theme==="dark"?"selected":""}>LiftLog Dark</option><option value="light" ${state.settings.theme==="light"?"selected":""}>LiftLog Light</option><option value="bears" ${state.settings.theme==="bears"?"selected":""}>Bears — Navy & Orange</option><option value="valpo" ${state.settings.theme==="valpo"?"selected":""}>Valparaiso — Brown & Gold</option></select></label></div><label>Default rest seconds<input id="settingsRest" type="number" min="0" max="900" value="${state.settings.defaultRestSeconds}"></label><label class="check-line"><input id="settingsAutoRest" type="checkbox" ${state.settings.autoStartRest?"checked":""}> Auto-start rest timer when a set is checked</label><label class="check-line"><input id="settingsDifficulty" type="checkbox" ${state.settings.difficultyTracking?"checked":""}> Track Easy / Medium / Heavy / Struggle / Fail</label><label class="check-line"><input id="settingsAutoWeight" type="checkbox" ${state.settings.autoWeightSuggestions?"checked":""}> Auto-fill suggested weight for the next set</label><div class="warning-box"><strong>Difficulty guide</strong><p><b>Easy:</b> several clean reps left. <b>Medium:</b> solid work. <b>Heavy:</b> hard but controlled. <b>Struggle:</b> form or speed nearly broke down. <b>Fail:</b> a rep was missed.</p></div><div class="menu-list"><button class="button primary" data-action="export-json">Export full backup</button><label class="button secondary file-button">Import backup<input id="importBackupInput" type="file" accept=".json,application/json"></label><button class="button secondary" data-action="export-csv">Export CSV</button><button class="button danger-ghost" data-action="reset-data">Erase all data</button></div><div class="modal-actions"><button class="button primary" data-action="save-settings">Save settings</button><button class="button secondary" data-action="close-modal">Close</button></div>`);$("#importBackupInput")?.addEventListener("change",e=>{if(e.target.files[0])importBackup(e.target.files[0]);});}
  function saveSettings(){state.settings.unit=$("#settingsUnit").value;state.settings.theme=$("#settingsTheme").value;state.settings.defaultRestSeconds=clamp(number($("#settingsRest").value),0,900);state.settings.autoStartRest=$("#settingsAutoRest").checked;state.settings.difficultyTracking=$("#settingsDifficulty").checked;state.settings.autoWeightSuggestions=$("#settingsAutoWeight").checked;saveState(true);applyTheme();closeModal();renderTrain();renderHome();}
  function resetData(){openConfirmModal("Erase all LiftLog data?","This deletes workouts, practices, readiness logs, goals, custom plans, and settings from this device.",()=>{localStorage.removeItem(APP_KEY);state=initialState();runtime.workout=null;saveState(true);closeModal();applyTheme();switchView("home");},"Erase everything");}

  function startRestTimer(seconds){const duration=clamp(number(seconds)||state.settings.defaultRestSeconds,0,3600);runtime.timer.duration=duration;runtime.timer.remaining=duration;runtime.timer.running=true;runtime.timer.endAt=Date.now()+duration*1000;runTimerInterval();$("#timerDrawer").hidden=false;updateTimerUI();}
  function runTimerInterval(){clearInterval(runtime.timer.interval);runtime.timer.interval=setInterval(()=>{if(!runtime.timer.running)return;runtime.timer.remaining=Math.max(0,Math.ceil((runtime.timer.endAt-Date.now())/1000));if(runtime.timer.remaining<=0){runtime.timer.running=false;clearInterval(runtime.timer.interval);navigator.vibrate?.([150,100,150]);toast("Rest complete.","good");}updateTimerUI();},250);}
  function updateTimerUI(){const timer=runtime.timer;$("#timerDisplay").textContent=formatDuration(timer.remaining);$("#timerToggleButton").textContent=timer.running?"Pause":timer.remaining?"Start":"Reset";const percent=timer.duration?clamp(timer.remaining/timer.duration*100,0,100):0;$("#timerRing").style.setProperty("--timer-progress",`${percent}%`);$("#timerHeaderText").textContent=timer.running?formatDuration(timer.remaining):"";}
  function toggleTimer(){if(runtime.timer.remaining<=0){runtime.timer.remaining=runtime.timer.duration||state.settings.defaultRestSeconds;updateTimerUI();return;}runtime.timer.running=!runtime.timer.running;if(runtime.timer.running){runtime.timer.endAt=Date.now()+runtime.timer.remaining*1000;runTimerInterval();}updateTimerUI();}
  function adjustTimer(delta){runtime.timer.remaining=clamp(runtime.timer.remaining+delta,0,3600);runtime.timer.duration=Math.max(runtime.timer.duration,runtime.timer.remaining);if(runtime.timer.running)runtime.timer.endAt=Date.now()+runtime.timer.remaining*1000;updateTimerUI();}
  function setExerciseRest(id){const exercise=findActiveExercise(id);if(!exercise)return;openModal("REST TIMER",exercise.name,`<label>Rest seconds<input id="exerciseRestInput" type="number" min="0" max="900" step="15" value="${exercise.restSeconds}"></label><div class="timer-presets"><button data-rest-value="60">1:00</button><button data-rest-value="90">1:30</button><button data-rest-value="120">2:00</button><button data-rest-value="180">3:00</button></div><div class="modal-actions"><button class="button primary" data-action="save-exercise-rest" data-id="${id}">Save</button><button class="button secondary" data-action="close-modal">Cancel</button></div>`);}

  function handleAction(button){const action=button.dataset.action,id=button.dataset.id;const actions={
    "start-blank":startBlankWorkout,"start-blank-practice":startBlankPractice,"open-plans":()=>switchView("plans"),"open-history":()=>switchView("history"),"open-coach":()=>switchView("coach"),"resume-draft":resumeDraft,
    "save-readiness":saveReadiness,"start-recommended":startRecommended,"plan-homework":()=>markPlan("homework"),"plan-missed":()=>markPlan("missed"),
    "open-exercise-picker":()=>openExercisePicker("workout"),"finish-workout":finishWorkout,"finish-practice":finishPractice,"save-draft":saveDraftAction,"discard-workout":discardWorkout,"close-modal":closeModal,"confirm-modal":()=>{const cb=window.__liftlogConfirm;window.__liftlogConfirm=null;cb?.();},
    "add-set":()=>addSet(button.dataset.exerciseId),"remove-last-set":()=>removeLastSet(button.dataset.exerciseId),"toggle-set":()=>toggleSet(button.dataset.exerciseId,button.dataset.setId),"apply-suggested-weight":()=>applySuggestedWeight(button.dataset.exerciseId,button.dataset.weight),
    "exercise-menu":()=>openExerciseMenu(button.dataset.exerciseId),"move-exercise-up":()=>moveExercise(id,-1),"move-exercise-down":()=>moveExercise(id,1),"duplicate-exercise":()=>{const source=findActiveExercise(id);if(!source)return;const copy=clone(source);copy.id=uid();copy.sets=copy.sets.map(set=>({...set,id:uid(),done:false}));runtime.workout.exercises.splice(runtime.workout.exercises.findIndex(item=>item.id===id)+1,0,copy);autosaveSession();closeModal();renderActiveExercises();},"remove-exercise":()=>removeExercise(id),"set-rest-time":()=>setExerciseRest(id),"save-exercise-rest":()=>{const ex=findActiveExercise(id);if(!ex)return;ex.restSeconds=clamp(number($("#exerciseRestInput").value),0,900);autosaveSession();closeModal();renderActiveExercises();},
    "add-attempt":()=>addAttempt(button.dataset.blockId),"remove-attempt":()=>removeAttempt(button.dataset.blockId),"toggle-attempt":()=>toggleAttempt(button.dataset.blockId,button.dataset.attemptId),"add-throw-block":addThrowBlock,"save-throw-block":saveThrowBlock,"remove-throw-block":()=>removeThrowBlock(button.dataset.blockId),
    "new-template":chooseTemplateType,"new-lift-template":()=>{runtime.templateDraft={id:uid(),sessionType:"lift",name:"",category:"Custom",description:"",duration:60,exercises:[]};renderLiftTemplateEditor();},"new-throw-template":()=>{runtime.templateDraft={id:uid(),sessionType:"throws",name:"",category:"Throws",description:"",duration:60,implement:"Discus",venue:"outdoor",blocks:[throwBlock("Power throws","Discus",4,8,"")]};renderThrowTemplateEditor();},"edit-template":()=>openTemplateEditor(id),"start-template":()=>startTemplate(id),"duplicate-template":()=>duplicateTemplate(id),"delete-template":()=>deleteTemplate(id),"template-add-exercise":()=>openExercisePicker("template"),"template-add-block":()=>{runtime.templateDraft.blocks.push(throwBlock("New block",runtime.templateDraft.implement||"Mixed",4,8,""));renderThrowTemplateEditor();},"template-remove-block":()=>{runtime.templateDraft.blocks=runtime.templateDraft.blocks.filter(b=>b.id!==id);renderThrowTemplateEditor();},"save-template":saveTemplate,"template-move-up":()=>moveTemplateExercise(id,-1),"template-move-down":()=>moveTemplateExercise(id,1),"template-remove-exercise":()=>{runtime.templateDraft.exercises=runtime.templateDraft.exercises.filter(item=>item.id!==id);renderLiftTemplateEditor();},
    "picker-category":()=>{runtime.exercisePickerCategory=button.dataset.category;updateExercisePickerResults();},"pick-exercise":()=>chooseExercise(id),"new-custom-exercise":openCustomExerciseForm,"save-custom-exercise":saveCustomExercise,
    "view-workout":()=>viewWorkout(id),"repeat-workout":()=>repeatWorkout(id),"delete-workout":()=>deleteWorkout(id),"new-goal":()=>openGoalEditor(),"edit-goal":()=>openGoalEditor(id),"save-goal":()=>saveGoal(id),"delete-goal":()=>deleteGoal(id),"toggle-goal":()=>toggleGoal(id),
    "export-json":exportBackup,"export-csv":exportCSV,"save-settings":saveSettings,"reset-data":resetData
  };actions[action]?.();}

  function bindEvents(){
    $$(".nav-item").forEach(button=>button.addEventListener("click",()=>switchView(button.dataset.nav)));$("#settingsButton").addEventListener("click",openSettings);$("#closeModalButton").addEventListener("click",closeModal);$("#modalBackdrop").addEventListener("click",event=>{if(event.target===$("#modalBackdrop"))closeModal();});document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!$("#modalBackdrop").hidden)closeModal();});
    document.addEventListener("click",event=>{const actionButton=event.target.closest("[data-action]");if(actionButton)handleAction(actionButton);const preset=event.target.closest("[data-timer-preset]");if(preset)startRestTimer(number(preset.dataset.timerPreset));const timerAdd=event.target.closest("[data-timer-add]");if(timerAdd)adjustTimer(number(timerAdd.dataset.timerAdd));const restValue=event.target.closest("[data-rest-value]");if(restValue&&$("#exerciseRestInput"))$("#exerciseRestInput").value=restValue.dataset.restValue;});
    $("#timerHeaderButton").addEventListener("click",()=>{$("#timerDrawer").hidden=false;updateTimerUI();});$("#closeTimerButton").addEventListener("click",()=>{$("#timerDrawer").hidden=true;});$("#timerToggleButton").addEventListener("click",toggleTimer);
    const liftFields={workoutNameInput:"name",workoutDateInput:"date",workoutStartInput:"startTime",bodyWeightInput:"bodyWeight",sleepInput:"sleep",energyInput:"energy",sorenessInput:"soreness",workoutNotesInput:"notes"};Object.entries(liftFields).forEach(([id,field])=>$("#"+id).addEventListener("input",event=>{if(runtime.workout?.sessionType!=="lift")return;runtime.workout[field]=event.target.value;autosaveSession();}));
    const practiceFields={practiceNameInput:"name",practiceDateInput:"date",practiceStartInput:"startTime",practiceImplementInput:"implement",practiceVenueInput:"venue",practiceMarkUnitInput:"markUnit",practiceConditionsInput:"conditions",practiceNotesInput:"notes"};Object.entries(practiceFields).forEach(([id,field])=>$("#"+id).addEventListener("input",event=>{if(runtime.workout?.sessionType!=="throws")return;runtime.workout[field]=event.target.value;autosaveSession();if(field==="markUnit")renderThrowBlocks();}));
    $("#activeExerciseList").addEventListener("input",event=>{const t=event.target;if(t.dataset.setField){const set=findActiveExercise(t.dataset.exerciseId)?.sets.find(item=>item.id===t.dataset.setId);if(set){set[t.dataset.setField]=t.value;autosaveSession();}}else if(t.dataset.exerciseField){const ex=findActiveExercise(t.dataset.exerciseId);if(ex){ex[t.dataset.exerciseField]=t.value;autosaveSession();}}});
    $("#activeExerciseList").addEventListener("change",event=>{const t=event.target;if(t.dataset.setField){const set=findActiveExercise(t.dataset.exerciseId)?.sets.find(item=>item.id===t.dataset.setId);if(set){set[t.dataset.setField]=t.value;autosaveSession();}}});
    $("#throwBlockList").addEventListener("input",event=>{const t=event.target;if(t.dataset.attemptField){const attempt=findThrowBlock(t.dataset.blockId)?.attempts.find(item=>item.id===t.dataset.attemptId);if(attempt){attempt[t.dataset.attemptField]=t.value;autosaveSession();}}});
    $("#throwBlockList").addEventListener("change",event=>{const t=event.target;if(t.dataset.attemptField){const attempt=findThrowBlock(t.dataset.blockId)?.attempts.find(item=>item.id===t.dataset.attemptId);if(attempt){attempt[t.dataset.attemptField]=t.value;autosaveSession();}}});
    $("#modalContent").addEventListener("input",event=>{const t=event.target;if(t.dataset.templateField&&runtime.templateDraft){const item=runtime.templateDraft.exercises.find(e=>e.id===t.dataset.templateId);if(item)item[t.dataset.templateField]=t.value;}if(t.dataset.blockTemplateField&&runtime.templateDraft){const block=runtime.templateDraft.blocks.find(b=>b.id===t.dataset.blockTemplateId);if(block)block[t.dataset.blockTemplateField]=t.value;}if(t.id==="templateNameInput"&&runtime.templateDraft)runtime.templateDraft.name=t.value;if(t.id==="templateDescriptionInput"&&runtime.templateDraft)runtime.templateDraft.description=t.value;});
    $("#historySearchInput").addEventListener("input",renderHistory);$("#historyMonthFilter").addEventListener("change",renderHistory);$("#progressExerciseSelect").addEventListener("change",renderProgressDetails);$("#chartMetricSelect").addEventListener("change",renderProgressChart);$("#trainingModeSelect").addEventListener("change",setTrainingMode);$("#venueModeSelect").addEventListener("change",setTrainingMode);
    window.addEventListener("resize",()=>{if(runtime.view==="progress"){clearTimeout(window.__liftlogResize);window.__liftlogResize=setTimeout(()=>{renderProgressChart();renderBodyWeightChart();},120);}});matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",()=>{if(state.settings.theme==="system")applyTheme();});window.addEventListener("beforeunload",()=>{if(runtime.workout){state.draft=runtime.workout;saveState(true);}});
  }
  function registerServiceWorker(){if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(error=>console.warn(error)));}
  function init(){applyTheme();bindEvents();renderHome();renderTemplates();renderHistory();updateTimerUI();registerServiceWorker();if(migrationOccurred)setTimeout(()=>toast("Your earlier LiftLog data was imported automatically.","good",5000),500);}
  init();
})();
