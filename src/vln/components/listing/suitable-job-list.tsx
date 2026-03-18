import React from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, View } from 'react-native';
import JobListHeader from './job-list-header';
import ProfileCard from './profile-card';
import Paginator from '../ui/paginator';
import { JobItem } from '@/types/job-dto';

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
    return (
        <View className="flex-1 bg-white">
            <FlatList<JobItem>
                data={items}
                renderItem={renderItem}
                keyExtractor={(item: any) => String(item.id)}
                contentContainerStyle={styles.container}
                ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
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
                        sortBy={sortBy}
                        setSortBy={setSortBy}
                    />
                }
                ListFooterComponent={() => (
                    <View style={{ marginHorizontal: -16, paddingBottom: 16 }}>
                        {items.length > 0 ? (
                            <Paginator
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={onPageChange}
                            />
                        ) : null}
                        <ProfileCard
                            name="Nguyễn Văn Nam"
                            fields={[
                                { label: 'Giới tính', value: 'Nam', span: 'half' },
                                { label: 'Độ tuổi', value: 25, span: 'half' },
                                { label: 'Trình độ học vấn', value: 'Đại học' },
                                { label: 'Ngành nghề ứng tuyển', value: 'Bán hàng tại quầy' },
                                { label: 'Kinh nghiệm làm việc', value: 'Trên 5 năm' },
                            ]}
                        />
                    </View>
                )}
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
