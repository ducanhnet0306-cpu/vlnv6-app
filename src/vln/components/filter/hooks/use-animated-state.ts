import { useCallback, useState } from 'react';
import { LayoutAnimation } from 'react-native';

/**
 * useState kết hợp LayoutAnimation.
 * Mỗi lần setState sẽ tự kích hoạt animation easeInEaseOut.
 *
 * @example
 * const [activeLevel, setActiveLevel] = useAnimatedState<LocationLevel>(null);
 */
export function useAnimatedState<T>(initial: T) {
    const [state, setState] = useState<T>(initial);

    const setAnimated = useCallback((next: T) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setState(next);
    }, []);

    return [state, setAnimated] as const;
}
