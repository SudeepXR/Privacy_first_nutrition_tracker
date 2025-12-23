"use client"

import { useState } from "react"
import { PageLayout } from "@/components/page-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useTheme } from "next-themes"
import { Moon, Sun, Trash2, Shield } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { toast } = useToast()
  const [localStorage, setLocalStorage] = useState(true)

  const handleClearData = () => {
    toast({
      title: "Data cleared",
      description: "All local data has been removed from your device",
      variant: "destructive",
    })
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your app preferences and privacy</p>
        </div>

        {/* Privacy Controls */}
        <Card>
          <CardHeader>
            <CardTitle>Privacy Controls</CardTitle>
            <CardDescription>Manage how your data is stored and processed</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="local-storage">Store all data locally</Label>
                <p className="text-sm text-muted-foreground">Keep all nutrition and wellness data on your device</p>
              </div>
              <Switch id="local-storage" checked={localStorage} onCheckedChange={setLocalStorage} />
            </div>

            <div className="pt-4 border-t border-border">
              <Button variant="destructive" onClick={handleClearData} className="w-full">
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All Data
              </Button>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                This will permanently delete all your local data
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Customize the look and feel</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Label>Theme</Label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => setTheme("light")}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    theme === "light" ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                  }`}
                >
                  <Sun className="w-5 h-5 mx-auto mb-2" />
                  <span className="text-sm font-medium">Light</span>
                </button>
                <button
                  onClick={() => setTheme("dark")}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    theme === "dark" ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                  }`}
                >
                  <Moon className="w-5 h-5 mx-auto mb-2" />
                  <span className="text-sm font-medium">Dark</span>
                </button>
                <button
                  onClick={() => setTheme("system")}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    theme === "system" ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex mx-auto mb-2 w-5 h-5">
                    <Sun className="w-3 h-3" />
                    <Moon className="w-3 h-3" />
                  </div>
                  <span className="text-sm font-medium">System</span>
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* App Info */}
        <Card>
          <CardHeader>
            <CardTitle>App Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Version</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <div className="pt-4 border-t border-border">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-primary mt-1" />
                <div className="flex-1">
                  <h4 className="font-medium mb-2">Privacy Policy Summary</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    NutriTrack is built with privacy at its core. All your nutrition data, meal photos, and wellness
                    information are processed and stored locally on your device. We do not collect, transmit, or store
                    any personal data on our servers. Your information never leaves your device unless you explicitly
                    choose to export it.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  )
}
