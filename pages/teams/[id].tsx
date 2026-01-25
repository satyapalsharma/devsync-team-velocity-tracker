import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { getSession } from "next-auth/react";
import Head from "next/head";

interface TeamPageProps {
  team?: {
    id: string;
    name: string;
    slug: string;
    description?: string;
    minVelocity?: number | null;
    maxVelocity?: number | null;
  };
}

export default function TeamPage({ team: initialTeam }: TeamPageProps) {
  const router = useRouter();
  const { id } = router.query;

  const [team, setTeam] = useState(initialTeam);
  const [loading, setLoading] = useState(!initialTeam);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [minVelocity, setMinVelocity] = useState<string>("");
  const [maxVelocity, setMaxVelocity] = useState<string>("");

  useEffect(() => {
    async function fetchTeam() {
      if (!id || typeof id !== "string") return;

      try {
        const res = await fetch(`/api/teams/${id}`);
        if (!res.ok) {
          throw new Error("Failed to fetch team");
        }
        const data = await res.json();
        if (data.success) {
          setTeam(data.data);
          setMinVelocity(
            data.data.minVelocity !== undefined && data.data.minVelocity !== null
              ? String(data.data.minVelocity)
              : ""
          );
          setMaxVelocity(
            data.data.maxVelocity !== undefined && data.data.maxVelocity !== null
              ? String(data.data.maxVelocity)
              : ""
          );
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchTeam();
  }, [id]);

  async function handleSaveThresholds(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const payload: {
        minVelocity?: number | null;
        maxVelocity?: number | null;
      } = {};

      if (minVelocity === "") {
        payload.minVelocity = null;
      } else {
        const parsedMin = Number(minVelocity);
        if (Number.isNaN(parsedMin)) {
          setError("minVelocity must be a valid number");
          setSaving(false);
          return;
        }
        payload.minVelocity = parsedMin;
      }

      if (maxVelocity === "") {
        payload.maxVelocity = null;
      } else {
        const parsedMax = Number(maxVelocity);
        if (Number.isNaN(parsedMax)) {
          setError("maxVelocity must be a valid number");
          setSaving(false);
          return;
        }
        payload.maxVelocity = parsedMax;
      }

      const res = await fetch(`/api/teams/${id}/thresholds`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to update thresholds");
      }

      setTeam(data.data);
      setSuccess("Thresholds updated successfully");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading team...</p>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-red-500">Team not found</p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{team.name} - {process.env.NEXT_PUBLIC_APP_NAME || "DevSync"}</title>
      </Head>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{team.name}</h1>
          <p className="mt-2 text-gray-600">{team.description || "No description"}</p>
        </div>

        <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">Settings</h2>

          <form onSubmit={handleSaveThresholds} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="minVelocity"
                  className="block text-sm font-medium text-gray-700"
                >
                  Min Velocity
                </label>
                <input
                  id="minVelocity"
                  type="number"
                  min="0"
                  placeholder="e.g. 10"
                  value={minVelocity}
                  onChange={(e) => setMinVelocity(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Minimum acceptable velocity (lines per period). Leave empty for no minimum.
                </p>
              </div>

              <div>
                <label
                  htmlFor="maxVelocity"
                  className="block text-sm font-medium text-gray-700"
                >
                  Max Velocity
                </label>
                <input
                  id="maxVelocity"
                  type="number"
                  min="0"
                  placeholder="e.g. 500"
                  value={maxVelocity}
                  onChange={(e) => setMaxVelocity(e.target.value)}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Maximum acceptable velocity (lines per period). Leave empty for no maximum.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Thresholds"}
              </button>

              {success && (
                <span className="text-sm text-green-600">{success}</span>
              )}

              {error && (
                <span className="text-sm text-red-600">{error}</span>
              )}
            </div>
          </form>

          <div className="mt-8 rounded-md bg-gray-50 p-4">
            <h3 className="text-sm font-medium text-gray-900">Current Thresholds</h3>
            <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-gray-500">Min Velocity</dt>
                <dd className="text-sm text-gray-900">
                  {team.minVelocity !== undefined && team.minVelocity !== null
                    ? team.minVelocity
                    : "Not set"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-gray-500">Max Velocity</dt>
                <dd className="text-sm text-gray-900">
                  {team.maxVelocity !== undefined && team.maxVelocity !== null
                    ? team.maxVelocity
                    : "Not set"}
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
    </>
  );
}
