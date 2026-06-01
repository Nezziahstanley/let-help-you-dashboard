import React, { useState, useEffect } from 'react';
import { storage } from '../../lib/storage';
import { Election, Candidate, Vote } from '../../types';
import { useAuth } from '../../lib/auth-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { 
  Vote as VoteIcon, 
  CheckCircle2, 
  Clock, 
  Info, 
  User as UserIcon,
  ChevronRight,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [elections, setElections] = useState<Election[]>([]);
  const [userVotes, setUserVotes] = useState<Vote[]>([]);

  useEffect(() => {
    setElections(storage.getElections());
    setUserVotes(storage.getVotes().filter(v => v.voterId === user?.id));
  }, [user]);

  const ongoingElections = elections.filter(e => e.status === 'ONGOING');
  const publishedElections = elections.filter(e => e.status === 'PUBLISHED');

  const hasVoted = (electionId: string) => {
    return userVotes.some(v => v.electionId === electionId);
  };

  return (
    <div className="space-y-8">
      <div className="bg-primary/5 rounded-3xl p-8 border border-primary/10 relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-slate-900">Welcome, {user?.name}</h2>
          <p className="text-slate-600 mt-2 max-w-lg">
            Exercise your right to vote and help shape the future of our university student leadership.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl border border-white shadow-sm flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium text-slate-700">{ongoingElections.length} Active Elections</span>
            </div>
            <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl border border-white shadow-sm flex items-center gap-2">
              <CheckCircle2 size={16} className="text-primary" />
              <span className="text-sm font-medium text-slate-700">{userVotes.length} Votes Cast</span>
            </div>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none translate-x-10 translate-y-10">
          <VoteIcon size={200} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Elections */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Clock className="text-orange-500" size={20} />
              Ongoing Elections
            </h3>
          </div>
          
          <div className="space-y-4">
            {ongoingElections.length > 0 ? ongoingElections.map(election => {
              const voted = hasVoted(election.id);
              return (
                <Card key={election.id} className={`overflow-hidden transition-all duration-300 ${voted ? 'bg-slate-50/50' : 'hover:shadow-lg hover:border-primary/20'}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <Badge variant="outline" className="text-[10px] uppercase tracking-wider">{election.category}</Badge>
                        <CardTitle className="text-lg">{election.title}</CardTitle>
                        <p className="text-sm text-slate-500 line-clamp-1">{election.description}</p>
                      </div>
                      {voted ? (
                        <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                          <CheckCircle2 size={12} /> Voted
                        </div>
                      ) : (
                        <Badge className="bg-green-600">Active Now</Badge>
                      )}
                    </div>
                    
                    <div className="mt-6 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={14} />
                        <span>Closes {new Date(election.endDate).toLocaleDateString()}</span>
                      </div>
                      {!voted && (
                        <Button 
                          onClick={() => navigate(`/student/vote/${election.id}`)}
                          className="shadow-sm"
                        >
                          Proceed to Vote <ChevronRight size={16} className="ml-1" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            }) : (
              <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <Info className="mx-auto text-slate-300 mb-2" size={32} />
                <p className="text-slate-500 text-sm">No ongoing elections at the moment.</p>
              </div>
            )}
          </div>
        </div>

        {/* Results / History */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="text-primary" size={20} />
            Published Results
          </h3>
          
          <div className="space-y-4">
            {publishedElections.length > 0 ? publishedElections.map(election => (
              <Card key={election.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <Badge variant="outline" className="w-fit mb-1 border-blue-600 text-blue-600">Results Published</Badge>
                  <CardTitle className="text-lg">{election.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ElectionResultMini electionId={election.id} />
                </CardContent>
              </Card>
            )) : (
              <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <BarChart3 className="mx-auto text-slate-300 mb-2" size={32} />
                <p className="text-slate-500 text-sm">Results will appear here once published.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ElectionResultMini: React.FC<{ electionId: string }> = ({ electionId }) => {
  const allCandidates = storage.getCandidates().filter(c => c.electionId === electionId);
  const allVotes = storage.getVotes().filter(v => v.electionId === electionId);
  
  const data = allCandidates.map(c => {
    const count = allVotes.filter(v => v.candidateId === c.id).length;
    return {
      name: c.name,
      votes: count
    };
  }).sort((a, b) => b.votes - a.votes);

  const totalVotes = allVotes.length;

  return (
    <div className="space-y-4">
      {data.length > 0 ? (
        <>
          <div className="h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.slice(0, 3)} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" fontSize={10} width={60} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ fontSize: '12px', padding: '4px 8px' }}
                />
                <Bar dataKey="votes" fill="var(--primary)" radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between items-center text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span>Winner: <span className="font-bold text-slate-900">{data[0]?.name}</span></span>
            <span>Total Votes: {totalVotes}</span>
          </div>
        </>
      ) : (
        <p className="text-xs text-slate-400">No votes cast for this election.</p>
      )}
    </div>
  );
};