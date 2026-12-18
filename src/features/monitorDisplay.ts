import type { Channel, Orientation } from "../engine/ambulance";

// This adapter accepts equipment state only. Reviewed observations will need
// a separate engine projection before a future adapter can expose them.
type DemoChannel = Readonly<{
  equipment: Orientation["sensors"][Channel];
  observation: Readonly<{
    availability: "unavailable";
    value: null;
    display: "—";
    label: "Not measured";
  }>;
}>;
export function projectDemoChannel(
  state: Pick<Orientation, "sensors">,
  id: Channel,
): DemoChannel {
  return {
    equipment: state.sensors[id],
    observation: {
      availability: "unavailable",
      value: null,
      display: "—",
      label: "Not measured",
    },
  };
}
export const sensorLabels = {
  offline: "Disconnected",
  connected: "Connected",
  testing: "Testing",
  complete: "Test complete",
  lost: "Signal lost",
};
