import { useSession } from 'next-auth/react';
import { useState, useEffect, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { UserVelocityMetric } from '../src/types/velocity';

type ActivityFilter = 'all' | 'commits' | 'prs' | 'issues';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [users, setUsers] = useState<UserVelocityMetric[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ActivityFilter>('all');
  const [selectedUser, setSelectedUser] = useState<UserVelocityMetric | null>(null);
  const [userDetailLoading, setUserDetailLoading] = useState(false);
  const [isMember, setIsMember] = useState<boolean | null>(null);

  // Set default date range (last 30 days)
  useEffect(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    setEndDate(end.toISOString().split('T')[0]);
    setStartDate(start.toISOString().split('T')[0]);
  }, []);

  // Check team membership when team changes
  useEffect(() => {
    if (!selectedTeamId || !session?.user?.id) {
      setIsMember(null);
      return;
    }

    const checkMembership = async () => {
      try {
        const res = await fetch(`/api/teams/${selectedTeamId}/membership`);
        if (res.ok) {
          const data = await res.json();
          setIsMember(data.isMember);
        } else {
          setIsMember(false);
        }
      } catch {
        setIsMember(false);
      }
    };

    checkMembership();
  }, [selectedTeamId, session?.user?.id]);

  // Fetch users when team/date changes
  useEffect(() => {
    if (!selectedTeamId || !startDate || !endDate || isMember === false) return;

    const fetchUsers = async () => {
      setLoading(true);
      setError(null);
      setSelectedUser(null);
      try {
        const res = await fetch(
          `/api/velocity/users?teamId=${selectedTeamId}&startDate=${startDate}&endDate=${endDate}`
        );
        if (!res.ok) {
          if (res.status === 403) {
            setIsMember(false);
            return;
          }
          throw new Error('Failed to fetch user contributions');
        }
        const data = await res.json();
        setUsers(data.users);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [selectedTeamId, startDate, endDate, isMember]);

  // Fetch user detail when selected user changes
  useEffect(() => {
    if (!selectedUser || !selectedTeamId || !startDate || !endDate) return;

    const fetchUserDetail = async () => {
      setUserDetailLoading(true);
      try {
        const res = await fetch(
          `/api/velocity/users?teamId=${selectedTeamId}&startDate=${startDate}&endDate=${endDate}&userId=${selectedUser.userId}`
        );
        if (!res.ok) throw new Error('Failed to fetch user details');
        const data = await res.json();
        setSelectedUser(data.users[0]);
      } catch (err) {
        console.error('Failed to fetch user detail:', err);
      } finally {
        setUserDetailLoading(false);
      }
    };

    fetchUserDetail();
  }, [selectedUser?.userId, selectedTeamId, startDate, endDate]);

  // Filter and sort users
  const processedUsers = useMemo(() => {
    let filtered = users;

    if (filter !== 'all') {
      filtered = users.filter((user) => {
        if (filter === 'commits') return user.commits > 0;
        if (filter === 'prs') return user.pullRequests > 0;
        if (filter === 'issues') return user.issues > 0;
        return true;
      });
    }

    return [...filtered].sort((a, b) => b.velocityScore - a.velocityScore);
  }, [users, filter]);

  if (status === 'loading') {
    return (
      <div className="flex justify-center items-center h-screen">Loading...</div>
    );
  }

  if (!session) {
    return (
      <div className="flex justify-center items-center h-screen">
        Please sign in to view the dashboard
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {/* Team selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Select Team</label>
        <select
          value={selectedTeamId}
          onChange={(e) => setSelectedTeamId(e.target.value)}
          className="border rounded px-3 py-2 w-full max-w-xs"
        >
          <option value="">-- Select a team --</option>
          {/* Team options would be populated here */}
        </select>
      </div>

      {/* Date range selector */}
      <div className="mb-6 flex gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border rounded px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">End Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="border rounded px-3 py-2"
          />
        </div>
      </div>

      {/* Team Contributions Section */}
      {isMember === true && (
        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">Team Contributions</h2>

          {/* Filter dropdown */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Filter by Activity</label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as ActivityFilter)}
              className="border rounded px-3 py-2"
            >
              <option value="all">All Activity</option>
              <option value="commits">Commits</option>
              <option value="prs">Pull Requests</option>
              <option value="issues">Issues</option>
            </select>
          </div>

          {/* Loading state */}
          {loading && (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* No contributions */}
          {!loading && !error && processedUsers.length === 0 && (
            <div className="text-gray-500 text-center py-8 border rounded">
              No contributions found for this period.
            </div>
          )}

          {/* Users table */}
          {!loading && !error && processedUsers.length > 0 && (
            <div className="overflow-x-auto border rounded">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th
                      className={`px-6 py-3 text-right text-xs font-medium uppercase tracking-wider ${
                        filter === 'commits'
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-500'
                      }`}
                    >
                      Commits
                    </th>
                    <th
                      className={`px-6 py-3 text-right text-xs font-medium uppercase tracking-wider ${
                        filter === 'prs' ? 'bg-green-100 text-green-700' : 'text-gray-500'
                      }`}
                    >
                      Pull Requests
                    </th>
                    <th
                      className={`px-6 py-3 text-right text-xs font-medium uppercase tracking-wider ${
                        filter === 'issues'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'text-gray-500'
                      }`}
                    >
                      Issues
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Velocity Score
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {processedUsers.map((user) => (
                    <tr
                      key={user.userId}
                      onClick={() => setSelectedUser(user)}
                      className={`cursor-pointer transition-colors ${
                        selectedUser?.userId === user.userId
                          ? 'bg-blue-50'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {user.name}
                            </div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td
                        className={`px-6 py-4 whitespace-nowrap text-right text-sm ${
                          filter === 'commits'
                            ? 'bg-blue-50 font-semibold'
                            : 'text-gray-900'
                        }`}
                      >
                        {user.commits}
                      </td>
                      <td
                        className={`px-6 py-4 whitespace-nowrap text-right text-sm ${
                          filter === 'prs' ? 'bg-green-50 font-semibold' : 'text-gray-900'
                        }`}
                      >
                        {user.pullRequests}
                      </td>
                      <td
                        className={`px-6 py-4 whitespace-nowrap text-right text-sm ${
                          filter === 'issues'
                            ? 'bg-yellow-50 font-semibold'
                            : 'text-gray-900'
                        }`}
                      >
                        {user.issues}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-gray-900">
                        {user.velocityScore}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* User detail chart */}
          {selectedUser && selectedUser.activityByDay && (
            <div className="mt-8 border rounded p-4">
              <h3 className="text-lg font-semibold mb-4">
                Activity for {selectedUser.name}
              </h3>
              {userDetailLoading ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={selectedUser.activityByDay}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="commits"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      name="Commits"
                    />
                    <Line
                      type="monotone"
                      dataKey="pullRequests"
                      stroke="#10b981"
                      strokeWidth={2}
                      name="Pull Requests"
                    />
                    <Line
                      type="monotone"
                      dataKey="issues"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      name="Issues"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          )}
        </div>
      )}

      {/* Not a team member message */}
      {isMember === false && selectedTeamId && (
        <div className="mt-8 bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded">
          You are not a member of this team. You cannot view contributions.
        </div>
      )}
    </div>
  );
}
