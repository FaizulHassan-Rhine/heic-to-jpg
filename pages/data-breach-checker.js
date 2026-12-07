"use client";

import { useState } from "react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import { useAuth } from "@/lib/authContext";
import {
  Shield, Search, Loader2, AlertTriangle, CheckCircle, Database, Mail, Globe
} from "lucide-react";
import { Button } from "../components/ui/button";
import ToolFormCard from "../components/ToolFormCard";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

export default function DataBreachChecker() {
  const { user, trackUsage } = useAuth();
  const [query, setQuery] = useState("");
  const [queryType, setQueryType] = useState("email");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const checkBreach = async () => {
    if (!query.trim()) {
      toast.error(`Please enter an ${queryType} address`);
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const param = queryType === "email" ? `email=${encodeURIComponent(query.trim())}` : `domain=${encodeURIComponent(query.trim())}`;
      const response = await fetch(`/api/data-breach-checker?${param}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to check data breaches");
      }

      setResult(data);
      toast.success("Breach check completed!");
      
      if (user && trackUsage) {
        trackUsage("/data-breach-checker", 1, 1, {
          tool: "Data Breach Checker",
        });
      }
    } catch (error) {
      console.error("Breach check error:", error);
      toast.error(error.message || "Failed to check data breaches");
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (riskLevel) => {
    if (riskLevel === "Low") return "text-primary";
    if (riskLevel === "Medium") return "text-yellow-600";
    if (riskLevel === "High" || riskLevel === "Critical") return "text-red-600";
    return "text-muted-foreground";
  };

  const getRiskBgColor = (riskLevel) => {
    if (riskLevel === "Low") return "bg-accent dark:bg-primary/10";
    if (riskLevel === "Medium") return "bg-yellow-100 dark:bg-yellow-900/20";
    if (riskLevel === "High" || riskLevel === "Critical") return "bg-red-100 dark:bg-red-900/20";
    return "bg-muted dark:bg-card/20";
  };

  return (
    <ToolPageShell containerClassName="max-w-5xl">
        <div className="space-y-6">
          {/* Header */}
          <ToolPageHeader
            title="Data Breach Checker"
            description="Check if your email address or domain has been exposed in known data breaches."
            icon={Database}
          />

          {/* Input Section */}
          <ToolFormCard title="Check for Breaches" icon={Database}>
              <div className="flex gap-2">
                <select
                  value={queryType}
                  onChange={(e) => setQueryType(e.target.value)}
                  className="px-4 py-3 bg-muted/40 border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="email">Email</option>
                  <option value="domain">Domain</option>
                </select>
                <input
                  type={queryType === "email" ? "email" : "text"}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={queryType === "email" ? "example@domain.com" : "example.com"}
                  className="flex-1 px-4 py-3 bg-muted/40 border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  onKeyPress={(e) => e.key === "Enter" && !loading && checkBreach()}
                />
                <Button
                  onClick={checkBreach}
                  disabled={loading}
                  className="bg-primary hover:bg-primary-hover text-primary-foreground"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5 mr-2" />
                      Check
                    </>
                  )}
                </Button>
              </div>
          </ToolFormCard>

          {/* Results */}
          {result && (
            <>
              {/* Status Card */}
              <ToolFormCard className={cn("border-2", getRiskBgColor(result.riskLevel))}>
                  <div className="text-center space-y-4">
                    <div className="flex items-center justify-center gap-3">
                      {result.breachCount === 0 ? (
                        <CheckCircle className="w-12 h-12 text-primary" />
                      ) : (
                        <AlertTriangle className="w-12 h-12 text-red-600" />
                      )}
                      <div>
                        <div className="text-2xl font-bold">
                          {result.breachCount === 0 ? "No Breaches Found" : `${result.breachCount} Breach${result.breachCount > 1 ? "es" : ""} Found`}
                        </div>
                        <Badge
                          className={cn(
                            "text-lg px-4 py-2 mt-2",
                            result.riskLevel === "Low"
                              ? "bg-primary text-primary-foreground"
                              : result.riskLevel === "Medium"
                                ? "bg-yellow-600 text-primary-foreground"
                                : "bg-red-600 text-primary-foreground"
                          )}
                        >
                          {result.riskLevel} Risk
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {result.type === "email" ? "Email" : "Domain"}: <span className="font-mono font-medium">{result.query}</span>
                    </p>
                  </div>
              </ToolFormCard>

              {/* Breach Details */}
              {result.breaches && result.breaches.length > 0 && (
                <ToolFormCard title="Breach Details" icon={Shield}>
                    <div className="space-y-4">
                      {result.breaches.map((breach, idx) => (
                        <div key={idx} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold">{breach.name}</h3>
                            <Badge variant={breach.severity === "High" ? "destructive" : "outline"}>
                              {breach.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground dark:text-muted-foreground mb-2">
                            Date: {breach.date}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <span className="text-xs font-medium">Exposed Data:</span>
                            {breach.exposedData.map((data, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {data}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                </ToolFormCard>
              )}

              {/* Recommendations */}
              {result.recommendations && result.recommendations.length > 0 && (
                <ToolFormCard title="Recommendations" icon={AlertTriangle}>
                    <ul className="space-y-2">
                      {result.recommendations.map((rec, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <span className="text-yellow-600 mt-0.5">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                </ToolFormCard>
              )}
            </>
          )}
        </div>
    </ToolPageShell>
  );
}

