export const createQueryString = (params: Record<string, any>, qs: string = '', options?: { arrayFormat?: 'key' }) => {
  const searchParams = new URLSearchParams();
  Object.entries(params)
    .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
    .forEach(([key, value]) => {
      if (Array.isArray(value)) {
        if (options?.arrayFormat === 'key') {
          value.forEach(v => searchParams.append(key, v));
        } else {
          searchParams.set(key, value.join(','));
        }
      } else if (value !== undefined && value !== null && typeof value !== 'object') {
        searchParams.set(key, String(value));
      }
    });
  let res = searchParams.toString().replace(/\+/g, '%20');
  if (qs) res = qs + (res ? '&' + res : '');
  return res ? '?' + res : '';
};