"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { brokerageContent } from "../content"

const copy = brokerageContent.pageError

/** Shown by the brokerage pages' error boundary. Details stay in the server log. */
export function BrokeragePageError({ retry }: { retry: () => void }) {
  return (
    <Card role="alert" className="mx-auto max-w-xl">
      <CardHeader>
        <CardTitle className="text-lg">
          <h1>{copy.title}</h1>
        </CardTitle>
        <CardDescription>{copy.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={() => retry()}>{copy.retry}</Button>
      </CardContent>
    </Card>
  )
}
