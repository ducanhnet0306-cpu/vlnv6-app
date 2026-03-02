/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./vln/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // colors: Hệ màu dùng chung
      // - brand: màu thương hiệu (chủ đạo, variant sâu/bright)
      // - surface: màu nền và viền (white, border, divider, band cho dải phân tách section)
      // - text: màu chữ chung (mặc định, muted, subtle, dark)
      // - status: màu trạng thái (hot/gấp/cảnh báo sâu)
      colors: {
        primary: '#084ab9',
        secondary: '#6c757d',
        brand: {
          DEFAULT: '#004DCD',
          deep: '#003082',
          bright: '#0030B2',
        },
        surface: {
          white: '#ffffff',
          border: '#E3E3E5',
          divider: '#F0F0F0',
          dividerDark: '#E3E3E5',
          band: '#F5F7F9',
          tint: '#F0F4FF',
          gray: '#F3F4F6',
        },
        text: {
          DEFAULT: '#212325',
          muted: '#64646D',
          subtle: '#999999',
          dark: '#333333',
          darker: '#717375',
          light: '#64646D',
          placeholder: '#A3A3A3',
        },
        status: {
          dangerDeep: '#BF1D28',
          urgent: '#007536',
          hot: '#D90000',
        },
      },
      // spacing: Khoảng cách/padding/gap dùng chung
      // - gutter: lề ngang container mặc định (px-gutter)
      // - gutter-sm/gutter-lg: biến thể nhỏ/lớn
      // - badge/badge-gap: padding và gap trong badge
      // - gap-sm: khoảng cách nhỏ giữa icon/text (gap-gap-sm)
      // - section: khoảng dưới section (pb-section)
      // - dot: kích thước/khai báo tiện cho các chấm phân trang (gap-dot)
      // - band: chiều cao dải phân tách giữa các khối (h-band)
      // - logo: kích thước logo nhà tuyển dụng
      spacing: {
        gutter: '16px',
        'gutter-sm': '12px',
        'gutter-lg': '20px',
        'badge-gap': '2px',
        'badge': '10px',
        'gap-sm': '8px',
        'section': '24px',
        'dot': '10px',
        'band': '24px',
        'logo': '77px',
        '1.5': '6px',
      },
      // fontSize: Cỡ chữ dùng chung (kèm lineHeight)
      // - 10: chữ nhỏ cho badge/caption
      // - 18: heading phụ/tiêu đề section
      fontSize: {
        18: ['18px', { lineHeight: '24px' }],
        10: ['10px', { lineHeight: '14px' }],
        'xs-tight': ['12px', { lineHeight: '18px' }],
      },
      // maxWidth: chuẩn hóa giới hạn độ rộng dùng chung
      // - chip: dùng cho text ngắn bị cắt (ví dụ location chip trong StickyHeader)
      maxWidth: {
        chip: '80px',
      },
    },
  },
  plugins: [],
};
