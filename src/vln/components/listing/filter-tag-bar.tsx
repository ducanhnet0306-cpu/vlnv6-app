import { Icon } from '@/components/ui/icon';
import React, { useCallback } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

interface FilterTag {
    label: string;
    type: string;
}

interface Props {
    tags: FilterTag[];
    onTagPress: (type: string) => void;
    onTagRemove: (type: string, label: string) => void;
}

const TagItem: React.FC<{
    tag: FilterTag;
    onTagPress: (type: string) => void;
    onTagRemove: (type: string, label: string) => void;
}> = React.memo(({ tag, onTagPress, onTagRemove }) => {
    const handlePress = useCallback(() => onTagPress(tag.type), [onTagPress, tag.type]);
    const handleRemove = useCallback(() => onTagRemove(tag.type, tag.label), [onTagRemove, tag.type, tag.label]);

    return (
        <View className="flex-row items-center px-3 py-2 bg-background-gray rounded-full border border-background-border">
            <TouchableOpacity
                onPress={handlePress}
                hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                className="flex-1"
            >
                <Text className="text-xs text-text-main">{tag.label}</Text>
            </TouchableOpacity>
            <TouchableOpacity
                onPress={handleRemove}
                hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                className="ml-2 w-6 h-6 bg-red-500 rounded-full items-center justify-center"
            >
                <Icon name="X" size={12} color="white" />
            </TouchableOpacity>
        </View>
    );
});
TagItem.displayName = 'TagItem';

const FilterTagBar: React.FC<Props> = ({ tags, onTagPress, onTagRemove }) => {
    if (tags.length === 0) return null;

    return (
        <View className="px-4">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2">
                    {tags.map((tag, index) => (
                        <TagItem
                            key={`${tag.type}-${index}`}
                            tag={tag}
                            onTagPress={onTagPress}
                            onTagRemove={onTagRemove}
                        />
                    ))}
                </View>
            </ScrollView>
        </View>
    );
};

export default React.memo(FilterTagBar);
