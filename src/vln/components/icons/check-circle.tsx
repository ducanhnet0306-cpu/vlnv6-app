import CheckCircleSvg from "@/assets/icons/check-circle.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const CheckCircleIcon = (props: IconProps) => {
  return <CheckCircleSvg width={props.width} height={props.height} fill={props.color} />;
};
