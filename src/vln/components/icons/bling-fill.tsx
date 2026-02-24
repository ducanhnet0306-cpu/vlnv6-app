import BlingSvg from "@/assets/images/bling-fill.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const BlingFill = (props: IconProps) => {
  return <BlingSvg width={props.width} height={props.height} fill={props.color} />;
};
