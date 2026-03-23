import NganhNgheSvg from "@/assets/icons/nganh-nghe.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const NganhNgheIcon = (props: IconProps) => {
  return <NganhNgheSvg width={props.width} height={props.height} fill={props.color} />;
};
