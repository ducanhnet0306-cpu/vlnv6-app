export const getTimeAgo = (dateString?: string | null): string => {
  if (!dateString) return '';

  const created = new Date(dateString);
  const now = new Date();
  const diff = Math.max(0, now.getTime() - created.getTime());

  const sec = Math.floor(diff / 1000);
  if (sec < 60) return `${sec} giây trước`;

  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} phút trước`;

  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} giờ trước`;

  const day = Math.floor(hr / 24);
  return `${day} ngày trước`;
};

