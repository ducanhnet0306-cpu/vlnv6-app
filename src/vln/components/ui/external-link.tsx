import { Link } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { type ComponentProps } from 'react';
import { Platform } from 'react-native';

type Props = ComponentProps<typeof Link> & { href: string };

export function ExternalLink({ href, ...rest }: Props) {
  return (
    <Link
      target="_blank"
      {...rest}
      href={href}
      onPress={async (e) => {
        if (Platform.OS !== 'web') {
          e.preventDefault();
          WebBrowser.openBrowserAsync(href as string, {
            presentationStyle: WebBrowser.WebBrowserPresentationStyle.AUTOMATIC,
          });
        }
      }}
    />
  );
}
