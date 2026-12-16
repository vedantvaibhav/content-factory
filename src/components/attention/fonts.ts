import { Inter } from "next/font/google";

/*
 * Headlines use the system face (SF Pro Display on Apple devices); Inter stands
 * in everywhere else, the same stack aks-six-sigma uses.
 */
const inter = Inter({ subsets: ["latin"], weight: ["400", "500"], variable: "--att-inter" });

export const fontVariables = inter.variable;
