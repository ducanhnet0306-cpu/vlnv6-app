import CandidateStatusNotReadySvg from "@/assets/icons/candidate-status-not-ready.svg";
import { IconProps } from "./icon-props";
import React from "react";

export const CandidateStatusNotReadyIcon = (props: IconProps) => {
    return <CandidateStatusNotReadySvg width={props.width} height={props.height} fill={props.color} />;
};
