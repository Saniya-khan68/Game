// components/hero-section.tsx
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  BarChart3, 
  Clock, 
  Shield, 
  TrendingUp,
  CheckCircle,
  Smartphone
} from "lucide-react"
import Link from "next/link"
import { ModeToggle } from "../mode-toggle"

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/30 pb-16 pt-24 md:pt-32">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-black/[0.02] bg-[size:20px_20px]" />
      
      <div className="container relative z-10 mx-auto px-4">
        <div className="text-center space-y-6 max-w-4xl mx-auto">
          {/* Badge */}
          <Badge 
            variant="outline" 
            className="px-4 py-1.5 text-sm font-semibold border-primary/20 bg-primary/5"
          >
            <Clock className="mr-2 h-3.5 w-3.5" />
            Live Updates • Since 1960s
          </Badge>

          {/* Main Heading */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
            <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              {process.env.NEXT_PUBLIC_WEBSITE_NAME}
            </span>
            <span className="block mt-2 text-foreground">
              Matka Results & Charts
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto font-medium">
            {process.env.NEXT_PUBLIC_WEBSITE_DESCRIPTION_FOR_SEO}
          </p>

          {/* Stats/Cards Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 max-w-2xl mx-auto">
            <Card className="border-primary/10 bg-card">
              <CardContent className="p-4 flex flex-col items-center">
                <BarChart3 className="h-8 w-8 text-primary mb-2" />
                <span className="text-2xl font-bold">100%</span>
                <span className="text-xs text-muted-foreground">Accuracy</span>
              </CardContent>
            </Card>
            
            <Card className="border-primary/10 bg-card">
              <CardContent className="p-4 flex flex-col items-center">
                <Clock className="h-8 w-8 text-primary mb-2" />
                <span className="text-2xl font-bold">24/7</span>
                <span className="text-xs text-muted-foreground">Updates</span>
              </CardContent>
            </Card>
            
            <Card className="border-primary/10 bg-card">
              <CardContent className="p-4 flex flex-col items-center">
                <TrendingUp className="h-8 w-8 text-primary mb-2" />
                <span className="text-2xl font-bold">15+</span>
                <span className="text-xs text-muted-foreground">Markets</span>
              </CardContent>
            </Card>
            
            <Card className="border-primary/10 bg-card">
              <CardContent className="p-4 flex flex-col items-center">
                <Smartphone className="h-8 w-8 text-primary mb-2" />
                <span className="text-2xl font-bold">100%</span>
                <span className="text-xs text-muted-foreground">Mobile Friendly</span>
              </CardContent>
            </Card>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Link href={'/game-calendar'}>
            <Button size="lg" className="gap-2 px-8">
              <CheckCircle className="h-4 w-4" />
              View Live Results
            </Button>
            </Link>
            <ModeToggle />
          </div>

          {/* Features */}
          <div className="pt-12">
            <Separator className="mb-8 max-w-md mx-auto" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-muted-foreground">
              <div className="flex items-center justify-center gap-2">
                <Shield className="h-4 w-4 text-green-500" />
                <span>Trusted Platform Since 1960s</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-500" />
                <span>Daily Updated Charts & Panels</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <Smartphone className="h-4 w-4 text-purple-500" />
                <span>Multiple Indian Languages</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Market Scroll */}
      <div className="mt-16 overflow-hidden">
        <div className="animate-marquee flex gap-8 whitespace-nowrap text-muted-foreground text-sm">
          {[
            "Kalyan Matka", 
            "Mumbai Matka", 
            "Milan Day & Night", 
            "Rajdhani Day & Night", 
            "Main Bazar", 
            "Tara & Star Matka",
            "Kolkata FF",
            "Delhi Bazar"
          ].map((market, index) => (
            <div key={index} className="flex items-center gap-8">
              <span className="font-medium">{market}</span>
              <Separator orientation="vertical" className="h-4" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}