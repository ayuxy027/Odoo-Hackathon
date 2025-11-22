import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FeatureBentoGrid } from "./FeatureBentoGrid"

export const HeroSection = () => {
  return (
    <main className="grow flex flex-col items-center max-w-7xl mx-auto w-full px-4">
      {/* Badge */}
      <Button
        variant="outline"
        className="mt-16 mb-6 flex items-center space-x-2 border border-indigo-600 text-indigo-600 text-xs rounded-full px-4 pr-1.5 py-1.5 hover:bg-indigo-50 transition-colors bg-white"
        asChild
      >
        <Link to="/products">
          <span>Explore how we help manage inventory</span>
          <span className="flex items-center justify-center size-6 p-1 rounded-full bg-indigo-600 ml-2">
            <ArrowRight className="w-3.5 h-3.5 text-white" />
          </span>
        </Link>
      </Button>

      {/* Heading */}
      <h1 className="text-center text-gray-900 font-semibold text-3xl sm:text-4xl md:text-5xl lg:text-6xl max-w-4xl leading-tight animate-fade-in">
        Streamline Your Inventory with{" "}
        <span className="text-indigo-600">Smart Solutions</span>
      </h1>

      {/* Subheading */}
      <p className="mt-6 text-center text-gray-600 max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed">
        Transform your warehouse operations with real-time tracking, automated
        alerts, and intelligent inventory management designed for modern
        businesses.
      </p>

      {/* CTA Button */}
      <div className="mt-8 mb-20">
        <Link to="/about">
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-6 text-base font-semibold rounded-lg shadow-lg transition-all">
            Start Managing Inventory
          </Button>
        </Link>
      </div>

      {/* Feature Bento Grid */}
      <div className="w-full mb-24">
        <FeatureBentoGrid />
      </div>
    </main>
  )
}