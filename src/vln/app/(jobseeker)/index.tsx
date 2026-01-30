import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import EditScreenInfo from '@/components/demo/edit-screen-info';
import { Text, View } from '@/components/ui/themed';
import { Link, Stack, useNavigation, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

export default function JobSeekerHomeScreen() {
  const { t } = useTranslation('common');
  const router = useRouter();

  return (
    <>
      <Stack.Screen
        options={{
          title: t('findJob'),
        }}
      />
      <View style={styles.container}>
        <Text style={styles.title}>Trang chủ</Text>
        <Link
          style={styles.helpLink}
          href="/jobs/ban-hang"
          onPress={(e)=>{e.preventDefault(); router.replace("/jobs/ban-hang")}}
          >
            <Text>
              Find Job
            </Text>
        </Link>
        <EditScreenInfo path="app/(jobseeker)/index.tsx" />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  separator: {
    marginVertical: 30,
    height: 1,
    width: '80%',
  },
  helpLink: {
    paddingVertical: 15,
  },
  helpLinkText: {
    textAlign: 'center',
  },
});
