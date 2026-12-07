"use client";

import { useState } from "react";
import ToolPageShell, { ToolPageHeader } from "../components/ToolPageShell";
import { useAuth } from "@/lib/authContext";
import {
  Shield, Search, Loader2, CheckCircle, XCircle, AlertTriangle, Globe, Lock, Server
} from "lucide-react";
import { Button } from "../components/ui/button";
import ToolFormCard from "../components/ToolFormCard";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

export default function WebsiteSecurityScore() {
  const { user, trackUsage } = useAuth();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const checkSecurity = async () => {
    if (!url.trim()) {
      toast.error("Please enter a website URL");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch(`/api/website-security-score?url=${encodeURIComponent(url.trim())}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to check website security");
      }

      setResult(data);
      toast.success("Security analysis completed!");
      
      if (user && trackUsage) {
        trackUsage("/website-security-score", 1, 1, {
          tool: "Website Security Score",
        });
      }
    } catch (error) {
      console.error("Security check error:", error);
      toast.error(error.message || "Failed to check website security");
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 71) return "text-primary";
    if (score >= 41) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBgColor = (score) => {
    if (score >= 71) return "bg-accent dark:bg-primary/10";
    if (score >= 41) return "bg-yellow-100 dark:bg-yellow-900/20";
    return "bg-red-100 dark:bg-red-900/20";
  };

  return (
    <ToolPageShell containerClassName="max-w-5xl">
        <div className="space-y-6">
          {/* Header */}
          <ToolPageHeader
            title="Website Security Score"
            description="Analyze your website's security configuration, SSL/TLS setup, security headers, and get a comprehensive security score."
            icon={Shield}
          />

          {/* Input Section */}
          <ToolFormCard title="Enter Website URL" icon={Globe}>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="flex-1 px-4 py-3 bg-muted/40 border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  onKeyPress={(e) => e.key === "Enter" && !loading && checkSecurity()}
                />
                <Button
                  onClick={checkSecurity}
                  disabled={loading}
                  className="bg-primary hover:bg-primary-hover text-primary-foreground"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5 mr-2" />
                      Analyze
                    </>
                  )}
                </Button>
              </div>
          </ToolFormCard>

          {/* Results */}
          {result && (
            <>
              {/* Score Card */}
              <ToolFormCard className={cn("border-2", getScoreBgColor(result.score))}>
                  <div className="text-center space-y-4">
                    <div className={cn("text-6xl font-bold", getScoreColor(result.score))}>
                      {result.score}
                      <span className="text-3xl">/100</span>
                    </div>
                    <Badge
                      className={cn(
                        "text-lg px-4 py-2",
                        result.score >= 71
                          ? "bg-primary text-primary-foreground"
                          : result.score >= 41
                            ? "bg-yellow-600 text-primary-foreground"
                            : "bg-red-600 text-primary-foreground"
                      )}
                    >
                      {result.riskLevel}
                    </Badge>
                    <p className="text-sm text-muted-foreground">
                      Domain: <span className="font-mono font-medium">{result.domain}</span>
                    </p>
                  </div>
              </ToolFormCard>

              {/* Security Checks */}
              <ToolFormCard title="Security Analysis" icon={Shield} contentClassName="space-y-6">
                  {/* Basic Checks */}
                  {result.checks.basic && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        Basic Checks
                      </h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">HTTPS Enabled</span>
                          {result.checks.basic.hasHttps ? (
                            <Badge className="bg-primary">Yes</Badge>
                          ) : (
                            <Badge variant="destructive">No</Badge>
                          )}
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">HTTP to HTTPS Redirect</span>
                          {result.checks.basic.redirectsToHttps ? (
                            <Badge className="bg-primary">Yes</Badge>
                          ) : (
                            <Badge variant="destructive">No</Badge>
                          )}
                        </div>
                        {result.checks.basic.responseTime && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Response Time</span>
                            <Badge>{result.checks.basic.responseTime}ms</Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <Separator />

                  {/* SSL/TLS */}
                  {result.checks.ssl && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Lock className="w-4 h-4" />
                        SSL/TLS Analysis
                      </h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">SSL Certificate</span>
                          {result.checks.ssl.hasSsl ? (
                            <Badge className="bg-primary">Valid</Badge>
                          ) : (
                            <Badge variant="destructive">Invalid/Missing</Badge>
                          )}
                        </div>
                        {result.checks.ssl.tlsVersion && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm">TLS Version</span>
                            <Badge>{result.checks.ssl.tlsVersion}</Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <Separator />

                  {/* Security Headers */}
                  {result.checks.securityHeaders && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        Security Headers
                      </h3>
                      <div className="space-y-2">
                        {Object.entries(result.checks.securityHeaders).map(([key, value]) => {
                          if (key === "error") return null;
                          const headerName = key
                            .replace(/([A-Z])/g, " $1")
                            .replace(/^./, (str) => str.toUpperCase());
                          return (
                            <div key={key} className="flex items-center justify-between">
                              <span className="text-sm">{headerName}</span>
                              {value === "Present" ? (
                                <Badge className="bg-primary">Present</Badge>
                              ) : (
                                <Badge variant="destructive">Missing</Badge>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <Separator />

                  {/* Domain Info */}
                  {result.checks.domainInfo && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Server className="w-4 h-4" />
                        Domain Information
                      </h3>
                      <div className="space-y-2">
                        {result.checks.domainInfo.ipAddress && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm">IP Address</span>
                            <Badge className="font-mono">{result.checks.domainInfo.ipAddress}</Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Recommendations */}
                  {result.recommendations && result.recommendations.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <h3 className="font-semibold mb-3 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-yellow-600" />
                          Recommendations
                        </h3>
                        <ul className="space-y-2">
                          {result.recommendations.map((rec, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm">
                              <span className="text-yellow-600 mt-0.5">•</span>
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}
              </ToolFormCard>
            </>
          )}
        </div>
    </ToolPageShell>
  );
}

