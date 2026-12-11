import {
  ActivityIcon,
  ChartPieIcon,
  LandmarkIcon,
  ScaleIcon,
} from "lucide-react"

import { dashboardContent } from "../content"

const icons = [ActivityIcon, ChartPieIcon, ScaleIcon, LandmarkIcon] as const

/**
 * Questions to start with, each with its icon: what a beginner can ask
 * without knowing what to ask. The wording is what the engine reads, so
 * change it with the engine's chat in mind.
 */
export const guideStarters = dashboardContent.guide.starters.map(
  (question, index) => ({ question, Icon: icons[index] ?? ActivityIcon }),
)
