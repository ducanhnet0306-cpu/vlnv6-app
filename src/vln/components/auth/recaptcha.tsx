import React, { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

type RecaptchaRef = {
  execute: (action: string) => Promise<string>;
};

type RecaptchaProps = {
  siteKey: string;
  originUrl: string;
};

export const Recaptcha = forwardRef<RecaptchaRef, RecaptchaProps>(({ siteKey, originUrl }, ref) => {
  const [action, setAction] = useState('init');
  const [nonce, setNonce] = useState(0);
  const pendingRef = useRef<{
    resolve: (token: string) => void;
    reject: (error: Error) => void;
  } | null>(null);

  useImperativeHandle(ref, () => ({
    execute: (nextAction: string) => {
      return new Promise((resolve, reject) => {
        if (!siteKey) {
          reject(new Error('Missing site key'));
          return;
        }
        pendingRef.current = { resolve, reject };
        setAction(nextAction);
        setNonce((prev) => prev + 1);
      });
    },
  }));

  const injectedJavaScript = useMemo(() => {
    if (!siteKey) return 'true;';
    return `
      (function () {
        function post(msg) {
          window.ReactNativeWebView.postMessage(JSON.stringify(msg));
        }
        function loadScript(cb) {
          if (window.grecaptcha) {
            cb();
            return;
          }
          var script = document.createElement('script');
          script.src = 'https://www.google.com/recaptcha/api.js?render=${siteKey}';
          script.onload = cb;
          script.onerror = function () {
            post({ type: 'error', message: 'captcha_load_error' });
          };
          document.head.appendChild(script);
        }
        function execute() {
          try {
            grecaptcha.ready(function () {
              grecaptcha.execute('${siteKey}', { action: '${action}' }).then(function (token) {
                post({ type: 'token', token: token });
              }).catch(function (err) {
                post({ type: 'error', message: err && err.message ? err.message : 'captcha_error' });
              });
            });
          } catch (err) {
            post({ type: 'error', message: err && err.message ? err.message : 'captcha_error' });
          }
        }
        loadScript(execute);
      })();
      true;
    `;
  }, [siteKey, action, nonce]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data || '{}');
      if (payload.type === 'token' && pendingRef.current) {
        pendingRef.current.resolve(payload.token);
        pendingRef.current = null;
      } else if (payload.type === 'error' && pendingRef.current) {
        pendingRef.current.reject(new Error(payload.message || 'captcha_error'));
        pendingRef.current = null;
      }
    } catch {
      if (pendingRef.current) {
        pendingRef.current.reject(new Error('captcha_error'));
        pendingRef.current = null;
      }
    }
  };

  return (
    <WebView
      key={nonce}
      source={{ uri: originUrl }}
      injectedJavaScript={injectedJavaScript}
      onMessage={handleMessage}
      style={styles.hidden}
      javaScriptEnabled
      originWhitelist={['https://*', 'http://*']}
      incognito
    />
  );
});

const styles = StyleSheet.create({
  hidden: {
    width: 0,
    height: 0,
  },
});