import {
    BarChart3,
    Box,
    Globe,
    ShieldCheck,
    Zap,
    Truck
} from "lucide-react";

const features = [
    {
        title: "Real-Time Inventory",
        description: "Track items across warehouses.",
        icon: <Box className="w-5 h-5 text-indigo-600" />,
        bg: "bg-indigo-50",
    },
    {
        title: "Smart Analytics",
        description: "AI insights for optimization.",
        icon: <BarChart3 className="w-5 h-5 text-blue-600" />,
        bg: "bg-blue-50",
    },
    {
        title: "Global Logistics",
        description: "International shipments.",
        icon: <Globe className="w-5 h-5 text-emerald-600" />,
        bg: "bg-emerald-50",
    },
    {
        title: "Secure Storage",
        description: "Enterprise-grade security.",
        icon: <ShieldCheck className="w-5 h-5 text-rose-600" />,
        bg: "bg-rose-50",
    },
    {
        title: "Instant Alerts",
        description: "Real-time notifications.",
        icon: <Zap className="w-5 h-5 text-amber-600" />,
        bg: "bg-amber-50",
    },
    {
        title: "Fleet Management",
        description: "Optimize routes & tracking.",
        icon: <Truck className="w-5 h-5 text-violet-600" />,
        bg: "bg-violet-50",
    },
];

export const FeatureBentoGrid = () => {
    return (
        <div className="relative bg-white/30 backdrop-blur-xl border border-white/20 py-20 rounded-[3rem] overflow-hidden isolate shadow-xl">
            
            <div className="max-w-4xl mx-auto w-full px-4 relative z-10">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-semibold text-gray-900 mb-4 tracking-tight">
                        Everything you need
                    </h2>
                    <p className="text-gray-600 max-w-lg mx-auto">
                        Powerful features designed to streamline your inventory management and boost operational efficiency.
                    </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {features.map((feature, i) => (
                        <div
                            key={i}
                            className="group relative overflow-hidden rounded-2xl border border-white/40 bg-white/60 p-6 hover:bg-white/80 transition-all duration-300 shadow-sm"
                        >
                            <div className="flex flex-col gap-4">
                                <div className={`p-2.5 rounded-xl w-fit ${feature.bg}`}>
                                    {feature.icon}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-base text-gray-900 mb-1.5">
                                        {feature.title}
                                    </h3>
                                    <p className="text-gray-600 text-xs leading-relaxed">
                                        {feature.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
