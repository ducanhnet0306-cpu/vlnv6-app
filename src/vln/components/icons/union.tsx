import UnionSvg from "@/assets/icons/union.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const UnionIcon = (props: IconProps) => {
    return <UnionSvg width={props.width} height={props.height} fill={props.color} />;
};
