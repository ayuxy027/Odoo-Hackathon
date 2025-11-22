import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

const leaders = [
  {
    id: 1,
    image:
      "https://images.unsplash.com/flagged/photo-1573740144655-bbb6e88fb18a?q=80&w=735&auto=format&fit=crop",
    alt: "Business leader 1",
  },
  {
    id: 2,
    image:
      "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=687&auto=format&fit=crop",
    alt: "Business leader 2",
  },
  {
    id: 3,
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=687&auto=format&fit=crop",
    alt: "Business leader 3",
  },
  {
    id: 4,
    image:
      "https://images.unsplash.com/photo-1546961329-78bef0414d7c?q=80&w=687&auto=format&fit=crop",
    alt: "Business leader 4",
  },
  {
    id: 5,
    image:
      "https://images.unsplash.com/photo-1639149888905-fb39731f2e6c?q=80&w=764&auto=format&fit=crop",
    alt: "Business leader 5",
  },
]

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
      <div className="mt-8">
        <Link to="/about">
          <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-6 text-base font-semibold rounded-lg shadow-lg transition-all">
            Start Managing Inventory
          </Button>
        </Link>
      </div>

      {/* Leader Images */}
      <div
        aria-label="Trusted by industry leaders"
        className="mt-16 flex max-md:overflow-x-auto gap-6 max-w-5xl w-full pb-6 justify-center"
      >
        {leaders.map((leader) => (
          <img
            key={leader.id}
            alt={leader.alt}
            className="w-36 h-44 hover:-translate-y-2 transition-transform duration-300 rounded-xl object-cover shrink-0 shadow-md hover:shadow-xl"
            height="176"
            src={leader.image}
            width="144"
          />
        ))}
      </div>

      {/* Trust Badge */}
      <div className="mt-8 mb-16 text-center">
        <p className="text-sm text-gray-500 mb-4">
          Trusted by 500+ businesses worldwide
        </p>
        <div className="flex items-center justify-center gap-8 flex-wrap opacity-60">
          <div className="text-2xl font-bold text-gray-400">Company A</div>
          <div className="text-2xl font-bold text-gray-400">Company B</div>
          <div className="text-2xl font-bold text-gray-400">Company C</div>
          <div className="text-2xl font-bold text-gray-400">Company D</div>
        </div>
      </div>
    </main>
  )
}
