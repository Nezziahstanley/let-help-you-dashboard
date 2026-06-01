import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storage } from '../../lib/storage';
import { Election, Candidate, Vote } from '../../types';
import { useAuth } from '../../lib/auth-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { 
  ShieldCheck, 
  Info, 
  ChevronLeft, 
  CheckCircle2, 
  User as UserIcon,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../components/ui/alert-dialog";

export const VotingInterface: React.FC = () => {
  const { electionId } = useParams<{ electionId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [election, setElection] = useState<Election | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (electionId) {
      const allElections = storage.getElections();
      const found = allElections.find(e => e.id === electionId);
      
      if (!found || found.status !== 'ONGOING') {
        toast.error('Election not available or closed');
        navigate('/student');
        return;
      }
      
      const allVotes = storage.getVotes();
      if (allVotes.some(v => v.electionId === electionId && v.voterId === user?.id)) {
        toast.info('You have already voted in this election');
        navigate('/student');
        return;
      }
      
      setElection(found);
      setCandidates(storage.getCandidates().filter(c => c.electionId === electionId));
    }
  }, [electionId, user, navigate]);

  const handleCastVote = () => {
    if (!election || !selectedCandidate || !user) return;
    
    const newVote: Vote = {
      id: Math.random().toString(36).substr(2, 9),
      voterId: user.id,
      electionId: election.id,
      candidateId: selectedCandidate.id,
      position: selectedCandidate.position,
      timestamp: new Date().toISOString()
    };
    
    const allVotes = storage.getVotes();
    storage.setVotes([...allVotes, newVote]);
    storage.addAuditLog(user.id, 'VOTE_CAST', `Cast vote for ${selectedCandidate.name} in ${election.title}`);
    
    setIsSuccess(true);
    toast.success('Vote submitted successfully!');
    
    setTimeout(() => {
      navigate('/student');
    }, 3000);
  };

  if (!election) return null;

  if (isSuccess) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle2 size={48} />
        </motion.div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Vote Confirmed!</h2>
        <p className="text-slate-500 max-w-md mx-auto mb-8">
          Thank you for participating in the {election.title}. Your vote has been recorded securely and anonymously.
        </p>
        <Button onClick={() => navigate('/student')}>Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/student')}>
          <ChevronLeft size={18} className="mr-1" /> Back
        </Button>
        <div>
          <Badge variant="outline" className="mb-1">{election.category}</Badge>
          <h2 className="text-2xl font-bold">{election.title}</h2>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex gap-3 text-blue-700">
        <Info className="shrink-0" size={20} />
        <p className="text-sm">
          <strong>Important:</strong> You can only vote once. Please review your choice carefully before confirming. 
          Your identity is protected; votes are stored anonymously.
        </p>
      </div>

      <div className="space-y-6">
        <h3 className="text-lg font-semibold border-b pb-2">Candidates for this Election</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {candidates.length > 0 ? candidates.map(candidate => (
            <motion.div
              key={candidate.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card 
                className={`cursor-pointer transition-all border-2 ${selectedCandidate?.id === candidate.id ? 'border-primary ring-2 ring-primary/20 bg-primary/5' : 'border-transparent hover:border-slate-200'}`}
                onClick={() => setSelectedCandidate(candidate)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-2xl bg-slate-100 overflow-hidden shrink-0">
                      <img src={candidate.photoUrl} alt={candidate.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold">{candidate.name}</h4>
                      <p className="text-sm text-primary font-medium">{candidate.position}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Manifesto Snippet</p>
                    <p className="text-sm text-slate-600 line-clamp-3 italic">"{candidate.manifesto}"</p>
                  </div>
                </CardContent>
                <CardFooter className="bg-slate-50/50 p-4 border-t flex items-center justify-between">
                  <Button variant="ghost" size="sm" className="text-xs h-8">View Full Manifesto</Button>
                  {selectedCandidate?.id === candidate.id ? (
                    <Badge className="bg-primary text-primary-foreground">Selected</Badge>
                  ) : (
                    <span className="text-xs text-slate-400">Click to select</span>
                  )}
                </CardFooter>
              </Card>
            </motion.div>
          )) : (
            <div className="col-span-2 py-12 text-center text-slate-400">
              No candidates registered for this election.
            </div>
          )}
        </div>
      </div>

      <div className="sticky bottom-8 bg-white border border-slate-200 shadow-2xl rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 z-20">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center shrink-0">
            {selectedCandidate ? (
              <img src={selectedCandidate.photoUrl} className="w-full h-full rounded-full" />
            ) : (
              <UserIcon className="text-slate-300" />
            )}
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Your Selection</p>
            <p className="font-bold">{selectedCandidate ? selectedCandidate.name : 'Select a candidate'}</p>
          </div>
        </div>
        <Button 
          size="lg" 
          disabled={!selectedCandidate} 
          className="w-full md:w-auto px-8"
          onClick={() => setIsConfirmOpen(true)}
        >
          <ShieldCheck size={18} className="mr-2" /> Submit My Vote
        </Button>
      </div>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Your Vote</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to vote for <strong>{selectedCandidate?.name}</strong> for the position of <strong>{selectedCandidate?.position}</strong>?
              <br /><br />
              <span className="text-destructive font-semibold">This action cannot be undone.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleCastVote} className="bg-primary">Confirm & Submit</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};