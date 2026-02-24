import { JobItem, JobListItemDto } from '@/types/job-dto';
import { create } from 'zustand';

interface JobState {
  jobs: Array<JobListItemDto | JobItem> | null;
  setJobs: (data: Array<JobListItemDto | JobItem> | null) => void;
}

export const useJobStore = create<JobState>((set) => ({
  jobs: [],
  setJobs: (data) => set({ jobs: data })
}));