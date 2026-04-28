export type ScheduledEvent = {
  id: string;
  kind: string;
  visibility: "public" | "private";
  participants: string[];
  location: string;
  status: "scheduled" | "active" | "completed";
};
