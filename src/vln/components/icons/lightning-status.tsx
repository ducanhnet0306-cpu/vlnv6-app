import LightningStatusSvg from "@/assets/images/lightning-status.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const LightningStatusIcon = (props: IconProps) => {
  return <LightningStatusSvg width={props.width} height={props.height} fill={props.color} />;
};
