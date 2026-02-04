import LightningSvg from "@/assets/images/lightning-fill.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const LightningFill = (props: IconProps) => {
  return <LightningSvg width={props.width} height={props.height} fill={props.color} />;
};
