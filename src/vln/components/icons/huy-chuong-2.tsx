import React from "react"
import Svg, { Path, Circle } from "react-native-svg"

export function HuyChuong2Icon({
  color = 'white',
  size,
  width = 12,
  height = 12,
}: {
  color?: string
  isActive?: boolean
  size?: number
  width?: number
  height?: number
}) {
  const w = size ?? width
  const h = size ?? height
  return (
    <Svg width={w} height={h} viewBox="0 0 12 12" fill="none">
      <Path
        d="M6.95996 3.73242C7.01122 3.89831 7.16428 4.01166 7.33789 4.01172H8.84961L7.61035 4.95898C7.47847 5.05973 7.42268 5.23207 7.47168 5.39062L7.94043 6.90723L6.74023 5.99023C6.61609 5.89551 6.45007 5.884 6.31543 5.95508L6.25977 5.99023L5.05859 6.90723L5.52832 5.39062C5.57732 5.23206 5.52153 5.05973 5.38965 4.95898L4.15039 4.01172H5.66211C5.83572 4.01166 5.98878 3.89831 6.04004 3.73242L6.5 2.24512L6.95996 3.73242Z"
        fill={color}
        stroke={color}
        strokeWidth={0.44}
      />
      <Path
        d="M4.08984 7.78906C4.74471 8.12566 5.49968 8.32835 6.30664 8.35645L4.25781 11.5762L3.69043 10.6035L3.62598 10.4941H2.39746L4.08984 7.78906ZM10.6025 10.4941H9.37402L9.30957 10.6035L8.74121 11.5762L6.69238 8.35645C7.49939 8.32849 8.25422 8.12556 8.90918 7.78906L10.6025 10.4941Z"
        fill={color}
        stroke={color}
        strokeWidth={0.44}
      />
      <Circle cx={6.5} cy={4.5} r={3.9} stroke={color} strokeWidth={1.2} />
    </Svg>
  )
}
