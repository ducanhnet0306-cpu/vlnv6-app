import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import EditScreenInfo from '@/components/demo/edit-screen-info';
import { Text, View } from '@/components/ui/themed';
import { Link, useRouter } from 'expo-router';
import Colors from '@/constants/colors';

export default function JobSeekerHomeScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Trang chủ</Text>
      {/* <View style={styles.separator} lightColor="#eee" darkColor="rgba(255,255,255,0.1)" /> */}
      <Link
        style={styles.helpLink}
        href="/jobs/ban-hang">
        <Text style={styles.helpLinkText} lightColor={Colors.light.tint}>
          Find Job
        </Text>
      </Link>
      <EditScreenInfo path="app/(jobseeker)/index.tsx" />
    </View>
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
