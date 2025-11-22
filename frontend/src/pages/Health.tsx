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

                <Card className="p-6 bg-indigo-50 border-indigo-200 shadow-lg">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-3 rounded-lg bg-indigo-100 text-indigo-600">
                            <Activity className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                Frontend Application
                            </h3>
                            <p className="text-sm text-gray-600">
                                React + Vite + TypeScript
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                            <p className="font-medium text-gray-700">Framework</p>
                            <p className="text-gray-600">React 19.2.0</p>
                        </div>
                        <div>
                            <p className="font-medium text-gray-700">Build Tool</p>
                            <p className="text-gray-600">Vite 7.2.4</p>
                        </div>
                        <div>
                            <p className="font-medium text-gray-700">Styling</p>
                            <p className="text-gray-600">Tailwind CSS 4</p>
                        </div>
                        <div>
                            <p className="font-medium text-gray-700">Port</p>
                            <p className="text-gray-600">:5173</p>
                        </div>
                    </div>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="p-6 text-center hover:shadow-lg transition-shadow bg-white/95 backdrop-blur-sm border-gray-200">
                        <div className="text-3xl font-bold text-indigo-600 mb-2">
                            {data
                                ? data.systems.api.status === "up" &&
                                    data.systems.database.status === "up"
                                    ? "100%"
                                    : "50%"
                                : "0%"}
                        </div>
                        <p className="text-sm text-gray-600 font-medium">
                            System Availability
                        </p>
                    </Card>
                    <Card className="p-6 text-center hover:shadow-lg transition-shadow bg-white/95 backdrop-blur-sm border-gray-200">
                        <div className="text-3xl font-bold text-green-600 mb-2">2</div>
                        <p className="text-sm text-gray-600 font-medium">
                            Active Services
                        </p>
                    </Card>
                    <Card className="p-6 text-center hover:shadow-lg transition-shadow bg-white/95 backdrop-blur-sm border-gray-200">
                        <div className="text-3xl font-bold text-blue-600 mb-2">10s</div>
                        <p className="text-sm text-gray-600 font-medium">
                            Auto-refresh Interval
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
