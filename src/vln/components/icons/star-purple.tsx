import StarPurpleSvg from "@/assets/images/star-purple.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const StarPurple = (props: IconProps) => {
  return <StarPurpleSvg width={props.width} height={props.height} fill={props.color} />;
};