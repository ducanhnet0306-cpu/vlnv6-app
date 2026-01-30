import { JobListItemDto } from '@/types/job-dto';
import { create } from 'zustand';

interface JobState {
  jobs: JobListItemDto[] | null;
  setJobs: (data: JobListItemDto[] | null) => void;
}

export const useJobStore = create<JobState>((set) => ({
  jobs: [],
  setJobs: (data) => set({ jobs: data })
}));