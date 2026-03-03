import { IconName } from '@/components/ui/icon';

export const getIndustryIcon = (name: string): IconName => {
  const lower = (name || '').toLowerCase();
  if (lower.includes('bán hàng')) return 'ShoppingBag';
  if (lower.includes('tài xế') || lower.includes('lái xe')) return 'Car';
  if (lower.includes('shipper') || lower.includes('giao hàng')) return 'Bike';
  if (lower.includes('công nhân') || lower.includes('lao động')) return 'HardHat';
  if (lower.includes('bảo vệ') || lower.includes('an ninh')) return 'Shield';
  if (lower.includes('kế toán') || lower.includes('kiểm toán')) return 'Calculator';
  if (lower.includes('hành chính') || lower.includes('văn phòng')) return 'FileText';
  if (lower.includes('it') || lower.includes('phần mềm') || lower.includes('lập trình')) return 'Code';
  if (lower.includes('marketing') || lower.includes('truyền thông')) return 'Megaphone';
  if (lower.includes('xây dựng') || lower.includes('kiến trúc')) return 'Hammer';
  if (lower.includes('dịch vụ') || lower.includes('phục vụ')) return 'Coffee';
  return 'Briefcase';
};

