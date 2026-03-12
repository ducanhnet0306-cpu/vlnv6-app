import { ComponentType } from 'react';
import { SvgProps } from 'react-native-svg';
import { IconName } from '@/components/ui/icon';
import BaoVeSvg from '@/assets/icons/industry/bao-ve.svg';
import BocVacSvg from '@/assets/icons/industry/boc-vac.svg';
import BuongPhongSvg from '@/assets/icons/industry/buong-phong.svg';
import ChamSocKhachHangSvg from '@/assets/icons/industry/cham-soc-khach-hang.svg';
import CongNgheThongTinSvg from '@/assets/icons/industry/cong-nghe-thong-tin.svg';
import CongNhanDetMaySvg from '@/assets/icons/industry/cong-nhan-det-may.svg';
import CongNhanSvg from '@/assets/icons/industry/cong-nhan.svg';
import CongNhanDienTuSvg from '@/assets/icons/industry/cong-nhan-dien-tu.svg';
import CatTocGoiDauSvg from '@/assets/icons/industry/cat-toc-goi-dau.svg';
import GiaoVienSvg from '@/assets/icons/industry/giao-vien.svg';
import HanhChinhNhanSuSvg from '@/assets/icons/industry/hanh-chinh-nhan-su.svg';
import ITPhanMemSvg from '@/assets/icons/industry/it-phan-mem.svg';
import KhoDongGoiSvg from '@/assets/icons/industry/kho-dong-goi.svg';
import KinhDoanhSvg from '@/assets/icons/industry/kinh-doanh.svg';
import KeToanSvg from '@/assets/icons/industry/ke-toan.svg';
import KySuXayDungSvg from '@/assets/icons/industry/ky-su-xay-dung.svg';
import LaoDongPhoThongSvg from '@/assets/icons/industry/lao-dong-pho-thong.svg'; 
import LogisticsSvg from '@/assets/icons/industry/Logistics.svg';
import NailSvg from '@/assets/icons/industry/Nail.svg';
import NhanVienKhachSanSvg from '@/assets/icons/industry/nhan-vien-khach-san.svg';
import PhuBepSvg from '@/assets/icons/industry/phu-bep.svg';
import PhucVuSvg from '@/assets/icons/industry/phuc-vu.svg';
import QCQASvg from '@/assets/icons/industry/QC-QA.svg';
import ThietKeSvg from '@/assets/icons/industry/thiet-ke.svg';
import NganhNgheKhacSvg from '@/assets/icons/industry/nganh-nghe-khac.svg';
import ThuKySvg from '@/assets/icons/industry/thu-ky.svg';
import ThoiVuSvg from '@/assets/icons/industry/thoi-vu.svg';
import ThoCoKhiSvg from '@/assets/icons/industry/tho-co-khi.svg';
import ThoInSvg from '@/assets/icons/industry/tho-in.svg';
import ThoMaySvg from '@/assets/icons/industry/tho-may.svg';
import ThoMocSvg from '@/assets/icons/industry/tho-moc.svg';
import ThoSonSvg from '@/assets/icons/industry/tho-son.svg';
import ThoXayDungSvg from '@/assets/icons/industry/tho-xay-dung.svg';
import ThoOtoXeMaySvg from '@/assets/icons/industry/tho-oto-xe-may.svg';
import ThoDienSvg from '@/assets/icons/industry/tho-dien.svg';
import TrinhDuocVienSvg from '@/assets/icons/industry/trinh-duoc-vien.svg';
import ViecLamTetSvg from '@/assets/icons/industry/viec-lam-tet.svg';
import XuatNhapKhauSvg from '@/assets/icons/industry/xuat-nhap-khau.svg';
import BanHangSvg from '@/assets/icons/industry/ban-hang.svg';
import BanThoiGianSvg from '@/assets/icons/industry/ban-thoi-gian.svg';
import GiupViecSvg from '@/assets/icons/industry/giup-viec.svg';
import LaiXeSvg from '@/assets/icons/industry/lai-xe.svg';
import LeTanSvg from '@/assets/icons/industry/le-tan.svg';
import MarketingSvg from '@/assets/icons/industry/marketing.svg';
import NganhKhacSvg from '@/assets/icons/industry/nganh-nghe-khac.svg';
import NhanVienMassageSvg from '@/assets/icons/industry/nhan-vien-massage.svg';
import PhaCheSvg from '@/assets/icons/industry/pha-che.svg';
import QuanLySvg from '@/assets/icons/industry/quan-ly.svg';
import ShipperSvg from '@/assets/icons/industry/shipper.svg';
import SpaSvg from '@/assets/icons/industry/spa.svg';
import TelesaleSvg from '@/assets/icons/industry/telesale.svg';
import DauBepSvg from '@/assets/icons/industry/dau-bep.svg';

type IndustrySvgComponent = ComponentType<SvgProps>;

const normalizeIndustryName = (value: string) => (
  (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
);

const industrySvgMap = new Map<string, IndustrySvgComponent>([
  ['bao ve', BaoVeSvg],
  ['boc vac', BocVacSvg],
  ['buong phong', BuongPhongSvg],
  ['cham soc khach hang', ChamSocKhachHangSvg],
  ['cong nghe thong tin', CongNgheThongTinSvg],
  ['cong nhan det may', CongNhanDetMaySvg],
  ['cong nhan', CongNhanSvg],
  ['cong nhan dien tu', CongNhanDienTuSvg],
  ['cong nhan dien tu vien thong', CongNhanDienTuSvg],
  ['cat toc goi dau', CatTocGoiDauSvg],
  ['giao vien', GiaoVienSvg],
  ['hanh chinh nhan su', HanhChinhNhanSuSvg],
  ['it phan mem', ITPhanMemSvg],
  ['kho dong goi', KhoDongGoiSvg],
  ['kinh doanh', KinhDoanhSvg],
  ['ke toan', KeToanSvg],
  ['ky su xay dung', KySuXayDungSvg],
  ['lao dong pho thong', LaoDongPhoThongSvg],
  ['logistics', LogisticsSvg],
  ['nail', NailSvg],
  ['nhan vien khach san', NhanVienKhachSanSvg],
  ['phu bep', PhuBepSvg],
  ['phuc vu', PhucVuSvg],
  ['qc qa', QCQASvg],
  ['thiet ke', ThietKeSvg],
  ['thu ky', ThuKySvg],
  ['thoi vu', ThoiVuSvg],
  ['tho co khi', ThoCoKhiSvg],
  ['tho in', ThoInSvg],
  ['tho may', ThoMaySvg],
  ['tho moc', ThoMocSvg],
  ['tho son', ThoSonSvg],
  ['tho xay dung', ThoXayDungSvg],
  ['tho oto xe may', ThoOtoXeMaySvg],
  ['tho o to xe may', ThoOtoXeMaySvg],
  ['tho dien', ThoDienSvg],
  ['trinh duoc vien', TrinhDuocVienSvg],
  ['viec lam tet', ViecLamTetSvg],
  ['xuat nhap khau', XuatNhapKhauSvg],
  ['ban hang', BanHangSvg],
  ['ban thoi gian', BanThoiGianSvg],
  ['giup viec', GiupViecSvg],
  ['lai xe', LaiXeSvg],
  ['le tan', LeTanSvg],
  ['marketing', MarketingSvg],
  ['nganh khac', NganhKhacSvg],
  ['nhan vien massage', NhanVienMassageSvg],
  ['pha che', PhaCheSvg],
  ['quan ly', QuanLySvg],
  ['shipper', ShipperSvg],
  ['spa', SpaSvg],
  ['telesale', TelesaleSvg],
  ['dau bep', DauBepSvg],
  ['nganh nghe khac', NganhNgheKhacSvg],
]);

const industryKeywordMap: Array<{ keywords: string[]; icon: IndustrySvgComponent }> = [
  { keywords: ['ban hang'], icon: BanHangSvg },
  { keywords: ['ban thoi gian'], icon: BanThoiGianSvg },
  { keywords: ['giup viec'], icon: GiupViecSvg },
  { keywords: ['buong phong'], icon: BuongPhongSvg },
  { keywords: ['kinh doanh', 'sale'], icon: KinhDoanhSvg },
  { keywords: ['telesale'], icon: TelesaleSvg },
  { keywords: ['tai xe', 'lai xe'], icon: LaiXeSvg },
  { keywords: ['shipper', 'giao hang'], icon: ShipperSvg },
  { keywords: ['hanh chinh', 'nhan su'], icon: HanhChinhNhanSuSvg },
  { keywords: ['it', 'phan mem', 'lap trinh'], icon: ITPhanMemSvg },
  { keywords: ['marketing', 'truyen thong'], icon: MarketingSvg },
  { keywords: ['ke toan', 'kiem toan'], icon: KeToanSvg },
  { keywords: ['bao ve', 'an ninh'], icon: BaoVeSvg },
  { keywords: ['lao dong pho thong', 'cong nhan'], icon: CongNhanSvg },
  { keywords: ['xay dung'], icon: ThoXayDungSvg },
  { keywords: ['giao vien'], icon: GiaoVienSvg },
  { keywords: ['le tan'], icon: LeTanSvg },
  { keywords: ['thu ky'], icon: ThuKySvg },
  { keywords: ['dau bep'], icon: DauBepSvg },
  { keywords: ['phu bep'], icon: PhuBepSvg },
  { keywords: ['phuc vu'], icon: PhucVuSvg },
  { keywords: ['pha che'], icon: PhaCheSvg },
  { keywords: ['spa', 'massage'], icon: SpaSvg },
  { keywords: ['nail'], icon: NailSvg },
  { keywords: ['thoi vu'], icon: ThoiVuSvg },
  { keywords: ['logistics'], icon: LogisticsSvg },
  { keywords: ['qa qc'], icon: QCQASvg },
  { keywords: ['nganh nghe khac'], icon: NganhNgheKhacSvg },

];

const industrySvgResolvedCache = new Map<string, IndustrySvgComponent | null>();

export const getIndustrySvgIcon = (name: string): IndustrySvgComponent | null => {
  const normalized = normalizeIndustryName(name);
  if (!normalized) return null;
  if (industrySvgResolvedCache.has(normalized)) {
    return industrySvgResolvedCache.get(normalized) ?? null;
  }
  const exactIcon = industrySvgMap.get(normalized);
  if (exactIcon) {
    industrySvgResolvedCache.set(normalized, exactIcon);
    return exactIcon;
  }
  const byKeyword = industryKeywordMap.find((item) => item.keywords.some((keyword) => normalized.includes(keyword)));
  const resolved = byKeyword?.icon ?? null;
  industrySvgResolvedCache.set(normalized, resolved);
  return resolved;
};

export const getIndustryIcon = (name: string): IconName => {
  const lower = normalizeIndustryName(name);
  if (lower.includes('ban hang')) return 'ShoppingBag';
  if (lower.includes('tai xe') || lower.includes('lai xe')) return 'Car';
  if (lower.includes('shipper') || lower.includes('giao hang')) return 'Bike';
  if (lower.includes('cong nhan') || lower.includes('lao dong')) return 'HardHat';
  if (lower.includes('bao ve') || lower.includes('an ninh')) return 'Shield';
  if (lower.includes('ke toan') || lower.includes('kiem toan')) return 'Calculator';
  if (lower.includes('hanh chinh') || lower.includes('van phong')) return 'FileText';
  if (lower.includes('it') || lower.includes('phan mem') || lower.includes('lap trinh')) return 'Code';
  if (lower.includes('marketing') || lower.includes('truyen thong')) return 'Megaphone';
  if (lower.includes('xay dung') || lower.includes('kien truc')) return 'Hammer';
  if (lower.includes('dich vu') || lower.includes('phuc vu')) return 'Coffee';
  return 'Briefcase';
};

