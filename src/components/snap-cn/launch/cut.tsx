"use client"

import { createContext, useContext } from "react"

export type LaunchCut = "launch" | "short"

const LaunchCutContext = createContext<LaunchCut>("launch")

export const LaunchCutProvider = LaunchCutContext.Provider

export function useLaunchCut(): LaunchCut {
  return useContext(LaunchCutContext)
}
