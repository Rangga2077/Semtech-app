import type { Locale } from "./config";
import type en from "./messages/en.json";

export type Messages = typeof en;

export async function loadMessages(locale: Locale): Promise<Messages> {
  switch (locale) {
    case "id":
      return (await import("./messages/id.json")).default;
    case "en":
    default:
      return (await import("./messages/en.json")).default;
  }
}
