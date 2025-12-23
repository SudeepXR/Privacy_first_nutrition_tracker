"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PageLayout } from "@/components/page-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, X, PenSquare } from "lucide-react"

type FoodItem = {
  id: string
  name: string
  quantity: string
  servings: string
}

export default function ManualEntryPage() {
  const router = useRouter()
  const [foodItems, setFoodItems] = useState<FoodItem[]>([{ id: "1", name: "", quantity: "", servings: "" }])

  const addFoodItem = () => {
    setFoodItems([...foodItems, { id: Date.now().toString(), name: "", quantity: "", servings: "" }])
  }

  const removeFoodItem = (id: string) => {
    if (foodItems.length > 1) {
      setFoodItems(foodItems.filter((item) => item.id !== id))
    }
  }

  const updateFoodItem = (id: string, field: keyof FoodItem, value: string) => {
    setFoodItems(foodItems.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()

  const payload = {
    items: foodItems
      .filter(item => item.name.trim() !== "")
      .map(item => {
        const entry: any = { name: item.name }

        if (item.quantity) entry.grams = parseFloat(item.quantity)
        if (item.servings) entry.servings = parseFloat(item.servings)

        return entry
      }),
  }

  try {
    const response = await fetch("http://localhost:5000/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error || "Analysis failed")
    }

    const result = await response.json()

    // ✅ MATCH nutrition page
    sessionStorage.setItem("nutrition_result", JSON.stringify(result))

    router.push("/nutrition?source=manual")
  } catch (error) {
    console.error(error)
    alert(error instanceof Error ? error.message : "Something went wrong")
  }
}


  const isFormValid = foodItems.some((item) => item.name.trim())

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Manual Entry</h1>
          <p className="text-muted-foreground mt-2">Enter the foods you ate with quantities for nutrition analysis</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                {foodItems.map((item, index) => (
                  <div key={item.id} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium">Food Item {index + 1}</label>
                      {foodItems.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFoodItem(item.id)}
                          className="h-8 w-8 p-0"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="md:col-span-1">
                        <Input
                          placeholder="Food name *"
                          value={item.name}
                          onChange={(e) => updateFoodItem(item.id, "name", e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <Input
                          type="number"
                          placeholder="Quantity (grams)"
                          value={item.quantity}
                          onChange={(e) => updateFoodItem(item.id, "quantity", e.target.value)}
                          min="0"
                        />
                      </div>
                      <div>
                        <Input
                          type="number"
                          placeholder="Servings"
                          value={item.servings}
                          onChange={(e) => updateFoodItem(item.id, "servings", e.target.value)}
                          min="0"
                          step="0.5"
                        />
                      </div>
                    </div>
                    {index < foodItems.length - 1 && <div className="border-b border-border mt-4" />}
                  </div>
                ))}
              </div>

              <p className="text-sm text-muted-foreground">Enter either grams, servings, or both for better accuracy</p>

              <Button type="button" variant="outline" onClick={addFoodItem} className="w-full bg-transparent">
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>

              <Button type="submit" className="w-full" disabled={!isFormValid}>
                <PenSquare className="w-4 h-4 mr-2" />
                Analyze Meal
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <p className="text-sm font-medium">Quick tips:</p>
          <div className="text-sm text-muted-foreground space-y-1">
            <p>• Be specific with food names for better accuracy</p>
            <p>• Enter weight in grams when possible</p>
            <p>• Use servings for portion-based foods (e.g., 2 eggs, 1 cup rice)</p>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
