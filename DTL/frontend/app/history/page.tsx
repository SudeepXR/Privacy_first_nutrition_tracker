"use client"


import { useEffect } from "react"
import { useState } from "react"
import { PageLayout } from "@/components/page-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

// Mock data
// const mockMeals = [
//   { date: "2025-12-19", time: "08:30", type: "Breakfast", calories: 450 },
//   { date: "2025-12-19", time: "13:00", type: "Lunch", calories: 650 },
//   { date: "2025-12-18", time: "08:00", type: "Breakfast", calories: 380 },
//   { date: "2025-12-18", time: "12:30", type: "Lunch", calories: 720 },
//   { date: "2025-12-18", time: "19:00", type: "Dinner", calories: 580 },
// ]

type Meal = {
  id: number
  date: string
  time: string
  type: string
  calories: number
}

type ChartPoint = {
  day: string
  calories: number
  protein: number
}


// const mockChartData = [
//   { day: "Mon", calories: 1850, protein: 72 },
//   { day: "Tue", calories: 2100, protein: 85 },
//   { day: "Wed", calories: 1950, protein: 68 },
//   { day: "Thu", calories: 2050, protein: 78 },
//   { day: "Fri", calories: 1900, protein: 70 },
//   { day: "Sat", calories: 2200, protein: 82 },
//   { day: "Sun", calories: 1850, protein: 65 },
// ]

export default function HistoryPage() {
  const [filter, setFilter] = useState<"today" | "7days" | "30days">("7days")
  const [meals, setMeals] = useState<Meal[]>([])
  const [loading, setLoading] = useState(false)
  const [chartData, setChartData] = useState<ChartPoint[]>([])


  const fetchAnalytics = async (range: "today" | "7days" | "30days") => {
  try {
    const res = await fetch(
      `http://localhost:5000/analytics?range=${range}`
    )

    if (!res.ok) throw new Error("Failed to fetch analytics")

    const data = await res.json()
    setChartData(data.data)

  } catch (err) {
    console.error(err)
  }
}



  const fetchMeals = async (range: "today" | "7days" | "30days") => {
  try {
    setLoading(true)

    const res = await fetch(
      `http://localhost:5000/meals?range=${range}`
    )

    if (!res.ok) throw new Error("Failed to fetch meals")

    const data = await res.json()
    setMeals(data.meals)

  } catch (err) {
    console.error(err)
  } finally {
    setLoading(false)
  }
}

useEffect(() => {
  fetchMeals(filter)
  fetchAnalytics(filter)
}, [filter])



  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">History & Analytics</h1>
            <p className="text-muted-foreground mt-2">View your nutrition trends over time</p>
          </div>
          <div className="flex gap-2">
            {(["today", "7days", "30days"] as const).map((f) => (
              <Button key={f} variant={filter === f ? "default" : "outline"} size="sm" onClick={() => setFilter(f)}>
                {f === "today" ? "Today" : f === "7days" ? "Last 7 days" : "Last 30 days"}
              </Button>
            ))}
          </div>
        </div>

        {/* Charts */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Calories Over Time</CardTitle>
              <CardDescription>Daily calorie intake trend</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="calories"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--primary))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Protein Intake</CardTitle>
              <CardDescription>Daily protein consumption</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="protein"
                    stroke="hsl(var(--chart-2))"
                    strokeWidth={2}
                    dot={{ fill: "hsl(var(--chart-2))" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Meal History */}
        <Card>
  <CardHeader>
    <CardTitle>Recent Meals</CardTitle>
    <CardDescription>Your meal history</CardDescription>
  </CardHeader>

  <CardContent>
    <div className="space-y-3">
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading meals...</p>
      ) : meals.length === 0 ? (
        <p className="text-sm text-muted-foreground">No meals found</p>
      ) : (
        meals.map((meal) => (
          <div
            key={meal.id}
            className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
          >
            <div>
              <p className="font-medium">{meal.type}</p>
              <p className="text-sm text-muted-foreground">
                {meal.date} at {meal.time}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold">{meal.calories}</p>
              <p className="text-xs text-muted-foreground">calories</p>
            </div>
          </div>
        ))
      )}
    </div>
  </CardContent>
</Card>

      </div>
    </PageLayout>
  )
}
