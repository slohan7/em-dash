export interface IntelItem {
  title: string;
  url: string;
  source: string;
  date: string; // ISO 8601
  type: "legislative" | "company" | "news";
}

export interface IntelResponse {
  items: IntelItem[];
  fetchedAt: string;
}
