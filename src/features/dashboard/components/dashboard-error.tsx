"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { dashboardContent as copy } from "../content"

/** Shown by the dashboard's error boundary. Details stay in the server log. */
export function DashboardError({ retry }: { retry: () => void }) {
  return (
    <Card role="alert" className="[--card-spacing:--spacing(8)]">
      <CardHeader className="justify-items-center text-center">
        <CardTitle className="text-lg">
          <h1>{copy.error.title}</h1>
        </CardTitle>
        <CardDescription>{copy.error.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center">
        <Button onClick={() => retry()}>{copy.error.retry}</Button>
      </CardContent>
    </Card>
  )
}
