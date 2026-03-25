import React, { useCallback, useMemo } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, View } from 'react-native';
import JobListHeader from './job-list-header';
import ProfileCard from './profile-card';
import Paginator from '../ui/paginator';
import { JobItem } from '@/types/job-dto';
import { useGetSelfProfile } from '@/hooks/services/use-user-service';

interface SuitableJobListProps {
    items: JobItem[];
    isLoading: boolean;
    listHeader?: React.ReactNode;
    showCategoryGrid: boolean;
    categoryGrid: React.ReactNode;
    sortBy: string | undefined;
    setSortBy: (v: string) => void;
    suitableTotal: number;
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    renderItem: ({ item, index }: { item: JobItem; index: number }) => React.ReactElement;
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        gap: 12,
        paddingBottom: 20,
    },
    itemSeparator: {
        height: 8,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 16,
        gap: 20,
    },
    emptySubtext: {
        fontSize: 12,
        color: '#94a3b8',
        textAlign: 'center',
        fontWeight: '400',
        marginTop: 6,
        lineHeight: 20,
    },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.6)',
    },
});

const ItemSeparator = () => <View style={styles.itemSeparator} />;

export default React.memo(function SuitableJobList({
    items,
    isLoading,
    listHeader,
    showCategoryGrid,
    categoryGrid,
    sortBy,
    setSortBy,
    suitableTotal,
    currentPage,
    totalPages,
    onPageChange,
    renderItem,
}: SuitableJobListProps) {
    const { data: userProfile } = useGetSelfProfile();

    // Memoize để tránh tạo array mới mỗi render.
    const profileFields = useMemo(() => [
        { label: 'Giới tính', value: userProfile?.gender_name, span: 'half' as const },
        { label: 'Độ tuổi', value: userProfile?.age, span: 'half' as const },
        { label: 'Trình độ học vấn', value: userProfile?.education_name },
        { label: 'Ngành nghề ứng tuyển', value: userProfile?.job_type_names?.join(', ') },
        { label: 'Kinh nghiệm làm việc', value: userProfile?.experience_name },
    ], [userProfile]);

    const renderFooter = useCallback(() => (
        <View style={{ marginHorizontal: -16, paddingBottom: 16 }}>
            {items.length > 0 ? (
                <Paginator
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={onPageChange}
                />
            ) : null}
            <ProfileCard
                name={userProfile?.full_name ?? ''}
                isCandidate={userProfile?.publish}
                statusCV={userProfile?.is_ready}
                avatar={userProfile?.avatar}
                fields={profileFields}
            />
        </View>
    ), [items.length, currentPage, totalPages, onPageChange, userProfile, profileFields]);

    return (
        <View className="flex-1 bg-white">
            <FlatList<JobItem>
                data={items}
                renderItem={renderItem}
                keyExtractor={(item: any) => String(item.id)}
                contentContainerStyle={styles.container}
                ItemSeparatorComponent={ItemSeparator}
                showsVerticalScrollIndicator={false}
                initialNumToRender={6}
                maxToRenderPerBatch={6}
                windowSize={11}
                removeClippedSubviews={true}
                ListHeaderComponent={
                    <JobListHeader
                        listHeader={listHeader}
                        showCategoryGrid={showCategoryGrid}
                        categoryGrid={categoryGrid}
                        mode="suitable"
                        suitableTotal={suitableTotal}
                        sortBy={sortBy ?? ''}
                        setSortBy={setSortBy}
                    />
                }
                ListFooterComponent={renderFooter}
                ListEmptyComponent={
                    isLoading ? null : (
                        <View style={styles.emptyContainer}>
                            <Image
                                source={require('@/assets/images/empty-listing.png')}
                                style={{ width: 173, height: 160 }}
                                resizeMode="contain"
                            />
                            <View>
                                <Text style={styles.emptySubtext}>Rất tiếc, không có công việc nào</Text>
                                <Text style={styles.emptySubtext}>Bạn có thể điều chỉnh lại bộ lọc để tìm thêm các công việc khác</Text>
                            </View>
                        </View>
                    )
                }
            />
            {isLoading && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color="#1e90ff" />
                </View>
            )}
        </View>
    );
});
