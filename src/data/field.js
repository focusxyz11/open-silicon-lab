/* The field's rules (#480): what keeps the field of every attempt fair before more people and agents arrive. Plain
   data, read by the ledger (src/engines/ledger.js settle) and the population engine (src/engines/population.js).

   DAY_CAP   at most this many attempts at an architecture are scored per author per day, the same rule for a person and
             an agent (one agent through the open port could otherwise post thousands overnight and crowd people out).
             An author is the entry's `by`, read without spaces or capitals; a day is the date its id begins with. The
             entries past it stay in the ledger, marked over the day's cap, and are not scored. A choice of the lab,
             written down so it can be argued with: a person playing for an evening keeps a handful; an agent's sweep
             spreads over days.
   PAST      each closed season's standings, as they stood when the season closed (src/engines/arch.js SEASONS): for
             every attempt of that season, its facts and credit, each niche's champion, and every purpose open in it
             with the attempt that won it (none: still open, so it carries into the next season). Written once by
             scripts/season.mjs when VERSION is raised, never edited afterwards and never deleted: a champion of season
             1 stays the champion of season 1. Season 1 closed on 28 November 2026 at the owner's decision, when the
             stacked shape took its numbers from the tiers lab's model (#482) and Taalas HC1's recipe joined the
             scores. Season 2 closed on 1 December 2026 at the owner's decision, when every carrier's energy took what
             was measured against what is claimed and p-bits and superconducting logic joined the carriers (#700). */
export const DAY_CAP = 10;
export const PAST = {
  "1": {
    "closed": "2026-11-28",
    "facts": {
      "2026-11-26-try-claude-arch-neuro-fork-wtrs": {
        "g": "near/charge/events/grid",
        "wins": [
          "wildfire"
        ],
        "reached": [
          "wildfire"
        ],
        "years": 5,
        "forks": 1,
        "attempts": 2585,
        "novelty": 3,
        "built": null,
        "state": "first",
        "firstTry": true,
        "firstIn": [
          "wildfire"
        ]
      },
      "2026-11-26-try-lab-arch-rover-swarm-3ca6": {
        "g": "near/charge/events/swarm",
        "wins": [
          "rover"
        ],
        "reached": [
          "rover"
        ],
        "years": 11,
        "forks": 0,
        "attempts": 34983,
        "novelty": 3,
        "built": null,
        "state": "first",
        "firstTry": true,
        "firstIn": [
          "rover"
        ]
      }
    },
    "champ": [
      {
        "need": "any",
        "d": 1,
        "id": "gpu",
        "built": true,
        "who": "",
        "now": 0.63
      },
      {
        "need": "any",
        "d": 3,
        "id": "wafer",
        "built": true,
        "who": "",
        "now": 0.099
      },
      {
        "need": "model",
        "d": 1,
        "id": "gpu",
        "built": true,
        "who": "",
        "now": 0.883
      },
      {
        "need": "model",
        "d": 3,
        "id": "tpu",
        "built": true,
        "who": "",
        "now": 0.719
      },
      {
        "need": "hearing",
        "d": 1,
        "id": "gpu",
        "built": true,
        "who": "",
        "now": 0.804
      },
      {
        "need": "hearing",
        "d": 3,
        "id": "cim",
        "built": true,
        "who": "",
        "now": 0.833
      },
      {
        "need": "hearing",
        "d": 4,
        "id": "living",
        "built": true,
        "who": "",
        "now": 1.375
      },
      {
        "need": "wildfire",
        "d": 1,
        "id": "asic",
        "built": true,
        "who": "",
        "now": 2.753
      },
      {
        "need": "wildfire",
        "d": 2,
        "id": "reversible",
        "built": true,
        "who": "",
        "now": 1.412
      },
      {
        "need": "wildfire",
        "d": 3,
        "id": "tpu",
        "built": true,
        "who": "",
        "now": 1.174
      },
      {
        "need": "wildfire",
        "d": 4,
        "id": "photonic",
        "built": true,
        "who": "",
        "now": 1.04
      },
      {
        "need": "rover",
        "d": 1,
        "id": "gpu",
        "built": true,
        "who": "",
        "now": 0.978
      },
      {
        "need": "rover",
        "d": 2,
        "id": "reversible",
        "built": true,
        "who": "",
        "now": 0.239
      },
      {
        "need": "rover",
        "d": 3,
        "id": "2026-11-26-try-lab-arch-rover-swarm-3ca6",
        "built": false,
        "who": "Open Silicon Lab",
        "now": 1.193
      },
      {
        "need": "radio",
        "d": 1,
        "id": "gpu",
        "built": true,
        "who": "",
        "now": 0.876
      },
      {
        "need": "radio",
        "d": 3,
        "id": "2026-11-26-try-claude-arch-neuro-fork-wtrs",
        "built": false,
        "who": "Claude",
        "now": 0.562
      }
    ],
    "purposes": {
      "2026-11-27-purpose-lab-deep-sea-1rqg": {
        "purpose": "deep-sea",
        "wonBy": null
      }
    }
  },
  "2": {
    "closed": "2026-12-01",
    "facts": {},
    "champ": [
      {
        "need": "any",
        "d": 1,
        "id": "gpu",
        "built": true,
        "who": "",
        "now": 0.63
      },
      {
        "need": "any",
        "d": 3,
        "id": "wafer",
        "built": true,
        "who": "",
        "now": 0.099
      },
      {
        "need": "model",
        "d": 1,
        "id": "gpu",
        "built": true,
        "who": "",
        "now": 0.883
      },
      {
        "need": "model",
        "d": 3,
        "id": "tpu",
        "built": true,
        "who": "",
        "now": 0.719
      },
      {
        "need": "hearing",
        "d": 1,
        "id": "gpu",
        "built": true,
        "who": "",
        "now": 0.804
      },
      {
        "need": "hearing",
        "d": 3,
        "id": "cim",
        "built": true,
        "who": "",
        "now": 0.833
      },
      {
        "need": "hearing",
        "d": 4,
        "id": "living",
        "built": true,
        "who": "",
        "now": 1.375
      },
      {
        "need": "wildfire",
        "d": 1,
        "id": "asic",
        "built": true,
        "who": "",
        "now": 2.753
      },
      {
        "need": "wildfire",
        "d": 2,
        "id": "reversible",
        "built": true,
        "who": "",
        "now": 1.412
      },
      {
        "need": "wildfire",
        "d": 3,
        "id": "hc1",
        "built": true,
        "who": "",
        "now": 3.366
      },
      {
        "need": "wildfire",
        "d": 4,
        "id": "photonic",
        "built": true,
        "who": "",
        "now": 1.04
      },
      {
        "need": "rover",
        "d": 1,
        "id": "gpu",
        "built": true,
        "who": "",
        "now": 0.978
      },
      {
        "need": "rover",
        "d": 2,
        "id": "reversible",
        "built": true,
        "who": "",
        "now": 0.239
      },
      {
        "need": "rover",
        "d": 3,
        "id": "tpu",
        "built": true,
        "who": "",
        "now": 0.658
      },
      {
        "need": "radio",
        "d": 1,
        "id": "gpu",
        "built": true,
        "who": "",
        "now": 0.876
      },
      {
        "need": "radio",
        "d": 3,
        "id": "wafer",
        "built": true,
        "who": "",
        "now": 0.366
      }
    ],
    "purposes": {
      "2026-11-27-purpose-lab-deep-sea-1rqg": {
        "purpose": "deep-sea",
        "wonBy": null
      }
    }
  }
};
