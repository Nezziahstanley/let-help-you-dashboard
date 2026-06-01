import React, { useMemo } from 'react';
import { storage } from '../../lib/storage';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Vote, Users, UserCheck, Activity, TrendingUp, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Badge } from '../../components/ui/badge';

export const AdminDashboard: React.FC = () => {
  const elections = storage.getElections();
  const candidates = storage.getCandidates();
  const votes = storage.getVotes();
  const users = storage.getUsers();
  const students = users.filter(u => u.role === 'STUDENT');

  const stats = [
    { title: 'Total Elections', value: elections.length, icon: Vote, color: 'bg-blue-500' },
    { title: 'Registered Voters', value: students.length, icon: UserCheck, color: 'bg-green-500' },
    { title: 'Total Candidates', value: candidates.length, icon: Users, color: 'bg-purple-500' },
    { title: 'Total Votes Cast', value: votes.length, icon: Activity, color: 'bg-orange-500' },
  ];

  const turnoutPercentage = students.length > 0 ? (votes.length / students.length) * 100 : 0;

  const chartData = useMemo(() => {
    return elections.map(e => {
      const electionVotes = votes.filter(v => v.electionId === e.id).length;
      return {
        name: e.title.length > 15 ? e.title.substring(0, 15) + '...' : e.title,
        votes: electionVotes
      };
    });
  }, [elections, votes]);

  const recentLogs = storage.getAuditLogs().slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-900">Election Overview</h2>
        <p className="text-slate-500">Monitor election progress and statistics in real-time.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                  <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
                </div>
                <div className={`${stat.color} p-3 rounded-xl text-white`}>
                  <stat.icon size={24} />
                </div>
              </div>
              <div className="mt-4 flex items-center text-xs text-slate-500">
                <TrendingUp size={12} className="mr-1 text-green-500" />
                <span className="text-green-500 font-medium">+12%</span>
                <span className="ml-1">from last election</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="text-primary" />
              Votes per Election
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="votes" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                No election data available yet.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Turnout Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Voter Turnout</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <div className="relative w-40 h-40">
              <svg className="w-full h-full" viewBox="0 0 36 36">
                <path
                  className="text-slate-100"
                  strokeDasharray="100, 100"
                  strokeWidth="3"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-primary"
                  strokeDasharray={`${turnoutPercentage}, 100`}
                  strokeWidth="3"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{turnoutPercentage.toFixed(1)}%</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider">Turnout</span>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4 w-full text-center">
              <div>
                <p className="text-xs text-slate-500">Eligible</p>
                <p className="text-lg font-bold">{students.length}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Voted</p>
                <p className="text-lg font-bold">{votes.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Activity className="text-primary" />
            Recent Activity Log
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentLogs.length > 0 ? recentLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                  <Activity size={14} className="text-slate-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">{log.action}</p>
                  <p className="text-xs text-slate-500 truncate">{log.details}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{new Date(log.timestamp).toLocaleDateString()}</p>
                </div>
              </div>
            )) : (
              <p className="text-center py-4 text-slate-400">No activity logged yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const BarChart3 = ({ className }: { className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>
  </svg>
);