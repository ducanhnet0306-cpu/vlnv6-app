import React from 'react';
import { TouchableOpacity, Text, View as RNView, StyleSheet } from 'react-native';
import { Icon } from './icon';

type PaginatorProps = {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    activeColor?: string;
    disabledColor?: string;
};

const styles = StyleSheet.create({
    paginatorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        gap: 12,
        marginBottom: 6,
    },
    pageBtn: {
        width: 24,
        height: 24,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#1e90ff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    pageBtnDisabled: {
        borderColor: '#BFBFBF',
    },
    pageInfo: {
        fontSize: 18,
        color: '#595959',
        fontWeight: '400',
        minWidth: 80,
        textAlign: 'center',
    },
});

function Paginator({
    currentPage,
    totalPages,
    onPageChange,
    activeColor = '#1e90ff',
    disabledColor = '#BFBFBF',
}: PaginatorProps) {
    const canPrev = currentPage > 0;
    const canNext = currentPage < totalPages - 1;

    return (
        <RNView style={styles.paginatorRow}>
            <TouchableOpacity
                style={[styles.pageBtn, !canPrev && styles.pageBtnDisabled]}
                onPress={() => onPageChange(Math.max(0, currentPage - 1))}
                disabled={!canPrev}
            >
                <Icon name="ChevronLeft" size={20} color={canPrev ? activeColor : disabledColor} strokeWidth={2.5} />
            </TouchableOpacity>

            <Text style={styles.pageInfo}>{`${currentPage + 1}/${totalPages} trang`}</Text>

            <TouchableOpacity
                style={[styles.pageBtn, !canNext && styles.pageBtnDisabled]}
                onPress={() => onPageChange(Math.min(totalPages - 1, currentPage + 1))}
                disabled={!canNext}
            >
                <Icon name="ChevronRight" size={20} color={canNext ? activeColor : disabledColor} strokeWidth={2.5} />
            </TouchableOpacity>
        </RNView>
    );
}

export default React.memo(Paginator);
