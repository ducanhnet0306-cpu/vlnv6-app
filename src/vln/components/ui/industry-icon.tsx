import BanHangIcon from '@/assets/icons/industry/ban-hang.svg';
import BanThoiGianIcon from '@/assets/icons/industry/ban-thoi-gian.svg';
import BaoVeIcon from '@/assets/icons/industry/bao-ve.svg';
import BocVacIcon from '@/assets/icons/industry/boc-vac.svg';
import BuongPhongIcon from '@/assets/icons/industry/buong-phong.svg';
import CatTocGoiDauIcon from '@/assets/icons/industry/cat-toc-goi-dau.svg';
import ChamSocKhachHangIcon from '@/assets/icons/industry/cham-soc-khach-hang.svg';
import CongNgheThongTinIcon from '@/assets/icons/industry/cong-nghe-thong-tin.svg';
import CongNhanDetMayIcon from '@/assets/icons/industry/cong-nhan-det-may.svg';
import CongNhanDienTuIcon from '@/assets/icons/industry/cong-nhan-dien-tu.svg';
import CongNhanThucPhamIcon from '@/assets/icons/industry/cong-nhan-thuc-pham.svg';
import CongNhanIcon from '@/assets/icons/industry/cong-nhan.svg';
import DauBepIcon from '@/assets/icons/industry/dau-bep.svg';
import GiaoVienIcon from '@/assets/icons/industry/giao-vien.svg';
import GiupViecIcon from '@/assets/icons/industry/giup-viec.svg';
import HanhChinhNhanSuIcon from '@/assets/icons/industry/hanh-chinh-nhan-su.svg';
import ItPhanMemIcon from '@/assets/icons/industry/it-phan-mem.svg';
import KeToanIcon from '@/assets/icons/industry/ke-toan.svg';
import KinhDoanhIcon from '@/assets/icons/industry/kinh-doanh.svg';
import KhoDongGoiIcon from '@/assets/icons/industry/kho-dong-goi.svg';
import KySuXayDungIcon from '@/assets/icons/industry/ky-su-xay-dung.svg';
import LaiXeIcon from '@/assets/icons/industry/lai-xe.svg';
import LaoDongPhoThongIcon from '@/assets/icons/industry/lao-dong-pho-thong.svg';
import LeTanIcon from '@/assets/icons/industry/le-tan.svg';
import LogisticsIcon from '@/assets/icons/industry/Logistics.svg';
import MarketingIcon from '@/assets/icons/industry/marketing.svg';
import NailIcon from '@/assets/icons/industry/Nail.svg';
import PGIcon from '@/assets/icons/industry/PG.svg';
import NganhNgheKhacIcon from '@/assets/icons/industry/nganh-nghe-khac.svg';
import NhanVienKhachSanIcon from '@/assets/icons/industry/nhan-vien-khach-san.svg';
import NhanVienMassageIcon from '@/assets/icons/industry/nhan-vien-massage.svg';
import PhaCheIcon from '@/assets/icons/industry/pha-che.svg';
import PhuBepIcon from '@/assets/icons/industry/phu-bep.svg';
import PhucVuIcon from '@/assets/icons/industry/phuc-vu.svg';
import PhuXeIcon from '@/assets/icons/industry/phu-xe.svg';
import QCQAIcon from '@/assets/icons/industry/QC-QA.svg';
import QuanLyIcon from '@/assets/icons/industry/quan-ly.svg';
import ShipperIcon from '@/assets/icons/industry/shipper.svg';
import SpaIcon from '@/assets/icons/industry/spa.svg';
import TelesaleIcon from '@/assets/icons/industry/telesale.svg';
import ThietKeIcon from '@/assets/icons/industry/thiet-ke.svg';
import ThoCoKhiIcon from '@/assets/icons/industry/tho-co-khi.svg';
import ThoDienIcon from '@/assets/icons/industry/tho-dien.svg';
import ThoInIcon from '@/assets/icons/industry/tho-in.svg';
import ThoMayIcon from '@/assets/icons/industry/tho-may.svg';
import ThoMocIcon from '@/assets/icons/industry/tho-moc.svg';
import ThoOtoXeMayIcon from '@/assets/icons/industry/tho-oto-xe-may.svg';
import ThoSonIcon from '@/assets/icons/industry/tho-son.svg';
import ThoXayDungIcon from '@/assets/icons/industry/tho-xay-dung.svg';
import ThoiVuIcon from '@/assets/icons/industry/thoi-vu.svg';
import ThuKyIcon from '@/assets/icons/industry/thu-ky.svg';
import ThuNganIcon from '@/assets/icons/industry/thu-ngan.svg';
import TrinhDuocVienIcon from '@/assets/icons/industry/trinh-duoc-vien.svg';
import ViecLamTetIcon from '@/assets/icons/industry/viec-lam-tet.svg';
import XuatNhapKhauIcon from '@/assets/icons/industry/xuat-nhap-khau.svg';
import React, { memo, useMemo } from 'react';

const iconRegistry = {
  'ban-hang': BanHangIcon,
  'ban-thoi-gian': BanThoiGianIcon,
  'bao-ve': BaoVeIcon,
  'boc-vac': BocVacIcon,
  'buong-phong': BuongPhongIcon,
  'cat-toc-goi-dau': CatTocGoiDauIcon,
  'cham-soc-khach-hang': ChamSocKhachHangIcon,
  'cong-nghe-thong-tin': CongNgheThongTinIcon,
  'cong-nhan-det-may': CongNhanDetMayIcon,
  'cong-nhan-dien-tu': CongNhanDienTuIcon,
  'cong-nhan-thuc-pham': CongNhanThucPhamIcon,
  'cong-nhan': CongNhanIcon,
  'dau-bep': DauBepIcon,
  'giao-vien': GiaoVienIcon,
  'giup-viec': GiupViecIcon,
  'hanh-chinh-nhan-su': HanhChinhNhanSuIcon,
  'it-phan-mem': ItPhanMemIcon,
  'ke-toan': KeToanIcon,
  'kinh-doanh': KinhDoanhIcon,
  'kho-dong-goi': KhoDongGoiIcon,
  'ky-su-xay-dung': KySuXayDungIcon,
  'lai-xe': LaiXeIcon,
  'lao-dong-pho-thong': LaoDongPhoThongIcon,
  'le-tan': LeTanIcon,
  logistics: LogisticsIcon,
  marketing: MarketingIcon,
  nail: NailIcon,
  pg: PGIcon,
  'nganh-nghe-khac': NganhNgheKhacIcon,
  'nhan-vien-khach-san': NhanVienKhachSanIcon,
  'nhan-vien-massage': NhanVienMassageIcon,
  'pha-che': PhaCheIcon,
  'phu-bep': PhuBepIcon,
  'phuc-vu': PhucVuIcon,
  'phu-xe': PhuXeIcon,
  'qc-qa': QCQAIcon,
  'quan-ly': QuanLyIcon,
  shipper: ShipperIcon,
  spa: SpaIcon,
  telesale: TelesaleIcon,
  'thiet-ke': ThietKeIcon,
  'tho-co-khi': ThoCoKhiIcon,
  'tho-dien': ThoDienIcon,
  'tho-in': ThoInIcon,
  'tho-may': ThoMayIcon,
  'tho-moc': ThoMocIcon,
  'tho-oto-xe-may': ThoOtoXeMayIcon,
  'tho-son': ThoSonIcon,
  'tho-xay-dung': ThoXayDungIcon,
  'thoi-vu': ThoiVuIcon,
  'thu-ky': ThuKyIcon,
  'thu-ngan': ThuNganIcon,
  'trinh-duoc-vien': TrinhDuocVienIcon,
  'viec-lam-tet': ViecLamTetIcon,
  'xuat-nhap-khau': XuatNhapKhauIcon,
} as const;

const normalizedAliasMap: Record<string, IndustryIconName> = {
  'ban-hang': 'ban-hang',
  'ban-hang-tai-quay': 'ban-hang',
  'ban-hang-tai-shop': 'ban-hang',
  'kinh-doanh': 'kinh-doanh',
  telesale: 'telesale',
  'cham-soc-khach-hang': 'cham-soc-khach-hang',
  'lai-xe': 'lai-xe',
  'tai-xe-lai-xe': 'lai-xe',
  'tai-xe': 'lai-xe',
  shipper: 'shipper',
  'giao-cho-hang': 'shipper',
  'giao-nhan-hang': 'shipper',
  'giao-hang': 'shipper',
  logistics: 'logistics',
  'cong-nhan': 'cong-nhan',
  'cong-nhan-dien-va-dien-tu': 'cong-nhan-dien-tu',
  'cong-nhan-thoi-vu': 'thoi-vu',
  'cong-nhan-thuc-pham': 'cong-nhan-thuc-pham',
  'cong-nhan-thuc-pham-va-do-uong': 'cong-nhan-thuc-pham',
  'lao-dong-pho-thong': 'lao-dong-pho-thong',
  'tho-xay-dung': 'tho-xay-dung',
  'ky-su-xay-dung': 'ky-su-xay-dung',
  'ky-su-xay-dung-cong-trinh': 'ky-su-xay-dung',
  'hanh-chinh-nhan-su': 'hanh-chinh-nhan-su',
  'thu-ky': 'thu-ky',
  'le-tan': 'le-tan',
  'ke-toan': 'ke-toan',
  'kiem-toan': 'ke-toan',
  marketing: 'marketing',
  'cong-nghe-thong-tin': 'cong-nghe-thong-tin',
  'it-phan-mem': 'it-phan-mem',
  'thiet-ke': 'thiet-ke',
  'phuc-vu': 'phuc-vu',
  'dau-bep': 'dau-bep',
  'phu-bep': 'phu-bep',
  'pha-che': 'pha-che',
  'nhan-vien-khach-san': 'nhan-vien-khach-san',
  'buong-phong': 'buong-phong',
  'giup-viec': 'giup-viec',
  'giup-viec-tap-vu': 'giup-viec',
  'bao-ve': 'bao-ve',
  spa: 'spa',
  nail: 'nail',
  'tho-nail': 'nail',
  'cat-toc-goi-dau': 'cat-toc-goi-dau',
  'nhan-vien-massage': 'nhan-vien-massage',
  'ban-thoi-gian': 'ban-thoi-gian',
  'viec-ban-thoi-gian': 'ban-thoi-gian',
  'thoi-vu': 'thoi-vu',
  'viec-lam-tet': 'viec-lam-tet',
  'kho-dong-goi': 'kho-dong-goi',
  'boc-vac': 'boc-vac',
  'xuat-nhap-khau': 'xuat-nhap-khau',
  'giao-vien': 'giao-vien',
  'trinh-duoc-vien': 'trinh-duoc-vien',
  'tho-co-khi': 'tho-co-khi',
  'tho-dien': 'tho-dien',
  'tho-moc': 'tho-moc',
  'tho-oto-xe-may': 'tho-oto-xe-may',
  'tho-o-to-xe-may': 'tho-oto-xe-may',
  'tho-son': 'tho-son',
  'tho-may': 'tho-may',
  'tho-in': 'tho-in',
  'cong-nhan-dien-tu': 'cong-nhan-dien-tu',
  'cong-nhan-det-may': 'cong-nhan-det-may',
  'phu-xe': 'phu-xe',
  'qc-qa': 'qc-qa',
  'qa-qc': 'qc-qa',
  'nhan-vien-marketing': 'marketing',
  'nhan-vien-phuc-vu': 'phuc-vu',
  pg: 'pg',
  'thu-ngan': 'thu-ngan',
  'quan-ly': 'quan-ly',
  'nganh-nghe-khac': 'nganh-nghe-khac',
};

export type IndustryIconName = keyof typeof iconRegistry;

const normalizeIndustryValue = (value?: string) =>
  (value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const getIndustryIconName = (industryName?: string, industrySlug?: string): IndustryIconName => {
  const normalizedSlug = normalizeIndustryValue(industrySlug);
  if (normalizedSlug && normalizedSlug in iconRegistry) {
    return normalizedSlug as IndustryIconName;
  }
  if (normalizedSlug && normalizedAliasMap[normalizedSlug]) {
    return normalizedAliasMap[normalizedSlug];
  }

  const normalizedName = normalizeIndustryValue(industryName);
  if (normalizedName in iconRegistry) {
    return normalizedName as IndustryIconName;
  }

  if (normalizedName && normalizedAliasMap[normalizedName]) {
    return normalizedAliasMap[normalizedName];
  }

  const combined = `${normalizedSlug} ${normalizedName}`.trim();
  if (combined.includes('ban-hang-tai-quay')) return 'ban-hang';
  if (combined.includes('cong-nhan-dien-tu')) return 'cong-nhan-dien-tu';
  if (combined.includes('cong-nhan-dien-va-dien-tu')) return 'cong-nhan-dien-tu';
  if (combined.includes('cong-nhan-thuc-pham-va-do-uong') || combined.includes('cong-nhan-thuc-pham')) return 'cong-nhan-thuc-pham';
  if (combined.includes('cong-nhan-thoi-vu') || combined.includes('thoi-vu')) return 'thoi-vu';
  if (combined.includes('giao-cho-hang') || combined.includes('shipper') || combined.includes('giao-hang')) return 'shipper';
  if (combined.includes('giup-viec-tap-vu') || combined.includes('giup-viec')) return 'giup-viec';
  if (combined.includes('lao-dong-pho-thong')) return 'lao-dong-pho-thong';
  if (combined.includes('nhan-vien-phuc-vu') || combined.includes('phuc-vu')) return 'phuc-vu';
  if (combined.includes('tai-xe-lai-xe') || combined.includes('lai-xe') || combined.includes('tai-xe')) return 'lai-xe';
  if (combined.includes('tho-dien')) return 'tho-dien';
  if (combined.includes('tho-nail') || combined.includes('nail')) return 'nail';
  if (combined.includes('tho-oto-xe-may') || combined.includes('tho-o-to-xe-may')) return 'tho-oto-xe-may';
  if (combined.includes('ky-su-xay-dung') || combined.includes('ky-su-xay-dung')) return 'ky-su-xay-dung';
  if (combined.includes('nhan-vien-marketing') || combined.includes('marketing')) return 'marketing';
  if (combined.includes('qa-qc') || combined.includes('qc-qa')) return 'qc-qa';
  if (combined.includes('ban-thoi-gian')) return 'ban-thoi-gian';
  if (combined.includes('pg')) return 'pg';
  if (combined.includes('thu-ngan')) return 'thu-ngan';

  return 'nganh-nghe-khac';
};

interface IndustryIconProps {
  industryName?: string;
  industrySlug?: string;
  size?: number;
}

export const IndustryIcon = memo(({ industryName, industrySlug, size = 20 }: IndustryIconProps) => {
  const iconName = useMemo(
    () => getIndustryIconName(industryName, industrySlug),
    [industryName, industrySlug]
  );
  const IconComponent = iconRegistry[iconName];
  return <IconComponent width={size} height={size} />;
});

IndustryIcon.displayName = 'IndustryIcon';
