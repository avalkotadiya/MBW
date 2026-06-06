export type Review = {
  id: string;
  rating: number;
  author: string;
  body: string;
};

export type ReviewAggregate = {
  count: number;
  average: number;
};
