"use client"

import { useState } from "react"
import { PageLayout } from "@/components/page-layout"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { AlertCircle, RefreshCcw } from "lucide-react"

// ----------------------
// Types
// ----------------------
type Recommendation = {
  title: string
  description: string
  priority: "high" | "medium" | "low"
}

// ----------------------
// Component
// ----------------------
export default function RecommendationsPage() {
  const [recs, setRecs] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ----------------------
  // Update recommendations
  // ----------------------
  const handleUpdate = async () => {
    try {
      setLoading(true)
      setError(null)

      const res = await fetch("http://localhost:5000/recommendations/update", {
        method: "POST",
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Failed to fetch recommendations")
      }

      const data = await res.json()
      setRecs(data.recommendations)

    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto p-6 space-y-6">

        {/* Header + Update Button */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Recommendations</h1>
            <p className="text-muted-foreground mt-2">
              Insights on food habits, nutrition balance, and recovery based on your data
            </p>
          </div>

          <Button variant="outline" onClick={handleUpdate} disabled={loading}>
            <RefreshCcw className="w-4 h-4 mr-2" />
            {loading ? "Updating..." : "Update"}
          </Button>
        </div>

        {/* Error */}
        {error && (
          <p className="text-sm text-red-500">{error}</p>
        )}

        {/* Empty state */}
        {!loading && recs.length === 0 && !error && (
          <p className="text-muted-foreground">
            Click <strong>Update</strong> to generate today’s recommendations.
          </p>
        )}

        {/* Recommendations */}
        <div className="space-y-4">
          {recs.map((rec, index) => (
            <Card
              key={index}
              className={
                rec.priority === "high"
                  ? "border-primary/50 bg-primary/5"
                  : ""
              }
            >
              <CardHeader>
                <CardTitle className="text-lg">{rec.title}</CardTitle>
                <CardDescription className="mt-2">
                  {rec.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        {/* Privacy Notice */}
        <Card className="bg-accent/30 border-accent">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Privacy Notice
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Recommendations are generated locally using your inputs. No personal data leaves your device.
            </p>
          </CardContent>
        </Card>

      </div>
    </PageLayout>
  )
}
