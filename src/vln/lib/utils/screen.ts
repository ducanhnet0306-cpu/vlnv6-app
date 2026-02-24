import { LayoutChangeEvent } from 'react-native';
import { useRef, useState } from 'react';

export const isNonScrolling = (preset?: 'fixed' | 'scroll' | 'auto') => {
    return !preset || preset === 'fixed';
};

export const useAutoPreset = (props: {
    preset?: 'auto' | 'fixed' | 'scroll';
    scrollEnabledToggleThreshold?: { percent?: number; point?: number };
}) => {
    const { preset, scrollEnabledToggleThreshold } = props;
    const { percent = 0.92, point = 0 } = scrollEnabledToggleThreshold || {};

    const scrollViewHeight = useRef<null | number>(null);
    const scrollViewContentHeight = useRef<null | number>(null);
    const [scrollEnabled, setScrollEnabled] = useState(true);

    const updateScrollState = () => {
        if (scrollViewHeight.current === null || scrollViewContentHeight.current === null) return;

        const contentFitsScreen = (() => {
            if (point) {
                return scrollViewContentHeight.current < scrollViewHeight.current - point;
            }
            return scrollViewContentHeight.current < scrollViewHeight.current * percent;
        })();

        if (scrollEnabled && contentFitsScreen) setScrollEnabled(false);
        if (!scrollEnabled && !contentFitsScreen) setScrollEnabled(true);
    };

    const onContentSizeChange = (_w: number, h: number) => {
        scrollViewContentHeight.current = h;
        updateScrollState();
    };

    const onLayout = (e: LayoutChangeEvent) => {
        const { height } = e.nativeEvent.layout;
        scrollViewHeight.current = height;
        updateScrollState();
    };

    if (preset === 'auto') updateScrollState();

    return {
        scrollEnabled: preset === 'auto' ? scrollEnabled : true,
        onContentSizeChange,
        onLayout,
    };
};
