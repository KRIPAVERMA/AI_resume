import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { resumeAPI, interviewAPI, trackerAPI } from '../services/api';
import { toast } from 'react-toastify';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    resumes: [],
    interviews: null,
    tracker: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [resumeRes, interviewRes, trackerRes] = await Promise.all([
        resumeAPI.getHistory(),
        interviewAPI.getStats(),
        trackerAPI.getStats(),
      ]);

      setStats({
        resumes: resumeRes.data.data || [],
        interviews: interviewRes.data.data,
        tracker: trackerRes.data.data,
      });
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  // Prepare chart data for interview scores
  const chartData = {
    labels: stats.interviews?.recentTrend?.map((item) => 
      new Date(item.date).toLocaleDateString()
    ) || [],
    datasets: [
      {
        label: 'Interview Score',
        data: stats.interviews?.recentTrend?.map((item) => item.score) || [],
        borderColor: 'rgb(14, 165, 233)',
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Recent Interview Performance',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">📊 Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Resume Stats */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Resumes Analyzed</p>
              <p className="text-3xl font-bold text-gray-900">{stats.resumes.length}</p>
            </div>
            <div className="text-4xl">📄</div>
          </div>
          {stats.resumes.length > 0 && (
            <p className="text-sm text-gray-500 mt-2">
              Latest Score: {stats.resumes[0].atsScore}/100
            </p>
          )}
        </div>

        {/* Interview Stats */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Interviews Done</p>
              <p className="text-3xl font-bold text-gray-900">
                {stats.interviews?.totalInterviews || 0}
              </p>
            </div>
            <div className="text-4xl">🤖</div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Avg Score: {stats.interviews?.averageScore || 0}/100
          </p>
        </div>

        {/* Applications Stats */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Applications</p>
              <p className="text-3xl font-bold text-gray-900">
                {stats.tracker?.total || 0}
              </p>
            </div>
            <div className="text-4xl">🏢</div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Interviews: {stats.tracker?.byStatus?.interview || 0}
          </p>
        </div>

        {/* Success Rate */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Selected</p>
              <p className="text-3xl font-bold text-green-600">
                {stats.tracker?.byStatus?.selected || 0}
              </p>
            </div>
            <div className="text-4xl">✅</div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Pending: {stats.tracker?.byStatus?.pending || 0}
          </p>
        </div>
      </div>

      {/* Charts and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interview Performance Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Interview Performance</h2>
          {stats.interviews?.recentTrend?.length > 0 ? (
            <Line data={chartData} options={chartOptions} />
          ) : (
            <p className="text-gray-500 text-center py-8">No interview data yet</p>
          )}
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Applications</h2>
          {stats.tracker?.recentApplications?.length > 0 ? (
            <div className="space-y-3">
              {stats.tracker.recentApplications.map((app, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium text-gray-900">{app.company}</p>
                    <p className="text-sm text-gray-600">{app.role}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      app.status === 'Selected'
                        ? 'bg-green-100 text-green-800'
                        : app.status === 'Interview'
                        ? 'bg-blue-100 text-blue-800'
                        : app.status === 'Rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No applications yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
