export interface JobFilterItem {
  id: number;
  name: string;
}

export interface JobFilterResponse {
  industries?: JobFilterItem[];
  jobTypes?: JobFilterItem[];
  salaries?: JobFilterItem[];
  educationLevels?: JobFilterItem[];
  experiences?: JobFilterItem[];
}
