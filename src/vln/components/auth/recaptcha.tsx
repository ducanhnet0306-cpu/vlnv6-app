import React, { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from 'react';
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
  const webViewRef = useRef<WebView>(null);
  const readyRef = useRef(false);
  const queuedActionRef = useRef<string | null>(null);
  const pendingRef = useRef<{
    resolve: (token: string) => void;
    reject: (error: Error) => void;
  } | null>(null);

  const runAction = useCallback((action: string) => {
    if (!siteKey) {
      if (pendingRef.current) {
        pendingRef.current.reject(new Error('Missing site key'));
        pendingRef.current = null;
      }
      return;
    }
    if (!readyRef.current || !webViewRef.current) {
      queuedActionRef.current = action;
      return;
    }
    const serializedAction = JSON.stringify(action);
    webViewRef.current.injectJavaScript(`window.__runRecaptcha && window.__runRecaptcha(${serializedAction}); true;`);
  }, [siteKey]);

  useImperativeHandle(ref, () => ({
    execute: (nextAction: string) => {
      return new Promise((resolve, reject) => {
        if (!siteKey) {
          reject(new Error('Missing site key'));
          return;
        }
        if (pendingRef.current) {
          pendingRef.current.reject(new Error('captcha_request_replaced'));
        }
        pendingRef.current = { resolve, reject };
        runAction(nextAction);
      });
    },
  }), [runAction, siteKey]);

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
        window.__runRecaptcha = function (action) {
          loadScript(function () {
            try {
              grecaptcha.ready(function () {
                grecaptcha.execute('${siteKey}', { action: action || 'init' }).then(function (token) {
                  post({ type: 'token', token: token });
                }).catch(function (err) {
                  post({ type: 'error', message: err && err.message ? err.message : 'captcha_error' });
                });
              });
            } catch (err) {
              post({ type: 'error', message: err && err.message ? err.message : 'captcha_error' });
            }
          });
        };
        post({ type: 'ready' });
      })();
      true;
    `;
  }, [siteKey]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data || '{}');
      if (payload.type === 'ready') {
        readyRef.current = true;
        if (queuedActionRef.current) {
          const action = queuedActionRef.current;
          queuedActionRef.current = null;
          runAction(action);
        }
        return;
      }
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
      ref={webViewRef}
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
