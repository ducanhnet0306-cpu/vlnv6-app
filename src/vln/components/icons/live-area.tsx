import LiveAreaSvg from "@/assets/images/live-area.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const LiveAreaFill = (props: IconProps) => {
  return <LiveAreaSvg width={props.width} height={props.height} fill={props.color} />;
};
