import CandidateNotPublishSvg from "@/assets/icons/candidate-not-publish.svg";
import { IconProps } from "./icon-props";
import React from "react";

export const CandidateNotPublishIcon = (props: IconProps) => {
    return <CandidateNotPublishSvg width={props.width} height={props.height} fill={props.color} />;
};
