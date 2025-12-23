"use client"

import { useSearchParams, useRouter } from "next/navigation"
import { PageLayout } from "@/components/page-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Camera, PenSquare, Save, ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useEffect, useState } from "react"

type NutritionTotal = {
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
}
type NutritionItem = {
  input: string
  matched_to: string
  grams: number
  type: string
}


export default function NutritionDataPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { toast } = useToast()
  const source = searchParams.get("source")
  const [items, setItems] = useState<NutritionItem[]>([])

  const [nutrition, setNutrition] = useState<NutritionTotal | null>(null)

  useEffect(() => {
    const raw = sessionStorage.getItem("nutrition_result")
    if (!raw) {
      router.push("/")
      return
    }

    const parsed = JSON.parse(raw)
  setNutrition(parsed.total)
  setItems(parsed.items || [])

  }, [router])

  if (!nutrition) return null

const handleSave = async () => {
  try {
    const raw = sessionStorage.getItem("nutrition_result")
    if (!raw) throw new Error("No nutrition data found")

    const analysis = JSON.parse(raw)

    const res = await fetch("http://localhost:5000/meals", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
    source: source === "image" ? "image" : "manual",
    analysis,
}),

    })

    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || "Failed to save meal")
    }

    toast({
      title: "Saved to history",
      description: "Meal successfully stored",
    })

    sessionStorage.removeItem("nutrition_result")

    setTimeout(() => router.push("/history"), 800)

  } catch (err) {
    console.error(err)
    toast({
      title: "Save failed",
      description:
        err instanceof Error ? err.message : "Something went wrong",
      variant: "destructive",
    })
  }
}


  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto p-6 space-y-6">

        <div>
          <h1 className="text-3xl font-bold">Nutrition Analysis</h1>
          <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
            {source === "image" ? (
              <>
                <Camera className="w-4 h-4" />
                <span>Generated from meal photo</span>
              </>
            ) : (
              <>
                <PenSquare className="w-4 h-4" />
                <span>Generated from manual entry</span>
              </>
            )}
          </div>
        </div>
        {/* Identified food items */}
{items.length > 0 && (
  <Card>
    <CardHeader>
      <CardTitle className="text-lg">Identified Items</CardTitle>
      <CardDescription>
        Here’s what we detected from your input
      </CardDescription>
    </CardHeader>

    <CardContent className="space-y-2">
      {items.map((item, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between p-2 rounded-md bg-muted"
        >
          <div className="capitalize font-medium">
            {item.matched_to}
          </div>
          <div className="text-sm text-muted-foreground">
            {item.grams} g • {item.type}
          </div>
        </div>
      ))}
    </CardContent>
  </Card>
)}


        {/* Calories */}
        <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
          <CardHeader>
            <CardTitle className="text-5xl font-bold text-center">
              {nutrition.calories}
            </CardTitle>
            <CardDescription className="text-center">
              Total Calories
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Macronutrients */}
        <div className="space-y-4">
          {[
            { label: "Protein", value: nutrition.protein, max: 75 },
            { label: "Carbohydrates", value: nutrition.carbs, max: 250 },
            { label: "Fat", value: nutrition.fat, max: 65 },
            { label: "Fiber", value: nutrition.fiber, max: 25 },
          ].map((m) => (
            <Card key={m.label}>
              <CardContent className="pt-6">
                <div className="flex justify-between mb-2">
                  <span>{m.label}</span>
                  <span className="text-2xl font-bold">{m.value}g</span>
                </div>
                <Progress value={(m.value / m.max) * 100} />
                <p className="text-xs text-muted-foreground mt-2">
                  {Math.round((m.value / m.max) * 100)}% of daily value
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex gap-3">
          <Button onClick={handleSave} className="flex-1">
            <Save className="w-4 h-4 mr-2" />
            Save to History
          </Button>
          <Button onClick={() => router.push("/")} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>

      </div>
    </PageLayout>
  )
}
