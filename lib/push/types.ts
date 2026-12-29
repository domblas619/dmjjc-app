export type AlertCategory = "urgent" | "general";
export type AlertPreferences = {urgent:boolean;general:boolean};
export type StoredPushSubscription = {
  endpoint: string;
  expirationTime?: number | null;
  preferences?: AlertPreferences;
  keys: {
    p256dh: string;
    auth: string;
  };
};

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
  tag?: string;
  category?: AlertCategory;
};
