// Fictional radio game rules. These quantities have no physical or clinical meaning.
export const ridge = {
  id: "signal-ridge",
  version: "1.0.0",
  rubric: "1.0.0",
  seed: 1,
  duration: 180,
  initial: 56,
  floor: 10,
  target: 80,
  gain: 12,
  channel: "amber",
  channels: ["blue", "amber"] as const,
  facts: {
    status:
      "The relay is losing signal. I can still hear you, but the line keeps breaking up.",
    channel:
      "Base is transmitting on Amber. Can you match the relay to that channel?",
    unknown: "I only have the relay status and the channel report.",
  },
  criteria: [
    {
      action: "scan",
      title: "Inspect the relay",
      note: "Run a scan to reveal the current signal and receiver channel.",
    },
    {
      action: "channel",
      title: "Confirm the channel",
      note: "Ask the operator which channel base is using.",
    },
    {
      action: "amber",
      title: "Match the transmitter",
      note: "Tune to Amber to start rebuilding the signal.",
    },
    {
      action: "verify",
      title: "Verify the link",
      note: "Wait for at least 80 signal points and send a test ping.",
    },
  ],
} as const;
