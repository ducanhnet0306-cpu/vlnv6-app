import React, { forwardRef, useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Image as RNImage,
    ImageProps as RNImageProps,
    ImageResizeMode,
    ImageSourcePropType,
    ImageStyle,
    StyleProp,
    StyleSheet,
    View,
} from 'react-native';
import { Image as ExpoImage, ImageProps as ExpoImageProps } from 'expo-image';

// ─── Types ─────────────────────────────────────────────────────────────────────

/**
 * ContentFit — định nghĩa local vì expo-image có thể không export
 * kiểu này tuỳ phiên bản đang cài.
 */
export type ContentFit = 'cover' | 'contain' | 'fill' | 'scale-down' | 'none';
export type CachePolicy = 'none' | 'memory-disk' | 'disk' | 'memory';

/**
 * Kiểu ref được expose ra ngoài.
 * - `type='expo'`  → instance của expo-image `Image` (engine mặc định).
 * - `type='native'` → instance của react-native `Image`.
 *
 * Do hai engine có ref type không tương thích nhau, `ImageRef` dùng
 * instance type của expo-image (engine mặc định). Nếu dùng `type='native'`
 * và cần gọi method thuần RN, cast: `(ref.current as RNImage).measure(...)`.
 */
export type ImageRef = InstanceType<typeof ExpoImage>;

/**
 * Props "thuần" của component — tách biệt khỏi ExpoImageProps / RNImageProps
 * để tránh xung đột kiểu (ví dụ: expo có prop `placeholder` nhận ImageSource,
 * còn chúng ta muốn nhận ReactNode — nên đặt tên `placeholderNode`).
 */
type OwnProps = {
    /** require(), { uri: 'url' } hoặc URL string */
    source: ImageSourcePropType | { uri: string } | string;
    /**
     * Engine render.
     * - `'expo'` (mặc định): expo-image — cache tích hợp, hiệu năng cao hơn.
     * - `'native'`: react-native Image — dùng khi cần tích hợp sâu với RN.
     */
    type?: 'expo' | 'native';
    style?: StyleProp<ImageStyle>;
    width?: number | string;
    height?: number | string;
    borderRadius?: number;
    /**
     * Cách fit ảnh vào container (expo-image).
     * Khi dùng `type='native'` sẽ tự động convert sang `resizeMode` tương đương.
     */
    contentFit?: ContentFit;
    /**
     * Cách resize ảnh (react-native Image).
     * Khi dùng `type='expo'` sẽ tự động convert sang `contentFit` tương đương.
     */
    resizeMode?: ImageResizeMode;
    /** Chính sách cache — chỉ áp dụng với `type='expo'` */
    cachePolicy?: CachePolicy;
    /**
     * ReactNode hiển thị overlay khi ảnh chưa load (skeleton, blur, icon…).
     * Tên `placeholderNode` để tránh xung đột với `placeholder` của expo-image
     * (vốn nhận ImageSource, không phải ReactNode).
     */
    placeholderNode?: React.ReactNode;
    /** Hiển thị ActivityIndicator overlay trong khi đang load — tắt khi load xong hoặc lỗi */
    showLoader?: boolean;
    /** Callback khi load thành công — signature thuần, không nhận event */
    onLoad?: () => void;
    /** Callback khi load lỗi */
    onError?: (e?: any) => void;
};

// Props pass-through của từng thư viện: loại bỏ key trùng với OwnProps
type _Omit = keyof OwnProps | 'cachePolicy';
/** Toàn bộ ExpoImageProps có thể truyền thêm khi dùng `type='expo'` */
type ExpoExtra = Partial<Omit<ExpoImageProps, _Omit>>;
/** Toàn bộ RNImageProps có thể truyền thêm khi dùng `type='native'` */
type NativeExtra = Partial<Omit<RNImageProps, _Omit>>;

/**
 * Props của `<Image />` component thống nhất.
 *
 * - `type='expo'` (mặc định): truyền thêm bất kỳ prop nào của **expo-image**
 *   (ví dụ: `placeholder`, `transition`, `priority`, `recyclingKey`, `tintColor`, …)
 * - `type='native'`: truyền thêm bất kỳ prop nào của **react-native** `Image`
 *   (ví dụ: `defaultSource`, `fadeDuration`, `loadingIndicatorSource`, …)
 */
export type UnifiedImageProps = OwnProps & ExpoExtra & NativeExtra;

// ─── Helpers ───────────────────────────────────────────────────────────────────

const RM_TO_CF: Record<string, ContentFit> = {
    cover: 'cover', contain: 'contain', stretch: 'fill', center: 'none', repeat: 'fill',
};

const CF_TO_RM: Record<string, ImageResizeMode> = {
    cover: 'cover', contain: 'contain', fill: 'stretch', none: 'center', 'scale-down': 'contain',
};

/** Ảnh local (require) có intrinsic dimensions → không cần chờ network load */
const isLocal = (src: UnifiedImageProps['source']): boolean => typeof src === 'number';

// ─── Component ─────────────────────────────────────────────────────────────────

const ImageInner = forwardRef<ImageRef, UnifiedImageProps>((props, ref) => {
    const {
        source,
        type = 'expo',
        width,
        height,
        style,
        borderRadius,
        contentFit,
        resizeMode,
        cachePolicy = 'memory-disk',
        placeholderNode,
        showLoader = false,
        onLoad,
        onError,
        ...rest
    } = props;

    // Ảnh local (require) có intrinsic size → hiển thị ngay, không cần chờ network.
    const [loaded, setLoaded] = useState(() => isLocal(source));
    // Tách trạng thái error: spinner không nên quay khi đã load lỗi.
    const [hasError, setHasError] = useState(false);

    // sourceKey theo nội dung, không theo object reference → tránh reset thừa.
    const sourceKey = useMemo(() => {
        if (typeof source === 'number') return source;
        return (source as any)?.uri ?? JSON.stringify(source);
    }, [source]); // eslint-disable-line react-hooks/exhaustive-deps

    // Reset state khi source thực sự thay đổi.
    useEffect(() => {
        setLoaded(isLocal(source));
        setHasError(false);
    }, [sourceKey]);

    // useCallback: tránh tạo lại function mỗi render → component con không re-render thừa.
    const handleLoad = useCallback((_e?: any) => {
        setLoaded(true);
        setHasError(false);
        onLoad?.();
    }, [onLoad]);

    const handleError = useCallback((e?: any) => {
        setLoaded(false);
        setHasError(true);
        onError?.(e);
    }, [onError]);

    // containerStyle đặt trên wrapper View:
    // - width/height/borderRadius chỉ thêm vào nếu có giá trị (tránh ghi đè bằng undefined)
    // - overflow:'hidden' đảm bảo borderRadius clip ảnh đúng trên Android
    // - style cuối cùng để caller override nếu cần
    const containerStyle = useMemo(() => {
        const base: Record<string, any> = { overflow: 'hidden' };
        if (width !== undefined) base.width = width;
        if (height !== undefined) base.height = height;
        if (borderRadius !== undefined) base.borderRadius = borderRadius;
        return [base, style];
    }, [width, height, borderRadius, style]);

    // imageStyle: fill container + lặp lại borderRadius để ExpoImage/RNImage
    // tự clip nội tại (đáng tin cậy hơn trên iOS so với chỉ overflow:hidden ở View cha).
    const imageStyle = useMemo(
        () => borderRadius !== undefined
            ? [StyleSheet.absoluteFill, { borderRadius }]
            : StyleSheet.absoluteFill,
        [borderRadius]
    );

    // Cross-compat: tự convert contentFit ↔ resizeMode
    const effectiveContentFit = useMemo<ContentFit>(() => {
        if (contentFit) return contentFit;
        if (resizeMode) return RM_TO_CF[resizeMode] ?? 'cover';
        return 'cover';
    }, [contentFit, resizeMode]);

    const effectiveResizeMode = useMemo<ImageResizeMode>(() => {
        if (resizeMode) return resizeMode;
        if (contentFit) return CF_TO_RM[contentFit] ?? 'cover';
        return 'cover';
    }, [resizeMode, contentFit]);

    // Overlay logic:
    // - placeholder hiện khi chưa loaded HOẶC khi có lỗi (có thể là error icon)
    // - spinner chỉ hiện khi đang chờ load, KHÔNG hiện khi đã lỗi
    const showPlaceholder = (!loaded || hasError) && !!placeholderNode;
    const showSpinner = !loaded && !hasError && showLoader;

    if (type === 'native') {
        return (
            <View style={containerStyle as any}>
                <RNImage
                    ref={ref as any}
                    source={source as any}
                    resizeMode={effectiveResizeMode}
                    style={imageStyle as any}
                    onLoad={handleLoad}
                    onError={handleError}
                    {...(rest as RNImageProps)}
                />
                {showPlaceholder && placeholderNode}
                {showSpinner && <ActivityIndicator style={StyleSheet.absoluteFill} />}
            </View>
        );
    }

    // Mặc định: expo-image
    return (
        <View style={containerStyle as any}>
            <ExpoImage
                ref={ref}
                source={source as any}
                contentFit={effectiveContentFit}
                style={imageStyle as any}
                onLoad={handleLoad}
                onError={handleError}
                cachePolicy={cachePolicy}
                {...(rest as ExpoImageProps)}
            />
            {showPlaceholder && placeholderNode}
            {showSpinner && <ActivityIndicator style={StyleSheet.absoluteFill} />}
        </View>
    );
});

ImageInner.displayName = 'Image';

/**
 * Component `<Image />` thống nhất cho toàn bộ dự án.
 *
 * Wrap `React.memo` với custom comparator theo **value** của `source` và các scalar props,
 * tránh re-render không cần thiết khi object reference thay đổi nhưng nội dung không đổi.
 *
 * @example Ảnh network
 * ```tsx
 * <Image source={{ uri: 'https://example.com/photo.jpg' }} width={80} height={80} contentFit="cover" />
 * ```
 * @example Ảnh local
 * ```tsx
 * <Image source={require('@/assets/logo.png')} width={120} height={40} contentFit="contain" />
 * ```
 * @example Engine native + props thuần react-native
 * ```tsx
 * <Image type="native" source={{ uri: url }} width={200} height={120} resizeMode="cover" fadeDuration={300} />
 * ```
 * @example Expo-image nâng cao
 * ```tsx
 * <Image source={{ uri: url }} contentFit="cover" transition={200} priority="high" recyclingKey={id} />
 * ```
 */

const toSourceKey = (s: UnifiedImageProps['source']): string | number =>
    typeof s === 'number' ? s : (s as any)?.uri ?? JSON.stringify(s);

export const Image = React.memo(ImageInner, (prev, next) => {
    // 1. Source: so sánh theo value, không theo object reference
    if (toSourceKey(prev.source) !== toSourceKey(next.source)) return false;

    // 2. Shallow compare toàn bộ props còn lại, kể cả ...rest
    const allKeys = new Set<string>([...Object.keys(prev), ...Object.keys(next)]);
    for (const key of allKeys) {
        if (key === 'source') continue;
        if ((prev as any)[key] !== (next as any)[key]) return false;
    }

    return true;
});

export default Image;