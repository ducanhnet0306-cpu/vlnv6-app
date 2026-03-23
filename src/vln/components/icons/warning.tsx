import WarningSvg from "@/assets/icons/warning.svg";
import { IconProps } from "./icon-props";
import React from "react";


export const WarningIcon = (props: IconProps) => {
    return <WarningSvg width={props.width} height={props.height} fill={props.color} />;
};
