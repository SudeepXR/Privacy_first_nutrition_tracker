"use client"

import type React from "react"

import { useState } from "react"
import { PageLayout } from "@/components/page-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { useToast } from "@/hooks/use-toast"

export default function FeelingsPage() {
  const { toast } = useToast()
  const [energyLevel, setEnergyLevel] = useState([5])
  const [hungerLevel, setHungerLevel] = useState([5])
  const [fullnessBloating, setFullnessBloating] = useState([5])
  const [mood, setMood] = useState([5])
  const [focus, setFocus] = useState([5])
  const [sleepQuality, setSleepQuality] = useState([5])
  const [digestionComfort, setDigestionComfort] = useState([5])
  const [cravings, setCravings] = useState<string[]>([])
  const [discomfort, setDiscomfort] = useState<string[]>([])
  const [workout, setWorkout] = useState<boolean | null>(null)
  const [workoutQuality, setWorkoutQuality] = useState([5])

  const toggleCraving = (craving: string) => {
    setCravings((prev) => (prev.includes(craving) ? prev.filter((c) => c !== craving) : [...prev, craving]))
  }

  const toggleDiscomfort = (item: string) => {
    setDiscomfort((prev) => (prev.includes(item) ? prev.filter((d) => d !== item) : [...prev, item]))
  }

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()

  try {
    const payload = {
      energy: energyLevel[0],
      hunger: hungerLevel[0],
      fullness: fullnessBloating[0],
      mood: mood[0],
      focus: focus[0],
      sleep: sleepQuality[0],
      digestion: digestionComfort[0],
      cravings,
      discomfort,
      workout,
      workoutQuality: workout ? workoutQuality[0] : null,
    }

    const res = await fetch("http://localhost:5000/feelings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (!res.ok) throw new Error("Failed to save feelings")

    toast({
      title: "Daily wellness saved",
      description: "Your daily check-in has been updated",
    })

  } catch (err) {
    console.error(err)
    toast({
      title: "Save failed",
      description: "Could not save daily wellness data",
      variant: "destructive",
    })
  }
}


  const getEmojiForValue = (value: number, type: string) => {
    if (type === "energy") {
      if (value <= 3) return "🔋🪫"
      if (value <= 6) return "🔋"
      return "🔋⚡"
    }
    if (type === "hunger") {
      if (value <= 3) return "🍽️😊"
      if (value <= 6) return "🍽️"
      return "🍽️😋"
    }
    if (type === "fullness") {
      if (value <= 3) return "😊"
      if (value <= 6) return "😐"
      return "🤢"
    }
    if (type === "mood") {
      if (value <= 3) return "😞"
      if (value <= 6) return "😐"
      return "🙂"
    }
    if (type === "focus") {
      if (value <= 3) return "🧠💤"
      if (value <= 6) return "🧠"
      return "🧠✨"
    }
    if (type === "sleep") {
      if (value <= 3) return "😴😞"
      if (value <= 6) return "😴"
      return "😴✨"
    }
    if (type === "digestion") {
      if (value <= 3) return "🚽😊"
      if (value <= 6) return "🚽"
      return "🚽😣"
    }
    return ""
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Feelings & Lifestyle</h1>
          <p className="text-muted-foreground mt-2">Track your daily wellness to understand patterns</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Energy Level {getEmojiForValue(energyLevel[0], "energy")}
              </CardTitle>
              <CardDescription>How energetic do you feel today?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{energyLevel[0]}/10</span>
              </div>
              <Slider value={energyLevel} onValueChange={setEnergyLevel} min={1} max={10} step={1} className="w-full" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Very low</span>
                <span>Very high</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Hunger Level {getEmojiForValue(hungerLevel[0], "hunger")}
              </CardTitle>
              <CardDescription>How hungry are you feeling?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{hungerLevel[0]}/10</span>
              </div>
              <Slider value={hungerLevel} onValueChange={setHungerLevel} min={1} max={10} step={1} className="w-full" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Not hungry</span>
                <span>Very hungry</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Fullness / Bloating {getEmojiForValue(fullnessBloating[0], "fullness")}
              </CardTitle>
              <CardDescription>How full or bloated do you feel?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{fullnessBloating[0]}/10</span>
              </div>
              <Slider
                value={fullnessBloating}
                onValueChange={setFullnessBloating}
                min={1}
                max={10}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Comfortable</span>
                <span>Very bloated</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">Mood {getEmojiForValue(mood[0], "mood")}</CardTitle>
              <CardDescription>How would you rate your mood today?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{mood[0]}/10</span>
              </div>
              <Slider value={mood} onValueChange={setMood} min={1} max={10} step={1} className="w-full" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Poor</span>
                <span>Excellent</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Focus / Productivity {getEmojiForValue(focus[0], "focus")}
              </CardTitle>
              <CardDescription>How focused and productive are you?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{focus[0]}/10</span>
              </div>
              <Slider value={focus} onValueChange={setFocus} min={1} max={10} step={1} className="w-full" />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Can't focus</span>
                <span>Very focused</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Sleep Quality {getEmojiForValue(sleepQuality[0], "sleep")}
              </CardTitle>
              <CardDescription>How well did you sleep last night?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{sleepQuality[0]}/10</span>
              </div>
              <Slider
                value={sleepQuality}
                onValueChange={setSleepQuality}
                min={1}
                max={10}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Poor</span>
                <span>Excellent</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Digestion Comfort {getEmojiForValue(digestionComfort[0], "digestion")}
              </CardTitle>
              <CardDescription>How comfortable is your digestion?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-3xl font-bold">{digestionComfort[0]}/10</span>
              </div>
              <Slider
                value={digestionComfort}
                onValueChange={setDigestionComfort}
                min={1}
                max={10}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Comfortable</span>
                <span>Uncomfortable</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cravings</CardTitle>
              <CardDescription>Any cravings today?</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3">
                {["Sweet", "Salty", "None"].map((craving) => (
                  <button
                    key={craving}
                    type="button"
                    onClick={() => toggleCraving(craving)}
                    className={`py-3 px-4 rounded-lg border-2 transition-all font-medium text-sm ${
                      cravings.includes(craving)
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    {craving}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Any Discomfort?</CardTitle>
              <CardDescription>Select all that apply</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {["Acid reflux", "Bloating", "Headache", "None"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleDiscomfort(item)}
                    className={`py-3 px-4 rounded-lg border-2 transition-all font-medium text-sm ${
                      discomfort.includes(item)
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Workout Done?</CardTitle>
              <CardDescription>Did you exercise today?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Yes", value: true },
                  { label: "No", value: false },
                ].map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => setWorkout(option.value)}
                    className={`py-3 px-4 rounded-lg border-2 transition-all font-medium ${
                      workout === option.value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {workout === true && (
                <div className="mt-6 pt-6 border-t border-border space-y-4">
                  <div>
                    <h3 className="font-medium mb-1">How good did the workout feel?</h3>
                    <p className="text-sm text-muted-foreground">Rate your workout quality</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">{workoutQuality[0]}/10</span>
                  </div>
                  <Slider
                    value={workoutQuality}
                    onValueChange={setWorkoutQuality}
                    min={1}
                    max={10}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Poor</span>
                    <span>Excellent</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" size="lg">
            Save Daily Check-in
          </Button>
        </form>
      </div>
    </PageLayout>
  )
}
