import HuyChuongSvg from "@/assets/icons/huy-chuong.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const HuyChuongIcon = (props: IconProps) => {
  return <HuyChuongSvg width={props.width} height={props.height} fill={props.color} />;
};
