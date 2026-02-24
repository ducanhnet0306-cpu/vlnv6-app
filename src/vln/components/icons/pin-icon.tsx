import PinSvg from "@/assets/images/pin.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const PinIcon = (props: IconProps) => {
  return <PinSvg width={props.width} height={props.height} fill={props.color} rotation={-1.989} />;
};
