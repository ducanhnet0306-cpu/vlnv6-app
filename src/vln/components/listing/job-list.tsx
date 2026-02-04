import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Text, View } from '@/components/ui/themed';
import { Link, useRouter } from 'expo-router';
import { GetJobsParams } from '@/services/job-service';
import { useGetJobs } from '@/hooks/services/use-job-service';
import { useJobStore } from '@/store/use-job-store';
import { JobListItemDto } from '@/types/job-dto';
import CardProduct, { CardProductType } from './card-product';
import { sampleProducts } from '@/lib/data/mock-data';
import { Icon } from '../ui/icon';

type SortOption = 'newest' | 'salary' | 'relevant';

interface SortDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

const SortDropdown: React.FC<SortDropdownProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const options: { value: SortOption; label: string }[] = [
    { value: 'newest', label: 'Tin mới nhất' },
    { value: 'salary', label: 'Lương cao nhất' },
    { value: 'relevant', label: 'Phù hợp nhất' },
  ];

  const selectedLabel = options.find(opt => opt.value === value)?.label || 'Tin mới nhất';

  return (
    <View className="relative">
      <TouchableOpacity
        className="flex-row items-center gap-1 py-2"
        onPress={() => setIsOpen(!isOpen)}
      >
        <Text className="text-[14px] text-[#212325]">
          Sắp xếp theo: <Text className="font-semibold">{selectedLabel}</Text>
        </Text>
        <Icon name={isOpen ? "ChevronUp" : "ChevronDown"} size={16} color="#212325" />
      </TouchableOpacity>

      {isOpen && (
        <>
          <Pressable 
            className="absolute inset-0 w-screen h-screen"
            style={{ top: -1000, left: -1000, width: 10000, height: 10000 }}
            onPress={() => setIsOpen(false)}
          />
          <View className="absolute top-full right-0 mt-1 bg-white rounded-lg border border-[#e3e3e5] shadow-lg z-50 min-w-[180px]">
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                className={`px-4 py-3 ${option.value === value ? 'bg-[#f5f5f5]' : ''}`}
                onPress={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
              >
                <Text className={`text-[14px] ${
                  option.value === value ? 'text-[#084ab9] font-semibold' : 'text-[#212325]'
                }`}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </View>
  );
};

export default function JobList({ params }: { params: GetJobsParams }) {
  const router = useRouter();
  const { data: jobs, isLoading } = useGetJobs(params);
  const { setJobs } = useJobStore();
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const goDetail = (job: CardProductType, index: number) => {
    setJobs(jobs?.items || null);
    const paths = job.url.split('/');
    router.push({
      pathname: '/jobs/[jobtype]/[detail]',
      params: { jobtype: paths[1], detail: paths[2], id: job.id, offset: index }
    });
  }

  if (isLoading) return <View><Text>Loading...</Text></View>;

  return (
    <View className="flex-1 bg-white">
      {/* Sort Section */}
      <View className="px-4 py-2 bg-white flex-row items-center justify-end">
        <SortDropdown value={sortBy} onChange={setSortBy} />
      </View>

      {/* Job Cards List */}
      <ScrollView 
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {sampleProducts.map((job, index) => (
          <CardProduct
            key={index}
            item={job}
            onApply={() => goDetail(job, index)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
    gap: 12,
    paddingBottom: 20,
  },
});
