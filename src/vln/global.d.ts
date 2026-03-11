/// <reference types="nativewind/types" />

declare module "*.svg" {
  import React from "react";
  import { SvgProps } from "react-native-svg";
  const content: React.FC<SvgProps>;
  export default content;
}

declare module "*.png" {
  const content: any;
  export default content;
}

// Chỉ cho typescript biết về module SVG, ví dụ khi import SVG như một component React
// import LightningSvg from "@/assets/images/lightning-fill.svg";
