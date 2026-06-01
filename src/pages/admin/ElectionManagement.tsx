import React, { useState, useEffect } from 'react';
import { storage } from '../../lib/storage';
import { Election, Candidate, ElectionStatus, ElectionCategory } from '../../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { 
  Plus, 
  Search, 
  Calendar, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Play, 
  Square, 
  CheckCircle2,
  Image as ImageIcon,
  FileText,
  Users as UsersIcon,
  Vote as VoteIcon
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '../../components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '../../components/ui/select';
import { Badge } from '../../components/ui/badge';
import { toast } from 'sonner';
import { Textarea } from '../../components/ui/textarea';

export const ElectionManagement: React.FC = () => {
  const [elections, setElections] = useState<Election[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isElectionDialogOpen, setIsElectionDialogOpen] = useState(false);
  const [isCandidateDialogOpen, setIsCandidateDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('elections');

  // Election Form State
  const [electionTitle, setElectionTitle] = useState('');
  const [electionDesc, setElectionDesc] = useState('');
  const [electionCat, setElectionCat] = useState<ElectionCategory>('SUG');

  // Candidate Form State
  const [candName, setCandName] = useState('');
  const [candPos, setCandPos] = useState('');
  const [candElection, setCandElection] = useState('');
  const [candManifesto, setCandManifesto] = useState('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setElections(storage.getElections());
    setCandidates(storage.getCandidates());
  };

  const handleCreateElection = () => {
    if (!electionTitle) return;
    const newElection: Election = {
      id: Math.random().toString(36).substr(2, 9),
      title: electionTitle,
      description: electionDesc,
      category: electionCat,
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 86400000).toISOString(),
      status: 'UPCOMING',
      createdAt: new Date().toISOString()
    };
    const updated = [...elections, newElection];
    storage.setElections(updated);
    storage.addAuditLog('admin', 'CREATE_ELECTION', `Created election: ${electionTitle}`);
    setElections(updated);
    setIsElectionDialogOpen(false);
    resetElectionForm();
    toast.success('Election created successfully');
  };

  const resetElectionForm = () => {
    setElectionTitle('');
    setElectionDesc('');
    setElectionCat('SUG');
  };

  const handleCreateCandidate = () => {
    if (!candName || !candElection) return;
    const newCandidate: Candidate = {
      id: Math.random().toString(36).substr(2, 9),
      electionId: candElection,
      name: candName,
      position: candPos,
      manifesto: candManifesto,
      photoUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${candName}`
    };
    const updated = [...candidates, newCandidate];
    storage.setCandidates(updated);
    storage.addAuditLog('admin', 'ADD_CANDIDATE', `Added candidate: ${candName} to election ${candElection}`);
    setCandidates(updated);
    setIsCandidateDialogOpen(false);
    resetCandidateForm();
    toast.success('Candidate registered successfully');
  };

  const resetCandidateForm = () => {
    setCandName('');
    setCandPos('');
    setCandElection('');
    setCandManifesto('');
  };

  const updateElectionStatus = (id: string, status: ElectionStatus) => {
    const updated = elections.map(e => e.id === id ? { ...e, status } : e);
    storage.setElections(updated);
    storage.addAuditLog('admin', 'UPDATE_ELECTION_STATUS', `Updated election ${id} to ${status}`);
    setElections(updated);
    toast.success(`Election status updated to ${status}`);
  };

  const deleteElection = (id: string) => {
    const updated = elections.filter(e => e.id !== id);
    storage.setElections(updated);
    setElections(updated);
    toast.info('Election removed');
  };

  const getStatusBadge = (status: ElectionStatus) => {
    switch (status) {
      case 'UPCOMING': return <Badge variant="secondary">Upcoming</Badge>;
      case 'ONGOING': return <Badge variant="default" className="bg-green-600">Ongoing</Badge>;
      case 'ENDED': return <Badge variant="destructive">Ended</Badge>;
      case 'PUBLISHED': return <Badge variant="outline" className="text-blue-600 border-blue-600">Published</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Manage Elections</h2>
          <p className="text-slate-500">Create, manage, and monitor your elections and candidates.</p>
        </div>
        <div className="flex items-center gap-2">
          <Dialog open={isElectionDialogOpen} onOpenChange={setIsElectionDialogOpen}>
            <DialogTrigger asChild>
              <Button className="shadow-sm">
                <Plus size={18} className="mr-2" />
                New Election
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Election</DialogTitle>
                <DialogDescription>Setup a new SUG or Departmental election process.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Election Title</Label>
                  <Input 
                    placeholder="e.g. SUG Presidential Election 2024" 
                    value={electionTitle}
                    onChange={(e) => setElectionTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select onValueChange={(v) => setElectionCat(v as ElectionCategory)} defaultValue={electionCat}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SUG">Student Union Government (SUG)</SelectItem>
                      <SelectItem value="DEPARTMENTAL">Departmental</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea 
                    placeholder="Brief details about the election..." 
                    value={electionDesc}
                    onChange={(e) => setElectionDesc(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setIsElectionDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateElection}>Create Election</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isCandidateDialogOpen} onOpenChange={setIsCandidateDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="shadow-sm">
                <Plus size={18} className="mr-2" />
                Add Candidate
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Register Candidate</DialogTitle>
                <DialogDescription>Add a new candidate to an existing election.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Election</Label>
                  <Select onValueChange={setCandElection}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Election" />
                    </SelectTrigger>
                    <SelectContent>
                      {elections.map(e => (
                        <SelectItem key={e.id} value={e.id}>{e.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Candidate Full Name</Label>
                  <Input 
                    placeholder="John Doe" 
                    value={candName}
                    onChange={(e) => setCandName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Position</Label>
                  <Input 
                    placeholder="e.g. President, Secretary" 
                    value={candPos}
                    onChange={(e) => setCandPos(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Manifesto</Label>
                  <Textarea 
                    placeholder="Candidate's key promises..." 
                    value={candManifesto}
                    onChange={(e) => setCandManifesto(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setIsCandidateDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateCandidate}>Add Candidate</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="elections">Elections ({elections.length})</TabsTrigger>
          <TabsTrigger value="candidates">Candidates ({candidates.length})</TabsTrigger>
        </TabsList>
        
        <TabsContent value="elections" className="space-y-4 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {elections.length > 0 ? elections.map(election => (
              <Card key={election.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <Badge variant="outline" className="mb-2">{election.category}</Badge>
                      <CardTitle className="text-lg">{election.title}</CardTitle>
                    </div>
                    {getStatusBadge(election.status)}
                  </div>
                  <CardDescription className="line-clamp-2 mt-1">{election.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <div className="flex items-center gap-1">
                        <UsersIcon size={14} />
                        <span>{candidates.filter(c => c.electionId === election.id).length} Candidates</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        <span>Ends {new Date(election.endDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      {election.status === 'UPCOMING' && (
                        <Button size="sm" className="flex-1" onClick={() => updateElectionStatus(election.id, 'ONGOING')}>
                          <Play size={14} className="mr-2" /> Start
                        </Button>
                      )}
                      {election.status === 'ONGOING' && (
                        <Button size="sm" variant="destructive" className="flex-1" onClick={() => updateElectionStatus(election.id, 'ENDED')}>
                          <Square size={14} className="mr-2" /> End
                        </Button>
                      )}
                      {election.status === 'ENDED' && (
                        <Button size="sm" variant="outline" className="flex-1 border-blue-600 text-blue-600 hover:bg-blue-50" onClick={() => updateElectionStatus(election.id, 'PUBLISHED')}>
                          <CheckCircle2 size={14} className="mr-2" /> Publish Results
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="px-2" onClick={() => deleteElection(election.id)}>
                        <Trash2 size={16} className="text-slate-400 hover:text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <div className="col-span-2 py-12 flex flex-col items-center justify-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
                <VoteIcon className="text-slate-300 mb-4" size={48} />
                <p className="text-slate-500 font-medium">No elections created yet</p>
                <Button variant="link" onClick={() => setIsElectionDialogOpen(true)}>Create your first election</Button>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="candidates" className="space-y-4 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {candidates.length > 0 ? candidates.map(candidate => (
              <Card key={candidate.id} className="overflow-hidden">
                <div className="h-2 bg-primary w-full" />
                <CardHeader className="flex flex-row items-center gap-4 pb-4">
                  <div className="w-16 h-16 rounded-full bg-slate-100 overflow-hidden shrink-0 border-2 border-slate-50 shadow-sm">
                    <img src={candidate.photoUrl} alt={candidate.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{candidate.name}</CardTitle>
                    <CardDescription className="text-primary font-medium">{candidate.position}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-3 bg-slate-50 rounded-lg">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Election</p>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {elections.find(e => e.id === candidate.electionId)?.title || 'Unknown Election'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <FileText size={12} /> Manifesto
                    </p>
                    <p className="text-xs text-slate-600 line-clamp-3 italic">"{candidate.manifesto}"</p>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button variant="ghost" size="sm" className="flex-1 text-xs">
                      <Edit size={14} className="mr-2" /> Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-1 text-xs text-destructive hover:text-destructive hover:bg-destructive/10">
                      <Trash2 size={14} className="mr-2" /> Remove
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <div className="col-span-full py-12 flex flex-col items-center justify-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
                <UsersIcon className="text-slate-300 mb-4" size={48} />
                <p className="text-slate-500 font-medium">No candidates registered yet</p>
                <Button variant="link" onClick={() => setIsCandidateDialogOpen(true)}>Add your first candidate</Button>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};