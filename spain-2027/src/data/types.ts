export type CityId = 'sevilla' | 'madrid' | 'barcelona';
export type Kind = 'sight' | 'museum' | 'park' | 'walk' | 'show' | 'food' | 'trip';
export type City = { id: CityId; name: string; native: string; nights: number; range: string; line: string; eat: string[]; temp: string };
export type Place = {
  id: string; city: CityId; name: string; native: string; kind: Kind; tier: 1 | 2;
  what: string; why: string; kids: string; duration: string; hours: string; price: string;
  tips: string[]; query: string; about: string; url?: string; book?: string;
};
export type Photo = { alt: string; w: number; h: number; author: string; license: string; licenseUrl: string; source: string };
export type Act = { id: string; time: string; title: string; desc: string; place?: string; notes: string[]; book: boolean; option?: 'A' | 'B' };
export type Day = { date: string; weekday: string; city: CityId | 'air'; title: string; line: string; acts: Act[] };
export type TravelData = {
  title: string; dates: string; party: string; updatedAt: string;
  cities: City[]; days: Day[]; places: Place[];
  moves: { when: string; how: string; route: string; note: string }[];
  prep: { when: string; items: string[] }[];
  tips: string[]; help: { name: string; value: string }[];
};
export type VisaData = {
  lead: string; facts: { name: string; value: string }[];
  checklistTitle: string; checklist: { name: string; detail: string }[];
  sections: { title: string; items: string[] }[];
  lettersTitle: string; letters: { title: string; text: string }[];
  officialTitle: string; official: { name: string; url: string }[];
  postsTitle: string; postsNote: string; posts: { group: string; items: { title: string; date: string; url: string }[] }[];
};
