import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import {
  ArrowLeft,
  Package,
  TrendingUp,
  Shield,
  Zap,
  Users,
  BarChart3,
  Globe,
} from "lucide-react"

const About = () => {
  const features = [
    {
      icon: <Package className="w-6 h-6" />,
      title: "Inventory Management",
      description:
        "Track and manage your inventory in real-time with powerful analytics and insights.",
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Smart Analytics",
      description:
        "Get actionable insights with comprehensive reports and data visualization.",
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Secure & Reliable",
      description:
        "Enterprise-grade security with real-time health monitoring and backups.",
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Lightning Fast",
      description:
        "Built with modern technologies for blazing fast performance.",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Team Collaboration",
      description:
        "Work seamlessly with your team with role-based access control.",
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Advanced Reporting",
      description:
        "Generate detailed reports and export data in multiple formats.",
    },
  ]

  const techStack = [
    { name: "React 19", category: "Frontend" },
    { name: "TypeScript", category: "Language" },
    { name: "Vite 7", category: "Build Tool" },
    { name: "Tailwind CSS 4", category: "Styling" },
    { name: "Express.js", category: "Backend" },
    { name: "SQLite", category: "Database" },
  ]

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-50 to-slate-100 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-slate-900 flex items-center gap-3">
              <Globe className="w-8 h-8 text-indigo-600" />
              About StockMaster
            </h1>
            <p className="text-slate-600 mt-1">
              Inventory management made simple
            </p>
          </div>
        </div>

        {/* Hero Section */}
        <Card className="p-8 md:p-12 mb-12 bg-linear-to-br from-indigo-50 to-blue-50 border-indigo-200">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Modern Inventory Management for Modern Teams
            </h2>
            <p className="text-lg text-slate-700 mb-6 leading-relaxed">
              StockMaster is a comprehensive inventory management system built
              with cutting-edge technologies. Our platform helps businesses
              streamline their operations, reduce costs, and make data-driven
              decisions with real-time insights.
            </p>
            <div className="flex gap-4">
              <Link to="/dashboard">
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                  Go to Dashboard
                </Button>
              </Link>
              <Link to="/health">
                <Button
                  variant="outline"
                  className="border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                >
                  View System Health
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* Features Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">
            Key Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="p-6 hover:shadow-lg transition-shadow"
              >
                <div className="p-3 rounded-lg bg-indigo-100 text-indigo-600 inline-block mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-600">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">
            Technology Stack
          </h2>
          <Card className="p-8">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {techStack.map((tech, index) => (
                <div key={index} className="text-center">
                  <div className="bg-slate-100 rounded-lg p-4 mb-2">
                    <p className="font-semibold text-slate-900">{tech.name}</p>
                  </div>
                  <p className="text-xs text-slate-600">{tech.category}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="p-6 text-center bg-linear-to-br from-green-50 to-emerald-50 border-green-200">
            <div className="text-4xl font-bold text-green-600 mb-2">99.9%</div>
            <p className="text-sm text-slate-700 font-medium">
              Uptime Guarantee
            </p>
          </Card>
          <Card className="p-6 text-center bg-linear-to-br from-blue-50 to-indigo-50 border-blue-200">
            <div className="text-4xl font-bold text-blue-600 mb-2">
              &lt;100ms
            </div>
            <p className="text-sm text-slate-700 font-medium">Response Time</p>
          </Card>
          <Card className="p-6 text-center bg-linear-to-br from-purple-50 to-pink-50 border-purple-200">
            <div className="text-4xl font-bold text-purple-600 mb-2">24/7</div>
            <p className="text-sm text-slate-700 font-medium">
              System Monitoring
            </p>
          </Card>
        </div>

        {/* Footer CTA */}
        <Card className="p-8 text-center bg-slate-900 text-white">
          <h2 className="text-2xl font-bold mb-3">Ready to get started?</h2>
          <p className="text-slate-300 mb-6">
            Explore the dashboard and start managing your inventory today.
          </p>
          <Link to="/dashboard">
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
              Launch Dashboard
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  )
}

export default About
