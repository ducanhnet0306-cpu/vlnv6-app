import CandidateStatusAlreadySvg from "@/assets/icons/candidate-status-already.svg";
import { IconProps } from "./icon-props";
import React from "react";

export const CandidateStatusAlreadyIcon = (props: IconProps) => {
    return <CandidateStatusAlreadySvg width={props.width} height={props.height} fill={props.color} />;
};
