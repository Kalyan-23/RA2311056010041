export type NotificationKind = "Event" | "Result" | "Placement";

export interface CampusSignal {
  signalId: string;
  signalType: NotificationKind;
  messageText: string;
  issuedAt: string;
  originLabel: string;
}

export interface FeedSnapshot {
  signals: CampusSignal[];
  usedFallback: boolean;
  noticeText?: string;
}

export type FeedFilter = NotificationKind | "All";

