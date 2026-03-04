import PointerSvg from "@/assets/images/pointer-icon.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const PointerFill = (props: IconProps) => {
  return <PointerSvg width={props.width} height={props.height} fill={props.color} />;
};
