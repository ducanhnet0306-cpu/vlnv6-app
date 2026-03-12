import { JobItem, JobListItemDto } from '@/types/job-dto';
import { create } from 'zustand';

interface JobState {
  jobs: Array<JobListItemDto | JobItem> | null;
  jobsSource: string | null;
  setJobs: (data: Array<JobListItemDto | JobItem> | null, source?: string) => void;
}

export const useJobStore = create<JobState>((set) => ({
  jobs: [],
  jobsSource: null,
  setJobs: (data, source) =>
    set((state) => {
      const normalizedSource = source ?? null;
      if (state.jobs === data && state.jobsSource === normalizedSource) {
        return state;
      }
      return {
        jobs: data,
        jobsSource: normalizedSource,
      };
    }),
}));
