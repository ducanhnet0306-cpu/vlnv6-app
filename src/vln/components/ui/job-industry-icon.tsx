import React, { memo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Asset } from 'expo-asset';
import { View } from '@/components/ui/themed';
import { Icon } from '@/components/ui/icon';
import colors from '@/constants/colors';
import { getIndustryIcon } from '@/lib/utils/icon';

const ICON_SPRITE = require('@/assets/images/icon-jobs-default.png');
const ICON_SPRITE_ASSET = Asset.fromModule(ICON_SPRITE);
const ICON_SPRITE_WIDTH = ICON_SPRITE_ASSET.width ?? 0;
const ICON_SPRITE_HEIGHT = ICON_SPRITE_ASSET.height ?? 0;
const DEFAULT_VIEWPORT_SIZE = 66;
const SPRITE_SCALE = 0.95;
const SPRITE_ICON_SIZE = 57 * SPRITE_SCALE;
const CENTER_OFFSET = Math.max(0, (DEFAULT_VIEWPORT_SIZE - SPRITE_ICON_SIZE) / 2);
const SPRITE_NUDGE_X = Math.round(CENTER_OFFSET);
const SPRITE_NUDGE_Y = Math.round(CENTER_OFFSET);
const parseSpriteCoord = (value?: string | number) => {
  if (!value) return 0;
  if (typeof value === 'number') return value;
  const matched = value.match(/-?\d+(\.\d+)?/);
  const parsed = matched ? Number.parseFloat(matched[0]) : Number.NaN;
  return Number.isFinite(parsed) ? parsed : 0;
};

const toMobileNegativePx = (value: string | number) => {
  const raw = parseSpriteCoord(value);
  return raw <= 0 ? raw : -raw;
};

const getSpriteTransforms = (iconPos: { x: string; y: string }) => {
  return [
    { translateX: toMobileNegativePx(iconPos.x) * SPRITE_SCALE + SPRITE_NUDGE_X },
    { translateY: toMobileNegativePx(iconPos.y) * SPRITE_SCALE + SPRITE_NUDGE_Y },
  ];
};

interface JobIndustryIconProps {
  iconPos?: { x: string; y: string };
  industryName: string;
  size?: number;
}

export const JobIndustryIcon = memo(({ iconPos, industryName, size }: JobIndustryIconProps) => {
  const [useSprite, setUseSprite] = useState(true);
  const hasIconPos = iconPos?.x != null && iconPos?.y != null;
  const viewportSize = size ?? DEFAULT_VIEWPORT_SIZE;

  if (useSprite && hasIconPos && ICON_SPRITE_WIDTH > 0 && ICON_SPRITE_HEIGHT > 0) {
    return (
      <View
        className="items-center justify-center"
        style={styles.fullSize}
      >
        <View
          className="overflow-hidden rounded bg-background-lighter"
          style={{ width: viewportSize, height: viewportSize }}
        >
          <Image
            source={ICON_SPRITE}
            contentFit="fill"
            allowDownscaling={false}
            style={[
              styles.spriteImage,
              {
                width: ICON_SPRITE_WIDTH * SPRITE_SCALE,
                height: ICON_SPRITE_HEIGHT * SPRITE_SCALE,
                transform: getSpriteTransforms(iconPos!),
              },
            ]}
            onError={() => setUseSprite(false)}
          />
        </View>
      </View>
    );
  }

  // Fallback to vector icon
  const industryIconName = getIndustryIcon(industryName);
  return (
    <View className="w-pc-full h-pc-full items-center justify-center bg-background-tint">
      <Icon name={industryIconName} size={32} color={colors.primary} />
    </View>
  );
});

const styles = StyleSheet.create({
  fullSize: {
    width: '100%',
    height: '100%',
  },
  spriteImage: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});

export default JobIndustryIcon;
