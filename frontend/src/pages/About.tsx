import { PageLayout } from "@/components/PageLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
    Package,
    TrendingUp,
    Shield,
    Zap,
    Users,
    BarChart3,
    Globe,
} from "lucide-react";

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
    ];

    const techStack = [
        { name: "React 19", category: "Frontend" },
        { name: "TypeScript", category: "Language" },
        { name: "Vite 7", category: "Build Tool" },
        { name: "Tailwind CSS 4", category: "Styling" },
        { name: "Express.js", category: "Backend" },
        { name: "SQLite", category: "Database" },
    ];

    return (
        <PageLayout>
            <div className="space-y-8">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900 flex items-center gap-3">
                            <Globe className="w-10 h-10 text-indigo-600" />
                            About StockMaster
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Inventory management made simple
                        </p>
                    </div>
                </div>

                <Card className="p-8 md:p-12 bg-white/95 backdrop-blur-sm border-gray-200 shadow-lg">
                    <div className="max-w-3xl">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">
                            Modern Inventory Management for Modern Teams
                        </h2>
                        <p className="text-lg text-gray-700 mb-6 leading-relaxed">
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

                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                        Key Features
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => (
                            <Card
                                key={index}
                                className="p-6 hover:shadow-lg transition-shadow bg-white/95 backdrop-blur-sm border-gray-200"
                            >
                                <div className="p-3 rounded-lg bg-indigo-100 text-indigo-600 inline-block mb-4">
                                    {feature.icon}
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                    {feature.title}
                                </h3>
                                <p className="text-sm text-gray-600">{feature.description}</p>
                            </Card>
                        ))}
                    </div>
                </div>

                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">
                        Technology Stack
                    </h2>
                    <Card className="p-8 bg-white/95 backdrop-blur-sm border-gray-200 shadow-lg">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                            {techStack.map((tech, index) => (
                                <div key={index} className="text-center">
                                    <div className="bg-gray-100 rounded-lg p-4 mb-2">
                                        <p className="font-semibold text-gray-900">{tech.name}</p>
                                    </div>
                                    <p className="text-xs text-gray-600">{tech.category}</p>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="p-6 text-center bg-green-50 border-green-200 shadow-lg">
                        <div className="text-4xl font-bold text-green-600 mb-2">99.9%</div>
                        <p className="text-sm text-gray-700 font-medium">
                            Uptime Guarantee
                        </p>
                    </Card>
                    <Card className="p-6 text-center bg-blue-50 border-blue-200 shadow-lg">
                        <div className="text-4xl font-bold text-blue-600 mb-2">
                            &lt;100ms
                        </div>
                        <p className="text-sm text-gray-700 font-medium">Response Time</p>
                    </Card>
                    <Card className="p-6 text-center bg-purple-50 border-purple-200 shadow-lg">
                        <div className="text-4xl font-bold text-purple-600 mb-2">24/7</div>
                        <p className="text-sm text-gray-700 font-medium">
                            System Monitoring
                        </p>
                    </Card>
                </div>

                <Card className="p-8 text-center bg-gray-900 text-white shadow-lg">
                    <h2 className="text-2xl font-bold mb-3">Ready to get started?</h2>
                    <p className="text-gray-300 mb-6">
                        Explore the dashboard and start managing your inventory today.
                    </p>
                    <Link to="/dashboard">
                        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                            Launch Dashboard
                        </Button>
                    </Link>
                </Card>
            </div>
        </PageLayout>
    );
};

export default About;
