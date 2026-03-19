import React from "react";

export interface DigestEmailProps {
  data: {
    teamName: string;
    weekStart: string;
    weekEnd: string;
    totalCommits: number;
    previousTotalCommits: number;
    activeUsers: number;
    topUsers: Array<{ name: string; email: string; commits: number }>;
  };
}

export const DigestEmail: React.FC<DigestEmailProps> = ({ data }) => {
  const { teamName, weekStart, weekEnd, totalCommits, previousTotalCommits, activeUsers, topUsers } = data;

  const change = totalCommits - previousTotalCommits;
  const changePercent = previousTotalCommits === 0 ? 100 : Math.round((change / previousTotalCommits) * 100);
  const isPositive = change >= 0;

  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Weekly Velocity Digest</title>
      </head>
      <body style={{ margin: 0, padding: 0, fontFamily: "Arial, sans-serif", backgroundColor: "#f6f6f6" }}>
        <table width="100%" cellPadding={0} cellSpacing={0} border={0} style={{ backgroundColor: "#f6f6f6" }}>
          <tbody>
            <tr>
              <td align="center" style={{ padding: "40px 20px" }}>
                <table
                  width="600"
                  cellPadding={0}
                  cellSpacing={0}
                  border={0}
                  style={{ backgroundColor: "#ffffff", borderRadius: "8px", overflow: "hidden", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}
                >
                  {/* Header */}
                  <tbody>
                    <tr>
                      <td
                        style={{
                          backgroundColor: "#4f46e5",
                          padding: "30px 40px",
                          textAlign: "center",
                        }}
                      >
                        <h1 style={{ margin: 0, color: "#ffffff", fontSize: "24px", fontWeight: "600" }}>
                          Weekly Velocity Digest
                        </h1>
                        <p style={{ margin: "8px 0 0", color: "#e0e7ff", fontSize: "14px" }}>
                          {teamName} · {weekStart} to {weekEnd}
                        </p>
                      </td>
                    </tr>

                    {/* Summary Stats */}
                    <tr>
                      <td style={{ padding: "30px 40px" }}>
                        <table width="100%" cellPadding={0} cellSpacing={0} border={0}>
                          <tbody>
                            <tr>
                              <td width="33%" style={{ textAlign: "center", padding: "10px" }}>
                                <div style={{ fontSize: "28px", fontWeight: "bold", color: "#4f46e5" }}>{totalCommits}</div>
                                <div style={{ fontSize: "12px", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                  Total Commits
                                </div>
                              </td>
                              <td width="33%" style={{ textAlign: "center", padding: "10px" }}>
                                <div style={{ fontSize: "28px", fontWeight: "bold", color: "#10b981" }}>{activeUsers}</div>
                                <div style={{ fontSize: "12px", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                  Active Users
                                </div>
                              </td>
                              <td width="33%" style={{ textAlign: "center", padding: "10px" }}>
                                <div
                                  style={{
                                    fontSize: "28px",
                                    fontWeight: "bold",
                                    color: isPositive ? "#10b981" : "#ef4444",
                                  }}
                                >
                                  {isPositive ? "+" : ""}
                                  {changePercent}%
                                </div>
                                <div style={{ fontSize: "12px", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                                  vs Last Week
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>

                    {/* Top Contributors */}
                    <tr>
                      <td style={{ padding: "0 40px 30px" }}>
                        <h2 style={{ margin: "0 0 16px", fontSize: "18px", color: "#111827", borderBottom: "2px solid #f3f4f6", paddingBottom: "8px" }}>
                          Top Contributors
                        </h2>
                        {topUsers.length === 0 ? (
                          <p style={{ color: "#6b7280", fontSize: "14px", margin: 0 }}>No commits recorded this period.</p>
                        ) : (
                          <table width="100%" cellPadding={0} cellSpacing={0} border={0}>
                            <tbody>
                              {topUsers.map((user, index) => (
                                <tr key={user.email}>
                                  <td
                                    style={{
                                      padding: "12px 0",
                                      borderBottom: index < topUsers.length - 1 ? "1px solid #f3f4f6" : "none",
                                    }}
                                  >
                                    <table width="100%" cellPadding={0} cellSpacing={0} border={0}>
                                      <tbody>
                                        <tr>
                                          <td style={{ width: "30px", paddingRight: "12px" }}>
                                            <div
                                              style={{
                                                width: "28px",
                                                height: "28px",
                                                borderRadius: "50%",
                                                backgroundColor: index === 0 ? "#fbbf24" : index === 1 ? "#9ca3af" : index === 2 ? "#b45309" : "#e5e7eb",
                                                color: index < 3 ? "#ffffff" : "#6b7280",
                                                textAlign: "center",
                                                lineHeight: "28px",
                                                fontSize: "12px",
                                                fontWeight: "bold",
                                              }}
                                            >
                                              {index + 1}
                                            </div>
                                          </td>
                                          <td>
                                            <div style={{ fontSize: "14px", fontWeight: "600", color: "#111827" }}>{user.name}</div>
                                            <div style={{ fontSize: "12px", color: "#9ca3af" }}>{user.email}</div>
                                          </td>
                                          <td align="right" style={{ paddingLeft: "10px" }}>
                                            <span
                                              style={{
                                                backgroundColor: "#eef2ff",
                                                color: "#4f46e5",
                                                padding: "4px 12px",
                                                borderRadius: "9999px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                              }}
                                            >
                                              {user.commits} {user.commits === 1 ? "commit" : "commits"}
                                            </span>
                                          </td>
                                        </tr>
                                      </tbody>
                                    </table>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </td>
                    </tr>

                    {/* Footer */}
                    <tr>
                      <td
                        style={{
                          backgroundColor: "#f9fafb",
                          padding: "20px 40px",
                          textAlign: "center",
                          borderTop: "1px solid #e5e7eb",
                        }}
                      >
                        <p style={{ margin: 0, fontSize: "12px", color: "#9ca3af" }}>
                          This is an automated digest from DevSync. You are receiving this because you are a member of{" "}
                          <strong>{teamName}</strong>.
                        </p>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  );
};