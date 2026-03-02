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
      // - brand: Màu thương hiệu chính (deep: xanh đậm, bright: xanh sáng)
      // - surface: Các màu nền, viền và dải phân cách (band: dải phân cách section, tint: nền nhẹ cho icon)
      // - text: Hệ màu chữ (dark: tiêu đề, muted: mô tả, subtle: thông tin phụ, darker: icon/placeholder)
      // - status: Các màu trạng thái (hot: đỏ gấp, urgent: xanh lá gấp, dangerDeep: giá lương)
      colors: {
        primary: '#084ab9', // Màu chính dùng cho button/action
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
      // spacing: Khoảng cách, padding và kích thước dùng chung
      // - gutter: Lề trái/phải mặc định của container (16px)
      // - badge/badge-gap: Padding và khoảng cách trong các nhãn Hot/Gấp
      // - logo: Kích thước chuẩn cho logo công ty (77px)
      // - dot: Khoảng cách giữa các chấm phân trang banner
      // - band: Chiều cao dải phân cách xám giữa các section
      // - gap-xs: Khoảng cách siêu nhỏ (6px) dùng cho các chấm indicator
      spacing: {
        gutter: '16px',
        'gutter-sm': '12px',
        'gutter-lg': '20px',
        'badge-gap': '2px',
        'badge': '10px',
        'gap-sm': '8px',
        'gap-xs': '6px',
        'section': '24px',
        'dot': '10px',
        'band': '24px',
        'logo': '77px',
      },
      // fontSize: Cỡ chữ và chiều cao dòng (lineHeight) chuẩn
      // - 10: Chữ rất nhỏ dùng cho nhãn (Hot/Gấp)
      // - 18: Tiêu đề các khối/section lớn
      // - xs-tight: Chữ nhỏ cho mô tả công việc (12px, lineHeight 18px)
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
