export interface Location {
  id: number;
  parent: number;
  name: string;
  childs?: number[];
  merge_city?: {
    id: number;
    name: string;
  };
}

export interface LocationResponse {
  [key: string]: Location;
}

export interface CityDto {
  id: number;
  name: string;
  slug?: string;
  type?: string;
  parent?: number;
}
