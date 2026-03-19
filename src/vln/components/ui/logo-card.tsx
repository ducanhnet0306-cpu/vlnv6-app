import React, { memo } from 'react';
import { StyleSheet } from 'react-native';
import { Image, ImageSource } from 'expo-image';
import colors from '@/constants/colors';
import { View } from '@/components/ui/themed';
import { SvgIcon } from '@/components/ui/svg-icon';
import { ExpiredServiceOverlay } from '@/components/ui/expired-service-overlay';

type LogoSource = string | number | { uri?: string } | null | undefined;

interface LogoCardProps {
  logoUri?: LogoSource;
  isCompany?: boolean;
  industryId?: number;
  size?: number;
  isExpired?: boolean;
  showExpiredOverlay?: boolean;
}

const styles = StyleSheet.create({
  logoContainer: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.tint,
  },
  industryContainer: {
    backgroundColor: colors.white,
    padding: 4,
  },
  industrySurface: {
    width: '100%',
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.background.lighter,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 4,
  },
});

export const LogoCard = memo(({
  logoUri,
  isCompany = true,
  industryId,
  size = 55,
  isExpired = false,
  showExpiredOverlay = false,
}: LogoCardProps) => {
  const resolvedLogoSource = (() => {
    if (!logoUri) return undefined;
    if (typeof logoUri === 'number') return logoUri;
    if (typeof logoUri === 'string') {
      const uri = logoUri.trim();
      return uri ? { uri } : undefined;
    }
    if (typeof logoUri === 'object' && typeof logoUri.uri === 'string') {
      const uri = logoUri.uri.trim();
      return uri ? { uri } : undefined;
    }
    return undefined;
  })();

  const hasCompanyLogo = isCompany && !!resolvedLogoSource;
  return (
    <View style={[styles.logoContainer, styles.industryContainer]}>
      {hasCompanyLogo ? (
        <View style={styles.industrySurface}>
          <Image
            source={resolvedLogoSource as ImageSource}
            style={styles.logoImage}
            contentFit="contain"
            transition={200}
            cachePolicy="memory-disk"
          />
          {showExpiredOverlay && isExpired && <ExpiredServiceOverlay />}
        </View>
      ) : (
        <View style={styles.industrySurface}>
          <SvgIcon id={industryId} type="logo" size={size} fallback="Briefcase" />
          {showExpiredOverlay && isExpired && <ExpiredServiceOverlay />}
        </View>
      )}

    </View>
  );
});

export default LogoCard;
