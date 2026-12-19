// contentStore.js — Separated editable content & state (no personal-data fields)
export const STORAGE_KEY = "pe_equity_store_v1";

export const DEFAULT_CONTENT = {
  meta: {
    dataStatus: "Simulated aggregate sample data - not real school data",
    suppressionMin: 5
  },
  modules: [
    {
      id: "mod-leadership",
      gradeBand: "6-9",
      topic: "Shared Leadership & Captaincy",
      shortExplanation: "Rotates captain, referee, scorer, and equipment lead roles so leadership is shared across all students.",
      wellbeingNote: "Clear role cards reduce social pressure for quieter students and build confidence in turns."
    },
    {
      id: "mod-space",
      gradeBand: "6-9",
      topic: "Zoned Play & Space Balance",
      shortExplanation: "Marks equal playground zones so every group has predictable, fair room to play.",
      wellbeingNote: "Visible boundaries reduce crowding, collisions, and sideline anxiety."
    },
    {
      id: "mod-equipment",
      gradeBand: "6-9",
      topic: "Matched Equipment Sets",
      shortExplanation: "Issues identical equipment kits per group and checks them out and back in together.",
      wellbeingNote: "Guaranteed gear access removes conflict over who gets the best ball or bat."
    },
    {
      id: "mod-activityTime",
      gradeBand: "6-9",
      topic: "Timed Rotations & Active Minutes",
      shortExplanation: "Uses smaller teams and short timed blocks to minimize waiting on the sidelines.",
      wellbeingNote: "Short, inclusive bursts support steady energy and prevent exhaustion."
    }
  ],
  activities: [
    {
      id: "act-role-roster",
      moduleId: "mod-leadership",
      gradeBand: "6-9",
      title: "Rostered Captain & Referee Rotation",
      instructions: "Assign one leadership role (captain, referee, scorer, or equipment lead) per rotation block using a visible roster.",
      adaptations: "Offer co-leads or simple signal cards for students building confidence.",
      reflectionPrompt: "What helped everyone get a fair turn leading today?",
      linkedMeasure: "leadership",
      defaultAction: {
        action: "Rotate captain, referee and scorer roles from a roster so every student leads in turn.",
        owner: "PE teacher",
        startPoint: "Next lesson",
        successCheck: "Leadership gap narrows on re-observation."
      }
    },
    {
      id: "act-zone-map",
      moduleId: "mod-space",
      gradeBand: "6-9",
      title: "Marked Zone Small-Sided Play",
      instructions: "Cone off equal court or field zones and rotate groups between zones every 8 minutes.",
      adaptations: "Allow wider lanes or lower-speed zones for mixed-mobility play.",
      reflectionPrompt: "Did your group feel you had enough space to play comfortably?",
      linkedMeasure: "space",
      defaultAction: {
        action: "Zone the playground so activities run in marked areas with equal space per group.",
        owner: "PE teacher with class leads",
        startPoint: "Next outdoor session",
        successCheck: "Space shares move toward balance."
      }
    },
    {
      id: "act-kit-check",
      moduleId: "mod-equipment",
      gradeBand: "6-9",
      title: "Matched Kit Check-Out",
      instructions: "Give each group a numbered bag with the same count of balls, cones, and bibs.",
      adaptations: "Include lighter or softer foam alternatives in every group kit.",
      reflectionPrompt: "Was the equipment you needed available right when the activity started?",
      linkedMeasure: "equipment",
      defaultAction: {
        action: "Issue equipment in matched sets per group and count it out and back in.",
        owner: "Equipment lead",
        startPoint: "Next lesson",
        successCheck: "Equipment shares even out."
      }
    },
    {
      id: "act-timed-rotations",
      moduleId: "mod-activityTime",
      gradeBand: "6-9",
      title: "3v3 Timed Rotations",
      instructions: "Run 5-minute small-sided games with quick whistle swaps so no one waits longer than one round.",
      adaptations: "Provide a self-paced cooldown station for anyone who wants a brief breather.",
      reflectionPrompt: "How active did you feel during today's session?",
      linkedMeasure: "activityTime",
      defaultAction: {
        action: "Use timed rotations and smaller teams to cut waiting time for everyone.",
        owner: "PE teacher",
        startPoint: "Next unit",
        successCheck: "Active minutes per group converge."
      }
    }
  ],
  observations: [
    {
      id: "obs-g6",
      grade: "6",
      girlsTotal: 16,
      boysTotal: 16,
      leadershipGap: 34,
      spaceGap: 26,
      equipmentGap: 22,
      activityTimeGap: 14,
      isSimulated: true
    },
    {
      id: "obs-g7",
      grade: "7",
      girlsTotal: 15,
      boysTotal: 17,
      leadershipGap: 38,
      spaceGap: 30,
      equipmentGap: 24,
      activityTimeGap: 15,
      isSimulated: true
    },
    {
      id: "obs-g8",
      grade: "8",
      girlsTotal: 18,
      boysTotal: 16,
      leadershipGap: 40,
      spaceGap: 31,
      equipmentGap: 26,
      activityTimeGap: 15,
      isSimulated: true
    },
    {
      id: "obs-g9",
      grade: "9",
      girlsTotal: 14,
      boysTotal: 16,
      leadershipGap: 38,
      spaceGap: 29,
      equipmentGap: 24,
      activityTimeGap: 15.2,
      isSimulated: true
    }
  ],
  studentInputs: [
    {
      id: "inp-sample-1",
      gradeBand: "6-7",
      activityId: "act-role-roster",
      wellbeingCheck: "Good",
      reflectionResponse: "Rotating captain made it much easier to try calling the start of the game.",
      submittedAt: "2026-12-01"
    }
  ]
};

export function suppressGroup(count, min = 5) {
  return typeof count === "number" && count < min ? null : count;
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : structuredClone(DEFAULT_CONTENT);
  } catch {
    return structuredClone(DEFAULT_CONTENT);
  }
}

export function saveStore(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetStore() {
  localStorage.removeItem(STORAGE_KEY);
  return structuredClone(DEFAULT_CONTENT);
}
