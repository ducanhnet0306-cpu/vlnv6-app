import React, { ReactElement, useCallback, useEffect } from 'react';
import { Alert, Pressable, StyleSheet } from 'react-native';
import { Text, View } from '@/components/ui/themed';
import { Link, useRouter } from 'expo-router';
import { GetJobsParams, jobService } from '@/services/job-service';
import { useGetJobs } from '@/hooks/services/use-job-service';
import { HeaderActionProps, Screen } from '../ui/screen';
import colors from '@/constants/colors';
import { useJobStore } from '@/store/use-job-store';
import { JobListItemDto } from '@/types/job-dto';
import InfinityScrollList from '../ui/infinity-scroll-list';
import { ListResponse } from '@/types/response-type';
import { transformListResponse } from '@/lib/utils/transfomer';
import { useSearchFilters } from '@/store/use-search-filters';
import { FilterSchema, useQueryFilters } from '@/store/use-query-filters';

const headerLeft: HeaderActionProps = {
  icon: 'ArrowLeftCircle',
  iconColor: colors.darkest,
  className: 'flex-row text-white'
}

const filterSchema: FilterSchema<GetJobsParams> = {
  keyword: { type: 'string', defaultValue: '' },
  category_id: { type: 'number' },
  subcategory_id: { type: 'number' },
  city_id: { type: 'number' }
};

const defaultFilters: GetJobsParams = {
  category_id: 2,
  subcategory_id: 3
};

interface ListItemProps {
  item: JobListItemDto;
  onPress: (item: JobListItemDto) => void;
}

const ListItem = React.memo(({ item, onPress }: ListItemProps) => {
  const handlePress = useCallback(() => { onPress(item); }, [item]);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.helpLink,
        { opacity: pressed ? 0.7 : 1 }
      ]}
      onPress={handlePress}
    >
      <Text style={styles.helpLink}>
        {item.uniqueKey} - {item.title}
      </Text>
    </Pressable>
  );
});

export default function JobList({ params }: { params: GetJobsParams }) {
  const router = useRouter();
  const initialFilters = useQueryFilters<GetJobsParams>(filterSchema, { ...defaultFilters, ...params });
  const { filters, setField, setMultiple, resetFilter } = useSearchFilters<GetJobsParams>({ initialFilters });
  const { setJobs } = useJobStore();

  const handleDataLoaded = useCallback((data: JobListItemDto[]) => {
    setJobs(data);
  }, [setJobs]);

  const goDetail = useCallback((job: JobListItemDto) => {
    const paths = job.url.split('/');
    router.push({
      pathname: '/jobs/[jobtype]/[detail]',
      params: { jobtype: paths[1], detail: paths[2], id: job.id, offset: job.uniqueIndex }
    });
  }, [router])

  const renderItem = useCallback(({ item }: { item: JobListItemDto, index: number }) => <ListItem item={item} onPress={goDetail} />, []);

  const getJobs = useCallback(async (props: { pageParam: number }): Promise<ListResponse<JobListItemDto>> => {
    const resp = await jobService.getJobs<ListResponse<JobListItemDto>>(params);
    return transformListResponse<JobListItemDto>({ data: resp, page: props.pageParam, addUniqueKey: true });
  }, [filters]);

  return (
    <InfinityScrollList<JobListItemDto>
      headerShown={true}
      headerTheme={'white'}
      headerHeight={200}
      headerLeft={headerLeft}
      queryKey={['jobs', filters]}
      queryFn={getJobs}
      renderItem={renderItem}
      keyExtractor={(item: any) => item.uniqueKey}
      onDataLoaded={handleDataLoaded}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 0,
    padding: 10,
  },
  homeScreenFilename: {
    marginVertical: 7,
  },
  codeHighlightContainer: {
    borderRadius: 3,
    paddingHorizontal: 4,
  },
  getStartedText: {
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
  },
  helpContainer: {
    marginTop: 15,
    marginHorizontal: 20,
  },
  helpLink: {
    paddingVertical: 15,
  },
  helpLinkText: {
    textAlign: 'left',
  },
});
