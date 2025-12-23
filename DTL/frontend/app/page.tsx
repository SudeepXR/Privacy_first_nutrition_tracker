"use client"
import { useEffect, useState } from "react"

import { PageLayout } from "@/components/page-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Shield, Upload, PenSquare } from "lucide-react"


type TodaySummary = {
  calories: number
  protein: number
  carbs: number
  fat: number
}


export default function HomePage() {
  const [summary, setSummary] = useState<TodaySummary | null>(null)
  useEffect(() => {
  const fetchTodaySummary = async () => {
    try {
      const res = await fetch("http://localhost:5000/analytics?range=today")
      if (!res.ok) return

      const data = await res.json()

      if (data.data.length > 0) {
        setSummary(data.data[0])
      } else {
        setSummary({
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
        })
      }
    } catch (err) {
      console.error(err)
    }
  }
  fetchTodaySummary()
}, [])

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-4 py-8">
          <h1 className="text-4xl md:text-5xl font-bold text-balance">Your Nutrition, Your Data.</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
            Track your meals and wellness with complete privacy. All data stays on your device—no cloud storage, no
            tracking.
          </p>
        </div>

        {/* Privacy Badge */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/50 text-accent-foreground">
            <Shield className="w-4 h-4" />
            <span className="text-sm font-medium">100% Local Processing</span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto">
          <Link href="/upload">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <Upload className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Upload a Meal Photo</CardTitle>
                <CardDescription>Snap a photo and get instant nutrition analysis</CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link href="/manual">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center mb-2">
                  <PenSquare className="w-6 h-6 text-accent" />
                </div>
                <CardTitle>Enter Meal Manually</CardTitle>
                <CardDescription>Type what you ate for quick tracking</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>

        {/* Daily Summary */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">Today's Summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Calories</CardDescription>
                <CardTitle className="text-3xl">{summary ? summary.calories : "--"}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">of 2,000 goal</p>
                <div className="mt-2 h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: "92%" }} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Protein</CardDescription>
                <CardTitle className="text-3xl"> {summary ? `${summary.protein}g` : "--"}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">of 75g goal</p>
                <div className="mt-2 h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-chart-2 rounded-full" style={{ width: "91%" }} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Carbs</CardDescription>
                <CardTitle className="text-3xl"> {summary ? `${summary.carbs}g` : "--"}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">of 250g goal</p>
                <div className="mt-2 h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-chart-3 rounded-full" style={{ width: "90%" }} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Fat</CardDescription>
                <CardTitle className="text-3xl">{summary ? `${summary.fat}g` : "--"}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">of 65g goal</p>
                <div className="mt-2 h-2 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full bg-chart-4 rounded-full" style={{ width: "80%" }} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
