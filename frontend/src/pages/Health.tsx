import { PageLayout } from "@/components/PageLayout";
import { useHealth } from "@/hooks/useHealth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Activity,
    Database,
    Server,
    RefreshCw,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Clock,
    Settings,
    ShoppingCart,
    Truck,
    Package,
    ArrowRightLeft,
    Wrench,
    History,
    Tag
} from "lucide-react";

const Health = () => {
    const { data, loading, error, refetch } = useHealth();

    const getStatusColor = (status: string) => {
        switch (status) {
            case "up":
            case "ok":
                return "text-green-600 bg-green-50 border-green-200";
            case "degraded":
                return "text-yellow-600 bg-yellow-50 border-yellow-200";
            case "down":
                return "text-red-600 bg-red-50 border-red-200";
            default:
                return "text-gray-600 bg-gray-50 border-gray-200";
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "up":
            case "ok":
                return <CheckCircle2 className="w-5 h-5" />;
            case "degraded":
                return <AlertCircle className="w-5 h-5" />;
            case "down":
                return <XCircle className="w-5 h-5" />;
            default:
                return <Activity className="w-5 h-5" />;
        }
    };

    const getServiceIcon = (serviceName: string) => {
        switch (serviceName.toLowerCase()) {
            case 'products service':
                return <Package className="w-6 h-6" />;
            case 'receipts service':
                return <ShoppingCart className="w-6 h-6" />;
            case 'deliveries service':
                return <Truck className="w-6 h-6" />;
            case 'transfers service':
                return <ArrowRightLeft className="w-6 h-6" />;
            case 'adjustments service':
                return <Wrench className="w-6 h-6" />;
            case 'move history service':
                return <History className="w-6 h-6" />;
            case 'dashboard service':
                return <Activity className="w-6 h-6" />;
            case 'categories service':
                return <Tag className="w-6 h-6" />;
            case 'health service':
                return <Settings className="w-6 h-6" />;
            default:
                return <Server className="w-6 h-6" />;
        }
    };

    const formatTimestamp = (timestamp?: string) => {
        if (!timestamp) return "N/A";
        const date = new Date(timestamp);
        return date.toLocaleString();
    };

    return (
        <PageLayout>
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900 flex items-center gap-3">
                            <Activity className="w-10 h-10 text-indigo-600" />
                            System Health
                        </h1>
                        <p className="text-gray-600 mt-2">
                            Monitor all system components and connections
                        </p>
                    </div>
                    <Button
                        onClick={() => refetch()}
                        disabled={loading}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                        <RefreshCw
                            className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
                        />
                        Refresh
                    </Button>
                </div>

                {error && (
                    <Card className="border-red-200 bg-red-50 p-6 shadow-lg">
                        <div className="flex items-center gap-3 text-red-800">
                            <XCircle className="w-6 h-6" />
                            <div>
                                <p className="font-semibold">Connection Error</p>
                                <p className="text-sm text-red-600 mt-1">{error}</p>
                            </div>
                        </div>
                    </Card>
                )}

                <Card
                    className={`p-8 border-2 shadow-lg ${data ? getStatusColor(data.status) : "border-gray-200 bg-white"
                        }`}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div
                                className={`p-4 rounded-full ${data ? getStatusColor(data.status) : "bg-gray-100"
                                    }`}
                            >
                                {data ? (
                                    getStatusIcon(data.status)
                                ) : (
                                    <Activity className="w-8 h-8" />
                                )}
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">
                                    Overall Status:{" "}
                                    {loading
                                        ? "Checking..."
                                        : data?.status?.toUpperCase() || "UNKNOWN"}
                                </h2>
                                <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                                    <Clock className="w-4 h-4" />
                                    <span>Last checked: {formatTimestamp(data?.timestamp)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Core Infrastructure Services */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="p-6 hover:shadow-lg transition-shadow bg-white/95 backdrop-blur-sm border-gray-200">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div
                                    className={`p-3 rounded-lg ${data?.systems.api
                                        ? getStatusColor(data.systems.api.status)
                                        : "bg-gray-100"
                                        }`}
                                >
                                    <Server className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        API Server
                                    </h3>
                                    <p className="text-sm text-gray-600">Express.js Backend</p>
                                </div>
                            </div>
                            <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${data?.systems.api
                                    ? getStatusColor(data.systems.api.status)
                                    : "bg-gray-100"
                                    }`}
                            >
                                {loading
                                    ? "..."
                                    : data?.systems.api.status.toUpperCase() || "UNKNOWN"}
                            </span>
                        </div>
                        <div className="space-y-2 text-sm text-gray-700">
                            <div className="flex justify-between">
                                <span className="font-medium">Endpoint:</span>
                                <span className="text-gray-600">http://localhost:4000</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-medium">Framework:</span>
                                <span className="text-gray-600">Express.js v4.21.2</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-medium">CORS:</span>
                                <span className="text-gray-600">Enabled</span>
                            </div>
                        </div>
                    </Card>

                    <Card className="p-6 hover:shadow-lg transition-shadow bg-white/95 backdrop-blur-sm border-gray-200">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div
                                    className={`p-3 rounded-lg ${data?.systems.database
                                        ? getStatusColor(data.systems.database.status)
                                        : "bg-gray-100"
                                        }`}
                                >
                                    <Database className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        Database
                                    </h3>
                                    <p className="text-sm text-gray-600">SQLite Storage</p>
                                </div>
                            </div>
                            <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold ${data?.systems.database
                                    ? getStatusColor(data.systems.database.status)
                                    : "bg-gray-100"
                                    }`}
                            >
                                {loading
                                    ? "..."
                                    : data?.systems.database.status.toUpperCase() || "UNKNOWN"}
                            </span>
                        </div>
                        <div className="space-y-2 text-sm text-gray-700">
                            <div className="flex justify-between">
                                <span className="font-medium">Driver:</span>
                                <span className="text-gray-600">
                                    {data?.systems.database.driver || "N/A"}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-medium">File:</span>
                                <span
                                    className="text-gray-600 truncate max-w-[200px]"
                                    title={data?.systems.database.file}
                                >
                                    {data?.systems.database.file || "N/A"}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-medium">Type:</span>
                                <span className="text-gray-600">File-based</span>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Individual Service Status */}
                <div>
                    <h2 className="text-2xl font-semibold text-gray-900 mb-6">Individual Services Status</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {data?.systems?.services?.details && Object.entries(data.systems.services.details).map(([key, service]) => (
                            <Card key={key} className="p-6 hover:shadow-lg transition-shadow bg-white/95 backdrop-blur-sm border-gray-200">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={`p-3 rounded-lg ${getStatusColor(service.status)
                                                }`}
                                        >
                                            {getServiceIcon(service.name)}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {service.name}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                {service.description}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(service.status)
                                            }`}
                                    >
                                        {service.status.toUpperCase()}
                                    </span>
                                </div>
                                <div className="space-y-2 text-sm text-gray-700">
                                    <div className="flex justify-between">
                                        <span className="font-medium">Version:</span>
                                        <span className="text-gray-600">{service.version}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-medium">Uptime:</span>
                                        <span className="text-gray-600">
                                            {(service.uptime as number).toFixed(2)}s
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-medium">Status:</span>
                                        <span className="text-gray-600 capitalize">{service.status}</span>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>

                <Card className="p-6 bg-gradient-to-r from-indigo-50 to-blue-50 border-indigo-200 shadow-lg">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-lg bg-indigo-100 text-indigo-600">
                            <Activity className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                Application Runtime
                            </h3>
                            <p className="text-sm text-gray-600">
                                Inventory Management System
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                            <p className="font-medium text-gray-700">Framework</p>
                            <p className="text-gray-600">React 19 + Node.js</p>
                        </div>
                        <div>
                            <p className="font-medium text-gray-700">Database</p>
                            <p className="text-gray-600">SQLite + better-sqlite3</p>
                        </div>
                        <div>
                            <p className="font-medium text-gray-700">Styling</p>
                            <p className="text-gray-600">Tailwind CSS + Radix UI</p>
                        </div>
                        <div>
                            <p className="font-medium text-gray-700">Environment</p>
                            <p className="text-gray-600">Development</p>
                        </div>
                    </div>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="p-6 text-center hover:shadow-lg transition-shadow bg-white/95 backdrop-blur-sm border-gray-200">
                        <div className="text-3xl font-bold text-indigo-600 mb-2">
                            {data?.systems?.services?.details ?
                              Object.values(data.systems.services.details)
                                .filter(svc => svc.status === 'up').length :
                              '0'}
                        </div>
                        <p className="text-sm text-gray-600 font-medium">
                            Active Services
                        </p>
                    </Card>
                    <Card className="p-6 text-center hover:shadow-lg transition-shadow bg-white/95 backdrop-blur-sm border-gray-200">
                        <div className="text-3xl font-bold text-red-600 mb-2">
                            {data?.systems?.services?.details ?
                              Object.values(data.systems.services.details)
                                .filter(svc => svc.status === 'down').length :
                              '0'}
                        </div>
                        <p className="text-sm text-gray-600 font-medium">
                            Failed Services
                        </p>
                    </Card>
                    <Card className="p-6 text-center hover:shadow-lg transition-shadow bg-white/95 backdrop-blur-sm border-gray-200">
                        <div className="text-3xl font-bold text-blue-600 mb-2">
                            {data?.systems?.services?.details ?
                              Object.keys(data.systems.services.details).length :
                              '0'}
                        </div>
                        <p className="text-sm text-gray-600 font-medium">
                            Total Services
                        </p>
                    </Card>
                </div>

                <div className="text-center text-sm text-gray-500">
                    <p>Monitoring updates automatically every 10 seconds</p>
                </div>
            </div>
        </PageLayout>
    );
};

export default Health;
