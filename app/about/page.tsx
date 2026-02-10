import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export default function AboutPage() {
  return (
    <main className="container mx-auto px-4 py-10 space-y-10">
      {/* Hero Section */}
      <section className="text-center space-y-4">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          About DPBoss
        </h1>
        <p className="text-muted-foreground max-w-3xl mx-auto">
          DPBoss is a trusted information platform for Satta Matka results,
          charts, and market updates. We focus on fast updates, clean data,
          and user-friendly access across all popular Matka markets.
        </p>
      </section>

      <Separator />

      {/* What is Satta Matka */}
      <Card>
        <CardHeader>
          <CardTitle>What is Satta Matka?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            Satta Matka is a number-based game that originated in India during
            the 1960s. Initially, it was linked to cotton price movements in
            the Bombay Cotton Exchange and later evolved into a numerical
            lottery-style format.
          </p>
          <p>
            Today, Matka games are played across multiple markets like Kalyan,
            Mumbai, Milan, Rajdhani, and more, each with fixed opening and
            closing times.
          </p>
        </CardContent>
      </Card>

      {/* Why DPBoss */}
      <Card>
        <CardHeader>
          <CardTitle>Why Choose DPBoss?</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-6 text-sm text-muted-foreground">
          <ul className="space-y-2 list-disc pl-4">
            <li>Fast and accurate Matka results</li>
            <li>Daily updated charts and panels</li>
            <li>Mobile-friendly and lightweight design</li>
            <li>Support for multiple Indian languages</li>
          </ul>
          <ul className="space-y-2 list-disc pl-4">
            <li>Kalyan, Milan, Mumbai & Rajdhani markets</li>
            <li>Final Ank and Jodi charts</li>
            <li>Historical data for analysis</li>
            <li>Clean UI without misleading claims</li>
          </ul>
        </CardContent>
      </Card>

      {/* Markets */}
      <Card>
        <CardHeader>
          <CardTitle>Popular Matka Markets Covered</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-muted-foreground">
          <div>Kalyan Matka</div>
          <div>Mumbai Matka</div>
          <div>Milan Day & Night</div>
          <div>Rajdhani Day & Night</div>
          <div>Main Bazar</div>
          <div>Tara & Star Matka</div>
        </CardContent>
      </Card>

      {/* Responsible Play */}
      <Card>
        <CardHeader>
          <CardTitle>Responsible Usage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            DPBoss provides information strictly for educational and
            informational purposes. We do not promote or support illegal
            gambling activities.
          </p>
          <p>
            Users are advised to follow local laws and regulations. All
            numbers, charts, and content are based on publicly available
            data and historical records.
          </p>
        </CardContent>
      </Card>

      {/* Disclaimer */}
      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle className="text-destructive">Disclaimer</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground leading-relaxed">
          <p>
            Visiting and using this website is at your own risk. DPBoss is
            not affiliated with any illegal Matka operators. We do not
            guarantee winnings or fixed numbers.
          </p>
          <p className="mt-2">
            If you do not agree with this disclaimer, please discontinue
            using the platform.
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
